#!/usr/bin/env node
// Validate every SKILL.md in the repo and verify plugin manifests stay in sync.
//
// Run before opening a PR:
//   node scripts/validate-skills.mjs

import { readFile, readdir, stat } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SKILLS_DIR = join(ROOT, 'skills');

let errors = 0;
let warnings = 0;

function fail(msg) {
  console.error(`✗ ${msg}`);
  errors++;
}

function warn(msg) {
  console.warn(`⚠ ${msg}`);
  warnings++;
}

function ok(msg) {
  console.log(`✓ ${msg}`);
}

function parseFrontmatter(content) {
  if (!content.startsWith('---\n')) return null;
  const end = content.indexOf('\n---\n', 4);
  if (end === -1) return null;
  const fm = content.slice(4, end);
  const body = content.slice(end + 5);
  const fields = {};
  // simple key: value parsing — handles multi-line values folded with leading whitespace
  let currentKey = null;
  let currentValue = [];
  for (const line of fm.split('\n')) {
    const m = line.match(/^([a-zA-Z_-]+):\s*(.*)$/);
    if (m && !line.startsWith(' ')) {
      if (currentKey) fields[currentKey] = currentValue.join(' ').trim();
      currentKey = m[1];
      currentValue = m[2] ? [m[2]] : [];
    } else if (line.startsWith(' ') || line.startsWith('\t')) {
      currentValue.push(line.trim());
    }
  }
  if (currentKey) fields[currentKey] = currentValue.join(' ').trim();
  return { fields, body };
}

async function validateSkill(skillDir) {
  const skillName = basename(skillDir);
  const skillMd = join(skillDir, 'SKILL.md');

  let stats;
  try {
    stats = await stat(skillMd);
  } catch {
    fail(`${skillName}: SKILL.md missing`);
    return null;
  }
  if (!stats.isFile()) {
    fail(`${skillName}: SKILL.md is not a file`);
    return null;
  }

  const content = await readFile(skillMd, 'utf8');
  const parsed = parseFrontmatter(content);
  if (!parsed) {
    fail(`${skillName}: SKILL.md missing or malformed frontmatter`);
    return null;
  }

  const { fields, body } = parsed;

  // Required: name
  if (!fields.name) {
    fail(`${skillName}: frontmatter missing 'name'`);
  } else if (!/^[a-z][a-z0-9-]*$/.test(fields.name)) {
    fail(`${skillName}: frontmatter 'name' must be lowercase-hyphenated (got "${fields.name}")`);
  } else if (fields.name !== skillName) {
    fail(`${skillName}: frontmatter 'name' ("${fields.name}") must match directory name`);
  }

  // Required: description
  if (!fields.description) {
    fail(`${skillName}: frontmatter missing 'description'`);
  } else if (fields.description.length < 100) {
    warn(`${skillName}: description is short (${fields.description.length} chars). Make it specific and pushy with trigger phrases.`);
  } else if (fields.description.length > 1500) {
    fail(`${skillName}: description too long (${fields.description.length} chars). Move detail to body.`);
  }

  // Body length
  const wordCount = body.trim().split(/\s+/).length;
  if (wordCount > 2500) {
    fail(`${skillName}: SKILL.md body is ${wordCount} words (max 2500). Move content to references/.`);
  } else if (wordCount < 100) {
    warn(`${skillName}: SKILL.md body is only ${wordCount} words — likely incomplete.`);
  }

  // References mentioned in body must exist.
  // Match `references/<file>.md` but skip cross-skill mentions where the
  // sentence explicitly names another skill (e.g. "swiftui-X skill (`references/Y.md`)").
  const referenced = new Set();
  const refRegex = /`references\/([a-z0-9-]+\.md)`/g;
  for (const match of body.matchAll(refRegex)) {
    const file = match[1];
    const sliceBefore = body.slice(Math.max(0, match.index - 120), match.index);
    // If a different skill is named in the preceding ~120 chars, it's a
    // cross-skill reference, not a reference to this skill's own files.
    const crossSkill = /\bswiftui-[a-z-]+\b/.exec(sliceBefore);
    if (crossSkill && crossSkill[0] !== skillName) continue;
    referenced.add(file);
  }
  const referencesDir = join(skillDir, 'references');
  let actualFiles = new Set();
  try {
    actualFiles = new Set((await readdir(referencesDir)).filter(f => f.endsWith('.md')));
  } catch {
    if (referenced.size > 0) {
      fail(`${skillName}: SKILL.md references files but references/ directory is missing`);
    }
  }

  for (const ref of referenced) {
    if (!actualFiles.has(ref)) {
      fail(`${skillName}: SKILL.md references 'references/${ref}' but file does not exist`);
    }
  }
  for (const file of actualFiles) {
    if (!referenced.has(file)) {
      warn(`${skillName}: references/${file} exists but is not mentioned in SKILL.md`);
    }
  }

  ok(`${skillName} — ${wordCount} words, ${actualFiles.size} reference file(s)`);
  return { name: skillName, fields, body, referenced, actualFiles };
}

