import SwiftUI

// MARK: The part. Copy from here.

/// Something with two sides. A press turns it over where it is; a long press lifts the other side out, large enough to read, with everything one can do with it below.
///
///     TurningCard(turned: $turned, corner: 6, peek: CGSize(width: 340, height: 240)) { Front(card) } back: { Back(card) } acts: { Button("Answer") { … } }
///
/// The long press is the system's own context menu, so it also opens with a right click and from the VoiceOver actions. With reduced motion the sides change without turning.
struct TurningCard<Front: View, Back: View, Acts: View>: View {
    @Binding var turned: Bool
    var corner = 6.0
    let peek: CGSize
    let front: Front, back: Back, acts: Acts
    @Environment(\.accessibilityReduceMotion) private var calm

    init(turned: Binding<Bool>, corner: Double = 6, peek: CGSize, @ViewBuilder front: () -> Front, @ViewBuilder back: () -> Back, @ViewBuilder acts: () -> Acts) {
        _turned = turned; self.corner = corner; self.peek = peek; self.front = front(); self.back = back(); self.acts = acts()
    }

    var body: some View {
        Button { withAnimation(calm ? nil : .spring(duration: 0.6, bounce: 0.15)) { turned.toggle() } } label: {
            ZStack {
                front.accessibilityHidden(turned).modifier(CardSide(turn: turned ? 180 : 0, back: false))
                back.accessibilityHidden(!turned).modifier(CardSide(turn: turned ? 180 : 0, back: true))
            }
            .contentShape(.rect(cornerRadius: corner))
        }
        .buttonStyle(.plain).contentShape(.contextMenuPreview, .rect(cornerRadius: corner))
        .contextMenu { acts } preview: { back.frame(width: peek.width, height: peek.height) }
        .accessibilityHint(turned ? "Shows the front" : "Shows the back").sensoryFeedback(.impact(weight: .light), trigger: turned)
    }
}

/// One side of a card. It is drawn only while it faces the reader.
private struct CardSide: ViewModifier, Animatable {
    nonisolated var turn: Double
    let back: Bool
    nonisolated var animatableData: Double { get { turn } set { turn = newValue } }
    func body(content: Content) -> some View {
        let seen = back ? turn > 90 : turn <= 90
        content.opacity(seen ? 1 : 0).rotation3DEffect(.degrees(back ? turn - 180 : turn), axis: (x: 0, y: 1, z: 0), perspective: 0.45)
    }
}

// MARK: In use

nonisolated private struct D6Card: Identifiable, Equatable { let id: String, name: String, from: String, words: String, lean: Double, stamp: String }

/// Postcards behind wires on a yellow kitchen wall. The front is the picture, the peek is what was written.
struct D6Demo: View {
    @State private var cards = D6Demo.all
    @State private var turned: Set<String> = Ask.state == "back" ? ["poppies.webp", "shore.webp"] : []
    @State private var answer: D6Card?
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm

    private static let all = [
        D6Card(id: "poppies.webp", name: "Poppies", from: "Ines", words: "The whole hill was red. I counted to two hundred and then the bus came.", lean: -2.2, stamp: "leaf.fill"),
        D6Card(id: "jelly.webp", name: "Jellyfish", from: "Tomasz", words: "It looked at nobody. We stayed an hour. Bring the children in autumn.", lean: 1.4, stamp: "fish.fill"),
        D6Card(id: "saturn.webp", name: "Saturn", from: "Wren", words: "Seen from the roof with your old telescope. It really has the rings.", lean: 1.8, stamp: "moon.stars.fill"),
        D6Card(id: "shore.webp", name: "The far sands", from: "Ada", words: "Too cold to swim. I swam. Soup at yours on Sunday?", lean: -1.2, stamp: "bird.fill"),
    ]

