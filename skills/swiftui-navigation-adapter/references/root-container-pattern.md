# Stable navigation root

Prefer a single adaptive container for a list-detail feature. An explicit `RootContainer` wrapper is an organization choice, not a requirement to switch navigation primitives.

## Minimal list-detail example (iOS 16+)

```swift
import SwiftUI

struct Message: Identifiable {
    let id: UUID
    let title: String
}

struct InboxRoot: View {
    let messages: [Message]
    @State private var selectedID: Message.ID?

    var body: some View {
        NavigationSplitView {
            List(messages, selection: $selectedID) { message in
                NavigationLink(message.title, value: message.id)
            }
            .navigationTitle("Inbox")
        } detail: {
            if let message = messages.first(where: { $0.id == selectedID }) {
                Text(message.title)
            } else {
                Text("Select a message")
                    .foregroundStyle(.secondary)
            }
        }
    }
}
```

The list selection and link values have the same ID type. SwiftUI coordinates them with the split container and collapses navigation in narrow environments. See Apple's [NavigationSplitView documentation](https://developer.apple.com/documentation/swiftui/navigationsplitview) and [navigation cookbook](https://developer.apple.com/videos/play/wwdc2022/10054/).

## Ownership and restoration

Parent `@State` is sufficient for this example. For shared or externally driven routes, move selection into the existing scene-local state owner and pass bindings. Do not create a new global singleton or make every feature state observable merely for adaptation.

Persist IDs and routes deliberately if relaunch restoration is required. Validate decoded IDs against the data store and provide a missing-item state. In-memory state surviving a resize is different from state restoration after process termination.

## When separate shells are justified

An existing product may intentionally use different compact and expanded navigation structures. If retaining this design:

- Own selection, paths, drafts, and presentation state above the conditional branch.
- Define how a selected detail becomes a compact route and how back navigation updates selection.
- Reconcile on both environment changes and deep-link changes; a selection-only observer misses transitions where the ID stays the same.
- Do not append the same route on every resize or `onAppear`.
- Expect branch-local state to be recreated. Test text input, scroll position, and active presentations.

Avoid manual shells when native collapse already meets the requirement.

## Acceptance

Select a row, shrink and expand, follow a deep link, navigate back, filter the list, and delete the selected item. Repeat during an unsaved edit. On Duo, include open/close transitions; on iPad, use narrow and wide windows. A fresh-launch screenshot cannot establish continuity.
