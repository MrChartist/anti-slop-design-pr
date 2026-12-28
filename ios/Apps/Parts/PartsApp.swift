import SwiftUI

/// One native part: a name, one line on when to use it, and the part itself in a small real setting.
struct Part: Identifiable {
    let id: String, name: String, use: String
    /// It brings its own columns or bars, so it takes the whole screen: inside another stack such a part stays empty.
    let whole: Bool
    let show: () -> AnyView
    init(_ id: String, _ name: String, _ use: String, whole: Bool = false, @ViewBuilder show: @escaping () -> some View) { self.id = id; self.name = name; self.use = use; self.whole = whole; self.show = { AnyView(show()) } }
}

struct PartGroup: Identifiable { let id: String, name: String; let parts: [Part] }

/// The state a picture asks for. "-screen B3.done" opens part B3 with its state set to "done".
nonisolated enum Ask {
    static let part = Launch.screen?.split(separator: ".").first.map(String.init)
    static let state = Launch.screen.flatMap { s in s.contains(".") ? s.split(separator: ".").last.map(String.init) : nil }
}

@main struct PartsApp: App {
    var body: some Scene { WindowGroup { if let id = Ask.part, let part = allParts.flatMap(\.parts).first(where: { $0.id == id }) { if part.whole { part.show() } else { NavigationStack { part.show() } } } else { Catalogue() } } }
}

struct Catalogue: View {
    @State private var word = ""
    @State private var over: Part?
    var body: some View {
        let found = allParts.map { g in PartGroup(id: g.id, name: g.name, parts: g.parts.filter { word.isEmpty || ($0.name + $0.use).localizedStandardContains(word) }) }.filter { !$0.parts.isEmpty }
        NavigationStack {
            List { ForEach(found) { g in Section(g.name) { ForEach(g.parts) { p in if p.whole { Button { over = p } label: { line(p).foregroundStyle(Color.primary) } } else { NavigationLink { p.show() } label: { line(p) } } } } } }
                .fullScreenCover(item: $over) { p in p.show() }
                .overlay { if found.isEmpty { ContentUnavailableView.search(text: word) } }
                .navigationTitle("Parts").searchable(text: $word, prompt: "A button, a sheet, a list")
        }
    }
    private func line(_ p: Part) -> some View { VStack(alignment: .leading, spacing: 2) { Text(p.name).font(.headline); Text(p.use).font(.subheadline).foregroundStyle(.secondary) } }
}
