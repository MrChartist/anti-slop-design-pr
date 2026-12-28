import SwiftUI

/// The envelope opens when it is pressed, and the sheet comes up out of it.
struct ReadView: View {
    let letter: Letter
    @Environment(Desk.self) private var desk
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var out = Launch.screen == "read"

    var body: some View {
        NavigationStack {
            ZStack {
                Color.desk.ignoresSafeArea()
                if out || letter.opened {
                    ScrollView {
                        VStack(alignment: .leading, spacing: 26) {
                            Text(letter.text).font(.system(.title3, design: .serif)).lineSpacing(8).textSelection(.enabled)
                            Text(letter.from == Letter.me ? "Yours" : letter.from).font(.system(.title, design: .serif).italic())
                        }
                        .foregroundStyle(letter.paper.pen).padding(.horizontal, 26).padding(.top, 30).padding(.bottom, 40).frame(maxWidth: .infinity, minHeight: 560, alignment: .topLeading)
                        .background { Sheet(paper: letter.paper == .blue ? .plain : letter.paper).overlay { letter.paper.ground.opacity(letter.paper == .blue ? 1 : 0) } }.clipShape(.rect(cornerRadius: 3)).shadow(color: .black.opacity(0.22), radius: 16, y: 10).padding(20)
                    }
                    .transition(calm ? .opacity : .move(edge: .bottom).combined(with: .opacity))
                } else {
                    VStack(spacing: 34) { Envelope(letter: letter).padding(.horizontal, 20); Text("Press to open").font(.system(.title2, design: .serif)) }
                        .contentShape(.rect).onTapGesture(perform: open).accessibilityAction(.default, open).transition(calm ? .opacity : .move(edge: .top).combined(with: .opacity))
                }
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { if out { desk.open(letter) }; dismiss() } }; if out || letter.opened { ToolbarItem(placement: .topBarTrailing) { Text(letter.posted.formatted(.dateTime.day().month(.wide))).font(.system(.subheadline, design: .serif)).fixedSize().padding(.horizontal, 6) } } }
        }
        .sensoryFeedback(.impact(flexibility: .soft), trigger: out)
    }
    private func open() { withAnimation(calm ? nil : .smooth(duration: 0.7)) { out = true } }
}

struct WayView: View {
    @Environment(Desk.self) private var desk
    var body: some View {
        let now = currentTime(), going = desk.letters.filter { $0.arrives > now }
        ScrollView { VStack(alignment: .leading, spacing: 34) { ForEach(going) { l in VStack(alignment: .leading, spacing: 20) { Envelope(letter: l).rotationEffect(.degrees(-1)); Journey(letter: l, now: now); Text("It cannot be called back. That is part of it.").foregroundStyle(.primary.opacity(0.72)) } } }.padding(24) }
            .background(Color.desk).overlay { if going.isEmpty { ContentUnavailableView("Nothing is on its way", systemImage: "envelope") } }.navigationTitle("On its way").toolbarTitleDisplayMode(.inline)
    }
}

struct DrawerView: View {
    let only: String?
    @Environment(Desk.self) private var desk
    @State private var read: Letter?
    @State private var text = ""

    var body: some View {
        let now = currentTime(), kept = desk.letters.filter { l in (only == nil || l.from == only || l.to == only) && (l.opened || l.from == Letter.me) && l.arrives <= now && (text.isEmpty || (l.text + l.from + l.to).localizedStandardContains(text)) }
        ScrollView {
            VStack(spacing: -70) { ForEach(Array(kept.enumerated()), id: \.element.id) { i, l in Button { read = l } label: { Envelope(letter: l) }.buttonStyle(.plain).rotationEffect(.degrees([-1.2, 0.8, -0.4, 1.3][i % 4])).zIndex(-Double(i)) } }.padding(.horizontal, 26).padding(.vertical, 16)
        }
        .background(Color.desk).overlay { if kept.isEmpty { if text.isEmpty { ContentUnavailableView(only.map { "Nothing from \($0) yet" } ?? "The drawer is empty", systemImage: "archivebox") } else { ContentUnavailableView.search(text: text) } } }
        .searchable(text: $text, prompt: "A word you remember").navigationTitle(only ?? "The drawer").fullScreenCover(item: $read) { ReadView(letter: $0) }
    }
}
