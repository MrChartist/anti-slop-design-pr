import SwiftUI

/// A page one can stand back from. Pinch, or press the notes button: the text grows small, the margin opens, and every note stands beside its own line.
struct PageView: View {
    let book: Book
    @Environment(Library.self) private var library
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm
    @AppStorage("size") private var size = 19.0
    @AppStorage("light") private var chosen: Light?
    @Environment(\.colorScheme) private var scheme
    @State private var text: [[Substring]] = []
    @State private var tops: [Int: CGRect] = [:]
    @State private var tall = 0.0
    @State private var back = Launch.screen == "margin"
    @State private var picked: Place? = ["sentence", "note"].contains(Launch.screen) ? Place(p: 0, s: 2) : nil
    @State private var sheet: Sheet? = Launch.screen.flatMap(Sheet.init)
    @State private var spot = ScrollPosition()
    enum Sheet: String, Identifiable { case note, type, search; var id: String { rawValue } }

    /// Until somebody chooses, the paper follows the phone.
    private var light: Light { Launch.screen == "night" ? .night : chosen ?? (scheme == .dark ? .night : .cream) }

    var body: some View {
        let done = Launch.screen == "finished"
        NavigationStack {
            GeometryReader { room in
                let k = back ? 0.56 : 1, w = room.size.width
                ScrollView {
                    ZStack(alignment: .topLeading) {
                        page.padding(.horizontal, 26).frame(width: w).onGeometryChange(for: Double.self) { $0.size.height } action: { tall = $0 }
                            .scaleEffect(k, anchor: .topLeading).frame(width: w, height: tall * k, alignment: .topLeading)
                        if back { margin(w, k).transition(calm ? .opacity : .move(edge: .trailing).combined(with: .opacity)) }
                    }
                    if !text.isEmpty { end.padding(.horizontal, 26).padding(.vertical, 60).id(-1) }
                }
                .scrollPosition($spot).coordinateSpace(.named("page"))
                // with three keys in the bar the phone would lay a grey veil over the paper
                .scrollEdgeEffectHidden(picked != nil, for: .bottom)
            }
            .background(light.paper)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Back to the shelf", systemImage: "chevron.down") { dismiss() } }
                ToolbarItem(placement: .topBarTrailing) { Button("Type and light", systemImage: "textformat.size") { sheet = .type } }
                ToolbarItem(placement: .topBarTrailing) { Button("Search in the book", systemImage: "magnifyingglass") { sheet = .search } }
                if let picked {
                    ToolbarItemGroup(placement: .bottomBar) {
                        Button("Write beside it", systemImage: "pencil.line") { sheet = .note }.labelStyle(.titleAndIcon)
                        Button(library.note(book, picked) == nil ? "Mark" : "Unmark", systemImage: "highlighter") { if library.note(book, picked) != nil { library.notes.removeAll { $0.book == book.id && $0.at == picked } } else { library.notes.append(Note(book: book.id, at: picked, line: line(picked), words: "", on: currentTime())) } }
                        ShareLink(item: "“\(line(picked))”\n\(book.by), \(book.title)")
                    }
                } else {
                    ToolbarSpacer(.flexible, placement: .bottomBar)
                    ToolbarItem(placement: .bottomBar) { Button(back ? "Read on" : "See my notes", systemImage: back ? "text.justify.left" : "sidebar.right") { flip() }.labelStyle(.titleAndIcon) }
                }
            }
            .toolbarTitleDisplayMode(.inline)
        }
        .environment(\.colorScheme, light.dark ? .dark : .light)
        .gesture(MagnifyGesture(minimumScaleDelta: 0.12).onEnded { if ($0.magnification < 1) != back { flip() } })
        .sheet(item: $sheet) { which in switch which { case .note: NoteView(book: book, at: picked ?? Place(p: 0, s: 0), line: line(picked ?? Place(p: 0, s: 0))); case .type: typeSheet; case .search: SearchView(book: book, text: text) { p in sheet = nil; picked = p; go(p.p) } } }
        .sensoryFeedback(.selection, trigger: picked).sensoryFeedback(.impact(weight: .light), trigger: back)
        .task { text = book.text; try? await Task.sleep(for: .milliseconds(150)); if done { spot.scrollTo(edge: .bottom) } else if Launch.screen == nil, let last = library.read[book.id], last < text.count { go(last) } }
    }

    private var page: some View {
        LazyVStack(alignment: .leading, spacing: size * 0.9) {
            VStack(alignment: .leading, spacing: 6) { Text(book.chapter).font(.system(size: size * 1.75, weight: .semibold, design: .serif)).tracking(-0.5).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader); Text("\(book.by), \(book.year)").font(.system(size: size * 0.85, design: .serif)).opacity(0.7) }.padding(.top, 20).padding(.bottom, size)
            if Launch.screen == "first" || (Launch.screen == nil && library.notes.isEmpty && library.read.isEmpty) { Text("Press any sentence to write beside it. Pinch to step back and see what you wrote.").font(.system(size: size * 0.95, design: .serif).italic()).foregroundStyle(light.pen).padding(.bottom, 6) }
            ForEach(Array(text.enumerated()), id: \.offset) { p, list in
                Text(set(p, list)).font(.system(size: size, design: .serif)).lineHeight(.multiple(factor: 1.45)).tint(light.ink)
                    .onGeometryChange(for: CGRect.self) { $0.frame(in: .named("sheet")) } action: { tops[p] = $0 }
                    .onAppear { if Launch.screen == nil, p > (library.read[book.id] ?? -1) { library.read[book.id] = p } }.id(p)
            }
        }
        .foregroundStyle(light.ink).coordinateSpace(.named("sheet"))
        .environment(\.openURL, OpenURLAction { url in
            let n = url.absoluteString.dropFirst(2).split(separator: "-").compactMap { Int($0) }; if n.count == 2 { let at = Place(p: n[0], s: n[1]); picked = picked == at ? nil : at }; return .handled
        })
    }

    /// Every sentence is its own link, so it can be pressed and is read by VoiceOver one at a time.
    private func set(_ p: Int, _ list: [Substring]) -> AttributedString {
        list.enumerated().reduce(into: AttributedString()) { all, item in
            var one = AttributedString(String(item.element)); let at = Place(p: p, s: item.offset); one.link = URL(string: "s:\(p)-\(item.offset)"); one.foregroundColor = light.ink; one.underlineStyle = nil
            if library.note(book, at) != nil { one.backgroundColor = light.mark }; if picked == at { one.backgroundColor = light.pen.opacity(0.26) }
            all += one
        }
    }

    /// Notes at their own line, pushed down only where two would lie on each other.
    private func margin(_ w: Double, _ k: Double) -> some View {
        let x = w * k - 6, wide = w - x - 14, mine = library.notes.filter { $0.book == book.id && !$0.words.isEmpty }.sorted { $0.at < $1.at }
        return Beside(gap: 16) {
            ForEach(mine) { n in
                Button { picked = n.at; sheet = .note } label: { HStack(alignment: .top, spacing: 8) { Capsule().fill(light.pen).frame(width: 14, height: 2).padding(.top, 11); Text(n.words).font(.system(.body, design: .serif).italic()).foregroundStyle(light.pen).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true) }.frame(width: wide, alignment: .leading) }.buttonStyle(.plain)
                    .layoutValue(key: Wanted.self, value: height(n.at) * k)
            }
        }
        .offset(x: x)
    }
    private func height(_ at: Place) -> Double {
        guard let box = tops[at.p], text.indices.contains(at.p) else { return 0 }
        let before = text[at.p].prefix(at.s).reduce(0) { $0 + $1.count }, all = max(1, text[at.p].reduce(0) { $0 + $1.count }); return box.minY + box.height * Double(before) / Double(all)
    }

    private var end: some View {
        let n = library.notes.filter { $0.book == book.id }
        return VStack(alignment: .leading, spacing: 12) {
            Text("That was the chapter").font(.system(.largeTitle, design: .serif).weight(.semibold)).fixedSize(horizontal: false, vertical: true)
            Text(n.isEmpty ? "You marked nothing. That is allowed." : "You stopped at \(n.count) sentences. The first was:").font(.system(.title3, design: .serif))
            if let first = n.min(by: { $0.at < $1.at }) { Text("“\(first.line)”").font(.system(.title3, design: .serif).italic()).foregroundStyle(light.pen) }
            Button("See my notes") { spot.scrollTo(edge: .top); if !back { flip() } }.buttonStyle(.glass).controlSize(.large).padding(.top, 8)
        }
        .foregroundStyle(light.ink).frame(maxWidth: .infinity, alignment: .leading)
    }

    private var typeSheet: some View {
        VStack(alignment: .leading, spacing: 24) {
            Slider(value: $size, in: 15...34, step: 1) { Text("Size of the text") } minimumValueLabel: { Text("A").font(.system(size: 15, design: .serif)) } maximumValueLabel: { Text("A").font(.system(size: 30, design: .serif)) }.sensoryFeedback(.selection, trigger: size)
            HStack(spacing: 12) { ForEach(Light.allCases) { l in Button { withAnimation { chosen = l } } label: { Text(l.rawValue) }.buttonStyle(Paper(light: l, on: light == l)).accessibilityAddTraits(light == l ? .isSelected : []) } }
        }
        .padding(24).presentationDetents([.height(230)]).presentationBackground(.thickMaterial).presentationBackgroundInteraction(.enabled)
    }

    private func line(_ at: Place) -> String { text.indices.contains(at.p) && text[at.p].indices.contains(at.s) ? String(text[at.p][at.s]).trimmingCharacters(in: .whitespaces) : "" }
    private func flip() { picked = nil; withAnimation(calm ? nil : .smooth(duration: 0.55)) { back.toggle() } }
    private func go(_ p: Int) { withAnimation(calm ? nil : .smooth) { spot.scrollTo(id: p, anchor: .center) } }
}

