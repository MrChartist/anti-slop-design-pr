import SwiftUI

// MARK: The part. Copy from here.

/// A glass button that floats over a page and opens to a few things to do. The pieces come out of the button and go back into it. It gets out of the way while people read down, and returns as soon as they go back up.
///
///     ScrollView { … }.floatingActions("Add", open: $open, [FloatingAction("Write", "pencil") { write() }, …])
///
/// With VoiceOver on it never hides. With reduced motion it fades instead of moving. One action alone is used at once, without opening.
struct FloatingAction: Identifiable { let id: String, symbol: String, act: () -> Void; init(_ name: String, _ symbol: String, act: @escaping () -> Void) { id = name; self.symbol = symbol; self.act = act } }

struct FloatingActions: ViewModifier {
    let title: String, symbol: String, colour: Color, actions: [FloatingAction]
    @Binding var open: Bool
    @State private var hidden = false
    @State private var turn = 0.0
    @Namespace private var glass
    @ScaledMetric(relativeTo: .title2) private var grown = 62.0
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.accessibilityVoiceOverEnabled) private var spoken

    func body(content: Content) -> some View {
        content
            .onScrollGeometryChange(for: Double.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, now in follow(now) }
            .overlay { if open { Rectangle().fill(.background.opacity(0.72)).ignoresSafeArea().onTapGesture { flip() }.accessibilityHidden(true).transition(.opacity) } }
            .overlay(alignment: .bottomTrailing) { keys.padding(.trailing, 24).padding(.bottom, 12).offset(y: hidden && !calm ? 150 : 0).opacity(hidden ? 0 : 1).allowsHitTesting(!hidden) }
            .sensoryFeedback(.impact(flexibility: .soft, intensity: 0.7), trigger: open)
    }

    private var keys: some View {
        let size = min(grown, 92)
        return GlassEffectContainer(spacing: 18) {
            VStack(alignment: .trailing, spacing: 12) {
                if open {
                    ForEach(actions) { one in
                        Button { flip(); one.act() } label: { Label(one.id, systemImage: one.symbol).font(.headline).padding(.horizontal, 20).frame(minHeight: size - 8).contentShape(.capsule) }
                            .glassEffect(.regular.interactive(), in: .capsule).glassEffectID(one.id, in: glass)
                    }
                }
                Button { if actions.count == 1 { actions[0].act() } else { flip() } } label: { Image(systemName: symbol).font(.title2.weight(.semibold)).foregroundStyle(.white).rotationEffect(.degrees(open ? 45 : 0)).frame(width: size, height: size).contentShape(.circle) }
                    .glassEffect(.regular.tint(colour).interactive(), in: .circle).glassEffectID("main", in: glass).accessibilityLabel(open ? "Close" : title)
            }
        }
        .buttonStyle(.plain)
    }

    private func flip() { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.5, bounce: 0.22)) { open.toggle() } }

    /// Hides after a short way down, returns after a shorter way up. `turn` is where the direction last changed.
    private func follow(_ now: Double) {
        guard !open, !spoken else { return }
        var next = hidden
        if now < 24 { next = false; turn = now } else if hidden { if now > turn { turn = now } else if turn - now > 26 { next = false; turn = now } } else { if now < turn { turn = now } else if now - turn > 44 { next = true; turn = now } }
        if next != hidden { withAnimation(calm ? .easeInOut(duration: 0.2) : .smooth(duration: 0.4)) { hidden = next } }
    }
}

extension View {
    func floatingActions(_ title: String, symbol: String = "plus", colour: Color = .accentColor, open: Binding<Bool>, _ actions: [FloatingAction]) -> some View { modifier(FloatingActions(title: title, symbol: symbol, colour: colour, actions: actions, open: open)) }
}

// MARK: In use

/// A walking diary. Read it, and add to it with one hand while standing on a hill.
struct B7Demo: View {
    @State private var open = Ask.state == "open"
    @State private var added: [B7Line] = []

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                ForEach(added) { line in Label { Text(line.text) } icon: { Image(systemName: line.symbol) }.font(.body.weight(.medium)).transition(.opacity.combined(with: .move(edge: .top))) }
                Text("Left the car at the bridge at seven. Frost on the planks, and nobody else on the path until the first gate.")
                picture("high.webp", "The hut under a pink sky")
                Text("The hut is smaller than it looks from below. Somebody had swept it and left half a candle. We drank the tea outside because the bench was in the sun.")
                Text("Two hours up, with a long stop for a dog that wanted to come along.")
                picture("fern.webp", "A fern beside the stream")
                Text("Down by the stream it is still summer. This one grows out of the wall below the bridge.")
                Text("Next time bring the small stove, and gloves for everyone.")
                picture("lake.webp", "The lake and the boathouse")
                Text("Home by four. The last hour along the water was the best.")
            }
            .font(.body).fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.bottom, 110)
        }
        .defaultScrollAnchor(Ask.state == "down" ? .center : nil)
        .navigationTitle("Sunday, to the hut").toolbar(.hidden, for: .tabBar)
        .floatingActions("Add to the diary", colour: Color(red: 0.04, green: 0.42, blue: 0.36), open: $open, [
            FloatingAction("Mark this place", "mappin.and.ellipse") { add("mappin", "Marked a place at") },
            FloatingAction("Say it", "mic") { add("mic", "Spoke a note at") },
            FloatingAction("Take a picture", "camera") { add("camera", "Took a picture at") },
            FloatingAction("Write", "pencil") { add("pencil", "Wrote a line at") },
        ])
    }

    private func picture(_ file: String, _ words: String) -> some View { Color.clear.frame(height: 236).overlay { Photo(file).scaledToFill() }.clipped().padding(.horizontal, -24).accessibilityElement().accessibilityLabel(words) }
    private func add(_ symbol: String, _ words: String) { withAnimation(.smooth) { added.insert(B7Line(symbol: symbol, text: "\(words) \(currentTime().formatted(date: .omitted, time: .shortened))"), at: 0) } }
}

nonisolated private struct B7Line: Identifiable { let id = UUID(), symbol: String, text: String }