    var body: some View {
        let wall = scheme == .dark ? Color(red: 0.36, green: 0.26, blue: 0.05) : Color(red: 0.95, green: 0.74, blue: 0.24)
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 22)], spacing: 34) {
                ForEach(cards) { c in
                    let on = Binding { turned.contains(c.id) } set: { now in if now { turned.insert(c.id) } else { turned.remove(c.id) } }
                    TurningCard(turned: on, corner: 4, peek: CGSize(width: 340, height: 250)) { D6Front(card: c) } back: { D6Back(card: c) } acts: {
                        Button("Answer", systemImage: "pencil.line") { answer = c }
                        Button("Put it first", systemImage: "arrow.up.to.line") { withAnimation(calm ? nil : .smooth) { cards.removeAll { $0 == c }; cards.insert(c, at: 0) } }
                        ShareLink(item: "\(c.name), from \(c.from): \(c.words)")
                        Divider()
                        Button("Into the drawer", systemImage: "archivebox", role: .destructive) { withAnimation(calm ? nil : .smooth) { cards.removeAll { $0 == c } } }
                    }
                    .aspectRatio(0.76, contentMode: .fit).rotationEffect(.degrees(c.lean), anchor: .bottom)
                    .overlay(alignment: .bottom) { D6Wire().stroke(Color(white: scheme == .dark ? 0.72 : 0.22), style: StrokeStyle(lineWidth: 2.6, lineCap: .round, lineJoin: .round)).frame(height: 40).padding(.horizontal, -8).offset(y: 9).allowsHitTesting(false) }
                }
            }
            .padding(.horizontal, 26).padding(.top, 20).padding(.bottom, 40)
        }
        .overlay { if cards.isEmpty { ContentUnavailableView { Label("Nothing on the wall", systemImage: "rectangle.portrait.on.rectangle.portrait") } actions: { Button("Take them out of the drawer") { withAnimation { cards = D6Demo.all } }.buttonStyle(.glass) } } }
        .background { wall.ignoresSafeArea() }
        .navigationTitle("On the kitchen wall").toolbarTitleDisplayMode(.inlineLarge)
        .sheet(item: $answer) { c in D6Answer(card: c).presentationDetents([.medium, .large]) }
    }
}

private struct D6Front: View {
    let card: D6Card
    var body: some View { Color.clear.pictureGround(card.id).padding(8).background(.white).clipShape(.rect(cornerRadius: 4)).accessibilityElement().accessibilityLabel("Postcard, \(card.name), from \(card.from)") }
}

/// The written side: words by hand, a stamp, lines for the address.
private struct D6Back: View {
    let card: D6Card
    var body: some View {
        let ink = Color(red: 0.10, green: 0.17, blue: 0.42)
        GeometryReader { room in
            let large = room.size.width > 260
            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .top) {
                    Text(card.name).font(large ? .footnote : .caption2).foregroundStyle(.black.opacity(0.6))
                    Spacer()
                    Image(systemName: card.stamp).font(large ? .title2 : .footnote).foregroundStyle(.white).frame(width: large ? 48 : 28, height: large ? 58 : 34).background(Color(red: 0.76, green: 0.22, blue: 0.16)).padding(large ? 4 : 2).overlay { Rectangle().strokeBorder(.black.opacity(0.35), style: StrokeStyle(lineWidth: 1, dash: [2, 2])) }
                }
                Text(card.words).font(.custom("Noteworthy-Light", size: large ? 21 : 15, relativeTo: .body)).minimumScaleFactor(0.6).foregroundStyle(ink)
                Spacer(minLength: 0)
                Text(card.from).font(.custom("Noteworthy-Bold", size: large ? 21 : 15, relativeTo: .body)).lineLimit(1).foregroundStyle(ink)
            }
            .padding(large ? 20 : 12)
        }
        .background(Color(red: 0.97, green: 0.97, blue: 0.95)).clipShape(.rect(cornerRadius: 4)).dynamicTypeSize(...DynamicTypeSize.accessibility1).accessibilityElement().accessibilityLabel("\(card.from) wrote: \(card.words)")
    }
}

/// Two hooks and a wire: what holds a card to the wall.
nonisolated private struct D6Wire: Shape {
    func path(in r: CGRect) -> Path {
        Path { p in
            for x in [r.minX + r.width * 0.2, r.minX + r.width * 0.8] { p.move(to: CGPoint(x: x, y: r.minY)); p.addLine(to: CGPoint(x: x, y: r.maxY - 6)); p.addQuadCurve(to: CGPoint(x: x + 6, y: r.maxY), control: CGPoint(x: x, y: r.maxY)) }
            p.move(to: CGPoint(x: r.minX, y: r.maxY - 12)); p.addLine(to: CGPoint(x: r.maxX, y: r.maxY - 12))
        }
    }
}

private struct D6Answer: View {
    let card: D6Card
    @State private var text = ""
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            TextField("Dear \(card.from)", text: $text, axis: .vertical).font(.title3).padding(20).frame(maxHeight: .infinity, alignment: .top)
                .navigationTitle("Answer \(card.from)").toolbarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Not now", systemImage: "xmark", role: .cancel) { dismiss() } }; ToolbarItem(placement: .confirmationAction) { Button("Keep it", systemImage: "checkmark", role: .confirm) { dismiss() }.disabled(text.isEmpty) } }
        }
    }
}
