import SwiftUI

// MARK: The part. Copy from here.

/// Two states of one picture, with a line to push between them. The line leans into the movement like a wiper and stands up again when the hand stops.
///
///     BeforeAfter(at: $line) { Image("before").resizable() } after: { Image("after").resizable() }
///
/// `line` is 0 when only the second picture shows and 1 when only the first does. Drag anywhere. There is one soft stop in the middle.
/// VoiceOver swipes up and down to move the line in tenths. With reduced motion the line stays upright and does not show itself at the start.
struct BeforeAfter<Before: View, After: View>: View {
    @Binding var line: Double
    let before: Before, after: After
    @State private var lean = 0.0
    @State private var start: Double?
    @Environment(\.accessibilityReduceMotion) private var calm

    init(at line: Binding<Double>, @ViewBuilder before: () -> Before, @ViewBuilder after: () -> After) { _line = line; self.before = before(); self.after = after() }

    var body: some View {
        GeometryReader { room in
            let w = Double(room.size.width), h = Double(room.size.height)
            ZStack {
                after.scaledToFill().frame(width: w, height: h).clipped()
                before.scaledToFill().frame(width: w, height: h).clipped().clipShape(WiperCut(line: line, lean: lean))
                WiperEdge(line: line, lean: lean).stroke(.white, lineWidth: 2.5)
                Image(systemName: "chevron.left.chevron.right").font(.headline).foregroundStyle(.primary).frame(width: 54, height: 54).glassEffect(.regular.interactive(), in: .circle)
                    .rotationEffect(.radians(lean)).position(x: w * line, y: h * 0.5)
            }
            .contentShape(.rect)
            .gesture(DragGesture(minimumDistance: 4).onChanged { hand in
                if start == nil { start = line }
                let moved = Double(hand.translation.width) / w
                var to = min(1, max(0, (start ?? line) + moved)); if abs(to - 0.5) < 0.018 { to = 0.5 }
                line = to
                withAnimation(.smooth(duration: 0.18)) { lean = calm ? 0 : min(0.16, max(-0.16, Double(hand.velocity.width) / 7000)) }
            }.onEnded { _ in start = nil; withAnimation(.spring(duration: 0.6, bounce: 0.5)) { lean = 0 } })
        }
        .sensoryFeedback(.selection, trigger: line == 0.5) { $1 }.sensoryFeedback(.impact(flexibility: .rigid, intensity: 0.6), trigger: line == 0 || line == 1) { $1 }
        .accessibilityElement(children: .ignore).accessibilityLabel("Before and after").accessibilityValue("\(Int((line * 100).rounded())) percent before")
        .accessibilityAdjustableAction { way in withAnimation(.smooth) { line = min(1, max(0, line + (way == .increment ? 0.1 : -0.1))) } }
    }

    /// Shows once, without words, that the line can be moved.
    func showsItself() -> some View { modifier(WiperHint(line: $line)) }
}

private struct WiperHint: ViewModifier {
    @Binding var line: Double
    @Environment(\.accessibilityReduceMotion) private var calm
    func body(content: Content) -> some View {
        content.task {
            guard !calm else { return }; let home = line
            try? await Task.sleep(for: .milliseconds(500)); guard line == home else { return }
            withAnimation(.smooth(duration: 0.5)) { line = home + 0.08 } completion: { if line == home + 0.08 { withAnimation(.spring(duration: 0.7, bounce: 0.3)) { line = home } } }
        }
    }
}

private nonisolated struct WiperCut: Shape {
    var line: Double, lean: Double
    var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(line, lean) } set { line = newValue.first; lean = newValue.second } }
    func path(in box: CGRect) -> Path {
        let x = Double(box.width) * line, off = tan(lean) * Double(box.height) / 2
        return Path { $0.move(to: CGPoint(x: -400, y: 0)); $0.addLine(to: CGPoint(x: x + off, y: 0)); $0.addLine(to: CGPoint(x: x - off, y: box.height)); $0.addLine(to: CGPoint(x: -400, y: box.height)); $0.closeSubpath() }
    }
}

