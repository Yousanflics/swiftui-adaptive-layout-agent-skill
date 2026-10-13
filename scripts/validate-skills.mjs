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
  } else if (fields.name.length > 64) {
    fail(`${skillName}: frontmatter 'name' exceeds 64 characters`);
  } else if (fields.name !== skillName) {
    fail(`${skillName}: frontmatter 'name' ("${fields.name}") must match directory name`);
  }

  // Required: description
  if (!fields.description) {
    fail(`${skillName}: frontmatter missing 'description'`);
  } else if (fields.description.length < 100) {
    warn(`${skillName}: description is short (${fields.description.length} chars). State the capability and relevant triggers.`);
  } else if (fields.description.length > 1024) {
    fail(`${skillName}: description too long (${fields.description.length} chars). Move detail to body.`);
  }

  // Body length
  const wordCount = body.trim().split(/\s+/).length;
  if (wordCount >= 2000) {
    fail(`${skillName}: SKILL.md body is ${wordCount} words (must be under 2000). Move content to references/.`);
  } else if (wordCount < 100) {
    warn(`${skillName}: SKILL.md body is only ${wordCount} words — likely incomplete.`);
  }

  // Resolve explicit local and cross-skill paths. Nearby prose must not cause
  // a missing local reference to be silently skipped.
  const referenced = new Set();
  const refRegex = /(?:\b(swiftui-[a-z0-9-]+)\/)?\breferences\/([a-z0-9-]+\.md)\b/g;
  for (const match of body.matchAll(refRegex)) {
    const owner = match[1] || skillName;
    const file = match[2];
    if (owner === skillName) referenced.add(file);
    else {
      try {
        if (!(await stat(join(SKILLS_DIR, owner, 'references', file))).isFile()) throw new Error();
      } catch {
        fail(`${skillName}: cross-skill reference '${owner}/references/${file}' does not exist`);
      }
    }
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

  function checkNames(label, names) {
    const unique = new Set(names);
    if (unique.size !== names.length) fail(`${label}: duplicate skill entries`);
    for (const name of skillNames) {
      if (!unique.has(name)) fail(`${label}: missing '${name}'`);
    }
    for (const name of unique) {
      if (!skillNames.includes(name)) fail(`${label}: lists '${name}' but no such skill exists`);
    }
  }

  // .claude-plugin/plugin.json
  try {
    const plugin = JSON.parse(await readFile(join(ROOT, '.claude-plugin/plugin.json'), 'utf8'));
    checkNames('.claude-plugin/plugin.json', plugin.skills.map(s => s.replace(/^skills\//, '')));
    ok('.claude-plugin/plugin.json');
  } catch (err) {
    fail(`.claude-plugin/plugin.json: ${err.message}`);
  }

  // .cursor-plugin/plugin.json
  try {
    const plugin = JSON.parse(await readFile(join(ROOT, '.cursor-plugin/plugin.json'), 'utf8'));
    checkNames('.cursor-plugin/plugin.json', plugin.skills.map(s => s.name));
    for (const skill of plugin.skills) {
      if (skill.path !== `../skills/${skill.name}`) fail(`.cursor-plugin/plugin.json: incorrect path for '${skill.name}'`);
    }
    ok('.cursor-plugin/plugin.json');
  } catch (err) {
    fail(`.cursor-plugin/plugin.json: ${err.message}`);
  }

  // agents/openai.yaml — simple line-based check (no YAML lib dep)
  try {
    const yaml = await readFile(join(ROOT, 'agents/openai.yaml'), 'utf8');
    const entries = [...yaml.matchAll(/^  - name: ([a-z0-9-]+)\s*\n    path: (\S+)\s*$/gm)];
    checkNames('agents/openai.yaml', entries.map(entry => entry[1]));
    const declared = [...yaml.matchAll(/^\s*-\s*name:/gm)];
    if (declared.length !== entries.length) fail('agents/openai.yaml: malformed skill entry');
    for (const [, name, path] of entries) {
      if (path !== `../skills/${name}`) fail(`agents/openai.yaml: incorrect path for '${name}'`);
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
