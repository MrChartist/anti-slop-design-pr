import SwiftUI

@main struct MarginApp: App {
    @State private var library = Library()
    var body: some Scene { WindowGroup { ShelfView().environment(library).tint(Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 1, green: 0.68, blue: 0.54, alpha: 1) : UIColor(red: 0.66, green: 0.15, blue: 0.10, alpha: 1) })) } }
}

struct ShelfView: View {
    @Environment(Library.self) private var library
    @State private var open: Book? = ["page", "margin", "sentence", "note", "type", "search", "finished", "first", "night"].contains(Launch.screen) ? Book.named("walden") : nil
    @State private var notes = Launch.screen == "notes" || Launch.screen == "nonotes"
    @Namespace private var space
    @ScaledMetric(relativeTo: .title) private var big = 30.0

    var body: some View {
        let now = Book.all.filter { library.read[$0.id] != nil }.first ?? Book.all[0]
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 34) {
                    Button { open = now } label: {
                        VStack(alignment: .leading, spacing: 20) {
                            Cover(book: now).frame(maxWidth: 236).shadow(color: .black.opacity(0.30), radius: 20, x: 5, y: 15).matchedTransitionSource(id: now.id, in: space).frame(maxWidth: .infinity)
                            VStack(alignment: .leading, spacing: 5) { Text(library.read[now.id] == nil ? "Begin \(now.title)" : "Go on with \(now.title)").font(.system(size: big, weight: .semibold, design: .serif)).tracking(-0.5).fixedSize(horizontal: false, vertical: true); Text(lastNote(now)).font(.system(.title3, design: .serif).italic()).foregroundStyle(.secondary).multilineTextAlignment(.leading) }
                        }
                    }
                    .buttonStyle(.plain)
                    HStack(alignment: .bottom, spacing: 22) { ForEach(Book.all.filter { $0 != now }) { b in Button { open = b } label: { Cover(book: b) }.buttonStyle(.plain).matchedTransitionSource(id: b.id, in: space) } }
                }
                .padding(.horizontal, 24).padding(.top, 14).padding(.bottom, 40)
            }
            .navigationTitle("Margin").toolbarTitleDisplayMode(.inlineLarge)
            .toolbar { Button("All my notes", systemImage: "text.quote") { notes = true } }
            .navigationDestination(isPresented: $notes) { NotesView { open = $0 } }
        }
        .fullScreenCover(item: $open) { PageView(book: $0).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
    }
    private func lastNote(_ b: Book) -> String { library.notes.filter { $0.book == b.id && !$0.words.isEmpty }.max { $0.on < $1.on }.map { "You wrote: \($0.words)" } ?? b.chapter }
}

/// Everything you wrote, under the line that made you write it.
struct NotesView: View {
    let go: (Book) -> Void
    @Environment(Library.self) private var library
    @State private var text = ""

    var body: some View {
        let found = library.notes.filter { text.isEmpty || ($0.words + $0.line).localizedStandardContains(text) }
        List {
            ForEach(Book.all.filter { b in found.contains { $0.book == b.id } }) { b in
                Section(b.title) { ForEach(found.filter { $0.book == b.id }.sorted { $0.at < $1.at }) { n in
                    Button { go(b) } label: { VStack(alignment: .leading, spacing: 7) { Text(n.line).font(.system(.body, design: .serif)).foregroundStyle(.secondary).lineLimit(3); if !n.words.isEmpty { Text(n.words).font(.system(.title3, design: .serif).italic()).foregroundStyle(.tint) } }.padding(.vertical, 5) }.buttonStyle(.plain)
                        .swipeActions { Button("Delete", role: .destructive) { withAnimation { library.notes.removeAll { $0.id == n.id } } } }
                } }
            }
        }
        .overlay { if library.notes.isEmpty { ContentUnavailableView("Nothing written yet", systemImage: "text.quote", description: Text("Press a sentence in a book to write beside it.")) } else if found.isEmpty { ContentUnavailableView.search(text: text) } }
        .navigationTitle("My notes").searchable(text: $text, prompt: "In my notes and their lines")
        .toolbar { if !library.notes.isEmpty { ShareLink(item: library.notes.map { "“\($0.line)”\n\($0.words)" }.joined(separator: "\n\n")) } }
    }
}
