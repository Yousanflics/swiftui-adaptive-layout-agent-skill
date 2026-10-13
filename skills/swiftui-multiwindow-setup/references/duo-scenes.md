# Duo scene availability

Checked 2026-10-13 against Apple's [multiple displays and scenes talk](https://developer.apple.com/videos/play/tech-talks/111464/).

## Distinct capabilities

Duo supports multiple instances of an app on the inner display. New windows cannot be created on the outer display, so activation availability is dynamic. Handle activation failures; UIKit's `UIWindowSceneActivationAction` can hide itself when unavailable.

Scene accessories provide additional display content and are separate from ordinary windows. Camera capture accessories have their own availability conditions. Add them only for an explicitly requested workflow.

Hinge updates suit effects and interactions. Use region and arrangement APIs for layout rather than classifying hinge angles yourself.

## SwiftUI integration

[EnvironmentValues.supportsMultipleWindows](https://developer.apple.com/documentation/swiftui/environmentvalues/supportsmultiplewindows) exposes multi-window support. Inspect the current SDK's behavior for the target platform and keep request failure handling or an in-scene route available. Do not treat this capability, a size class, or a cached idiom as a permanent guarantee that activation will succeed.

For UIKit-backed activation, associate the request with the initiating scene and use its supported action/error APIs. Do not pick the first element of `connectedScenes` or reopen the document twice when falling back.

## Verification

Test successful inner-display activation, unavailable outer-display activation, changing configuration before a queued request completes, and restoring two scenes with different selections. A failed request must leave the user's current document and draft intact.

Keep separate UI state per scene and share only the data layer. Test concurrency rules when the same document appears in two scenes. Define what happens if the document disappears between request and restoration.
