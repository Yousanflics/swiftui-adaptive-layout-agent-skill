# Resizable iPad scenes

Treat the current window as the layout container. Window sizes and system constraints vary by OS, device, and configuration; neither a fixed minimum width nor a universal point-to-size-class threshold is reliable.

## Fit and identity

Use size classes for presentation choices and local geometry for content-fit decisions. Prefer native navigation collapse, flexible columns, and scrolling for content that cannot fit. Keep selection, drafts, and presentation owners stable through resize. Avoid animating every geometry update or using window dimensions as view identity.

Do not solve clipping with a large root minimum frame. Check platform availability and actual behavior before adding window sizing modifiers; a desktop window recipe is not a universal iPad rule.

## Scene state

Keep per-window navigation and view preferences independent. Share persistent data through the data layer and define conflict handling for concurrent edits. Use lightweight supported values in `@SceneStorage`; store documents durably elsewhere.

An external display or another window may have different geometry. Read from the relevant scene rather than `UIScreen.main` or the first connected scene. A scene becoming active is not the only time its geometry changes.

## Testing

- Resize in width and height while a detail and an editor are open.
- Exercise the narrowest configuration offered by the actual runtime.
- Resize back; selection, draft, and scroll behavior should remain coherent.
- Open two scenes, change data, and verify coordination.
- Close one scene without disrupting the other.
- Test restoration and missing document IDs according to the platform lifecycle.
- Test an external display when supported and in scope.

There is no need to classify a scene as “Stage Manager mode” for ordinary layout. Scene activation conditions are not a free-resize capability probe. Duo multitasking has its own activation constraints; see `duo-scenes.md`.