/// A sheet of the paper itself, to choose by looking.
struct Paper: ButtonStyle {
    let light: Light, on: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.font(.system(.headline, design: .serif)).foregroundStyle(light.ink).frame(maxWidth: .infinity, minHeight: 72)
            .background { RoundedRectangle(cornerRadius: 18).fill(light.paper).strokeBorder(on ? AnyShapeStyle(.tint) : AnyShapeStyle(.separator), lineWidth: on ? 3 : 1) }
            .contentShape(.rect).scaleEffect(configuration.isPressed ? 0.95 : 1).animation(.snappy(duration: 0.2), value: configuration.isPressed)
    }
}

nonisolated struct Wanted: LayoutValueKey { static let defaultValue = 0.0 }

nonisolated struct Beside: Layout {
    let gap: Double
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { var y = 0.0, w = 0.0; for v in subviews { let s = v.sizeThatFits(.unspecified); y = max(y, v[Wanted.self]) + s.height + gap; w = max(w, s.width) }; return CGSize(width: w, height: y) }
    func placeSubviews(in box: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) { var y = 0.0; for v in subviews { let s = v.sizeThatFits(.unspecified); y = max(y, v[Wanted.self]); v.place(at: CGPoint(x: box.minX, y: box.minY + y), proposal: ProposedViewSize(s)); y += s.height + gap } }
}

