---
name: swiftui-multiwindow-setup
description: Add or repair SwiftUI multi-scene workflows on supported iPad and iPhone Duo configurations. Use for independent document windows, scene restoration, capability-aware window actions, and resizing issues. Keep basic responsive layout separate from optional multi-window and dual-display features.
license: MIT
---


# SwiftUI Multi-Window Setup

Add independent scenes only when requested or necessary for the specified workflow. Resizing one scene, showing multiple instances, and using two displays are different capabilities.

## Establish scope and capability

Inspect the existing scene manifest, `WindowGroup` declarations, deployment target, and shared data model. Choose the entity that needs independent windows. Do not infer window support from `.pad`, `.phone`, or `.regular`.

Use `@Environment(\.supportsMultipleWindows)` for SwiftUI capability-aware UI where appropriate. Treat activation as a request, not guaranteed success. For Duo, read `references/duo-scenes.md` before implementing: availability can change while the app is running.

If the current configuration cannot create a window, keep a working in-scene navigation path. Do not assume `openWindow` creates that fallback automatically.

## Scene definitions

Read `references/scene-definitions.md` for scene identities, value routing, and restoration. Check `UIApplicationSupportsMultipleScenes` in the app's effective configuration; merge into the existing manifest instead of overwriting it.

Use stable `Codable & Hashable` values for `WindowGroup(for:)`. Handle nil, deleted, and unavailable documents. Keep each scene's selection, drafts, and navigation independent; share persistent model data through the existing data layer.

`@SceneStorage` stores supported lightweight values per scene. It is not a document persistence or conflict-resolution system. Explicitly choose how concurrent edits are handled.

## Window actions

Match action IDs and value types to scene declarations. Hide or disable unavailable window actions and offer an in-scene route. For UIKit activation paths, handle request errors. On Duo, re-evaluate current availability at activation time; an earlier capability check is not a guarantee.

Avoid broad app-global lookups such as choosing the first connected scene. Associate actions and geometry with the initiating window.

## Resizing

Read `references/stage-manager.md` for iPad window testing. Adapt content to the window the system offers; do not apply desktop minimum-size recipes or a fixed 768-point size-class threshold to every iOS scene. Verify platform availability and behavior of window sizing modifiers before adopting them.

## Verify

Open two independent scenes, select different items, edit shared content, close one, and restore the other. Test unavailable window creation as well as successful creation. On Duo, include inner-to-outer transitions with an existing secondary scene and requests from each display configuration.

Report build/test evidence, remaining restoration or concurrency risks, and checks requiring a device. Do not introduce camera accessories or hinge-driven effects as part of a basic multi-window request.