private nonisolated struct WiperEdge: Shape {
    var line: Double, lean: Double
    var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(line, lean) } set { line = newValue.first; lean = newValue.second } }
    func path(in box: CGRect) -> Path {
        let x = Double(box.width) * line, off = tan(lean) * Double(box.height) / 2
        return Path { $0.move(to: CGPoint(x: x + off, y: 0)); $0.addLine(to: CGPoint(x: x - off, y: box.height)) }
    }
}

// MARK: In use

/// A slide from an attic, before and after four hours of cleaning.
struct F4Demo: View {
    @State private var line = Ask.state == "after" ? 0.28 : Ask.state == "before" ? 0.68 : 0.5
    var body: some View {
        BeforeAfter(at: $line) {
            Photo("high.webp").grayscale(0.92).contrast(0.62).brightness(0.10).colorMultiply(Color(red: 0.95, green: 0.83, blue: 0.64)).overlay { F4Dirt() }
        } after: { Photo("high.webp").contrast(1.04) }
        .showsItself().ignoresSafeArea()
        .preferredColorScheme(.light) // the sky is pale at night as well, and the clock stands on it
        .overlay(alignment: .bottomLeading) {
            VStack(alignment: .leading, spacing: 6) {
                Text("The upper hut, about 1974").font(.title.bold()).tracking(-0.4)
                Text(line > 0.5 ? "As it came out of the attic, box 12. The long scratch was a hair on the film." : "After four hours. The sky was pink all along.").font(.body).contentTransition(.opacity).animation(.easeInOut(duration: 0.25), value: line > 0.5)
            }
            .fixedSize(horizontal: false, vertical: true).foregroundStyle(.white).padding(.horizontal, 24).padding(.top, 90).padding(.bottom, 14).frame(maxWidth: .infinity, alignment: .leading)
            .background { LinearGradient(colors: [.clear, .black.opacity(0.80)], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.75)).ignoresSafeArea() }.allowsHitTesting(false)
        }
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Button(line > 0.5 ? "Show all of the new one" : "Show all of the old one", systemImage: "circle.righthalf.filled") { withAnimation(.smooth(duration: 0.6)) { line = line > 0.5 ? 0 : 1 } } } }
    }
}

/// Dust, two scratches and a water mark.
private struct F4Dirt: View {
    var body: some View {
        Canvas { space, size in
            let w = size.width, h = size.height
            for i in 0..<150 { let n = Double(i), r = 0.5 + 1.5 * abs(sin(n * 3.7)); space.fill(Path(ellipseIn: CGRect(x: w * abs(sin(n * 12.9)), y: h * abs(cos(n * 7.3)), width: r, height: r * 1.3)), with: .color(i % 3 == 0 ? .black.opacity(0.4) : .white.opacity(0.65))) }
            space.stroke(Path { $0.move(to: CGPoint(x: w * 0.31, y: 0)); $0.addCurve(to: CGPoint(x: w * 0.40, y: h * 0.72), control1: CGPoint(x: w * 0.36, y: h * 0.24), control2: CGPoint(x: w * 0.30, y: h * 0.50)) }, with: .color(.white.opacity(0.8)), lineWidth: 1.1)
            space.stroke(Path { $0.move(to: CGPoint(x: w * 0.44, y: h * 0.12)); $0.addLine(to: CGPoint(x: w * 0.435, y: h)) }, with: .color(.white.opacity(0.4)), lineWidth: 0.8)
            space.stroke(Path(ellipseIn: CGRect(x: w * 0.14, y: h * 0.16, width: w * 0.24, height: h * 0.17)), with: .color(Color(red: 0.42, green: 0.27, blue: 0.10).opacity(0.35)), lineWidth: 3)
        }
        .accessibilityHidden(true)
    }
}