struct NoteView: View {
    let book: Book
    let at: Place
    let line: String
    @Environment(Library.self) private var library
    @Environment(\.dismiss) private var dismiss
    @State private var words = Launch.screen == "note" ? "He never buys one. The walking is the point." : ""
    @FocusState private var typing: Bool

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 16) {
                Text(line).font(.system(.body, design: .serif)).foregroundStyle(.secondary).lineLimit(4)
                TextField("What does it make you think?", text: $words, axis: .vertical).font(.system(.title2, design: .serif).italic()).foregroundStyle(.tint).focused($typing)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 24).padding(.top, 6)
            .navigationTitle("Beside this line").toolbarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Keep it", systemImage: "checkmark", role: .confirm) { library.notes.removeAll { $0.book == book.id && $0.at == at }; library.notes.append(Note(book: book.id, at: at, line: line, words: words.trimmingCharacters(in: .whitespacesAndNewlines), on: currentTime())); dismiss() } }
            }
        }
        .presentationDetents([.medium, .large]).presentationBackground(.thickMaterial)
        .onAppear { if let old = library.note(book, at), Launch.screen != "note" { words = old.words }; typing = Launch.screen == nil }
    }
}

struct SearchView: View {
    let book: Book
    let text: [[Substring]]
    let go: (Place) -> Void
    @State private var word = Launch.screen == "search" ? "morning" : ""
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let hits = word.count < 2 ? [] : text.enumerated().flatMap { p, list in list.enumerated().compactMap { s, one in one.localizedStandardContains(word) ? (Place(p: p, s: s), String(one)) : nil } }
        NavigationStack {
            List(hits, id: \.0) { hit in Button { go(hit.0) } label: { Text(lit(hit.1)).font(.system(.body, design: .serif)) }.buttonStyle(.plain) }
                .overlay { if word.count >= 2, hits.isEmpty { ContentUnavailableView.search(text: word) } }
                .searchable(text: $word, placement: .navigationBarDrawer(displayMode: .always), prompt: "A word in this chapter")
                .navigationTitle(hits.isEmpty ? "Search" : "\(hits.count) sentences").toolbarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
    }
    private func lit(_ s: String) -> AttributedString { var a = AttributedString(s); if let r = a.range(of: word, options: [.caseInsensitive, .diacriticInsensitive]) { a[r].font = .system(.body, design: .serif).bold(); a[r].foregroundColor = .accentColor }; return a }
}