async function validateAllSkills() {
  const entries = await readdir(SKILLS_DIR, { withFileTypes: true });
  const skillDirs = entries.filter(e => e.isDirectory()).map(e => join(SKILLS_DIR, e.name));
  const skills = [];
  for (const dir of skillDirs) {
    const result = await validateSkill(dir);
    if (result) skills.push(result);
  }
  return skills;
}

async function validateManifests(skillNames) {
  console.log('\nManifest sync check:');

  // .claude-plugin/plugin.json
  try {
    const plugin = JSON.parse(await readFile(join(ROOT, '.claude-plugin/plugin.json'), 'utf8'));
    const manifestSkills = new Set(plugin.skills.map(s => s.replace(/^skills\//, '')));
    for (const name of skillNames) {
      if (!manifestSkills.has(name)) {
        fail(`.claude-plugin/plugin.json: missing '${name}'`);
      }
    }
    for (const name of manifestSkills) {
      if (!skillNames.includes(name)) {
        fail(`.claude-plugin/plugin.json: lists '${name}' but no such skill exists`);
      }
    }
    ok('.claude-plugin/plugin.json');
  } catch (err) {
    fail(`.claude-plugin/plugin.json: ${err.message}`);
  }

  // .cursor-plugin/plugin.json
  try {
    const plugin = JSON.parse(await readFile(join(ROOT, '.cursor-plugin/plugin.json'), 'utf8'));
    const manifestSkills = new Set(plugin.skills.map(s => s.name));
    for (const name of skillNames) {
      if (!manifestSkills.has(name)) {
        fail(`.cursor-plugin/plugin.json: missing '${name}'`);
      }
    }
    ok('.cursor-plugin/plugin.json');
  } catch (err) {
    fail(`.cursor-plugin/plugin.json: ${err.message}`);
  }

  // agents/openai.yaml — simple line-based check (no YAML lib dep)
  try {
    const yaml = await readFile(join(ROOT, 'agents/openai.yaml'), 'utf8');
    for (const name of skillNames) {
      if (!yaml.includes(`name: ${name}`)) {
        fail(`agents/openai.yaml: missing '${name}'`);
      }
    }
    ok('agents/openai.yaml');
  } catch (err) {
    fail(`agents/openai.yaml: ${err.message}`);
  }
}

async function main() {
  console.log('Validating skills...\n');
  const skills = await validateAllSkills();
  const skillNames = skills.map(s => s.name);
  await validateManifests(skillNames);

  console.log();
  if (errors > 0) {
    console.error(`✗ ${errors} error(s), ${warnings} warning(s)`);
    process.exit(1);
  }
  console.log(`✓ All ${skills.length} skills valid (${warnings} warning(s))`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
