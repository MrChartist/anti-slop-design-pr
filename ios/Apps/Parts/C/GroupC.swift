import SwiftUI

let groupC = PartGroup(id: "C", name: "Getting around", parts: [
    Part("C1", "Tab bar", "For three to five places people go back to all day") { C1Demo() },
    Part("C2", "Bar above the tabs", "For the one thing that keeps running while people look around") { C2Demo() },
    Part("C3", "Title that shrinks", "For a page that opens with its name and then needs the room") { C3Demo() },
    Part("C4", "Toolbar", "For the few things to do with the whole page, and what changes while choosing") { C4Demo() },
    Part("C5", "Zoom into a thing", "For a picture that becomes its own page") { C5Demo() },
    Part("C6", "Pages side by side", "For steps in a fixed order, where the last one leads on") { C6Demo() },
    Part("C7", "Section jumper", "For one long page with a handful of parts") { C7Demo() },
    Part("C8", "Side list for iPad", "For going through many things of one kind, on a wide screen and a narrow one", whole: true) { C8Demo() },
    Part("C9", "Search", "For finding one thing by a word, and for when the word is wrong") { C9Demo() },
    Part("C10", "Way back", "For places that lie several steps deep") { C10Demo() },
])

/// Leaves a demo that brings its own bars and hides the outer one.
struct WayOut: View {
    let leave: DismissAction
    init(_ leave: DismissAction) { self.leave = leave }
    var body: some View { Button("Back to the parts", systemImage: "chevron.left") { leave() }.labelStyle(.iconOnly) }
}
