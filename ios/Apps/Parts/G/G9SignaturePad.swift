import SwiftUI

// MARK: The part. Copy from here.

/// One touch of the pen: where, in widths of the paper, and how thick the ink lay.
nonisolated struct InkDot: Equatable, Sendable { var x: Double, y: Double, wide: Double }

/// Paper to sign on. The ink runs thin where the finger is quick and thick where it rests; clearing draws the name backwards until the paper is empty.
///
///     SignaturePad(ink: $ink, sideways: sideways)        // sideways turns the paper along the long edge of the phone
///     let picture = ImageRenderer(content: InkView(ink: ink, shown: 1).frame(width: 900, height: 480)).uiImage
///
/// Ink is kept in widths of the paper, so it stays put when the paper turns. Someone who cannot draw can sign with their typed name: offer that beside it, and as the action "Sign by name".
struct SignaturePad: View {
    @Binding var ink: [[InkDot]]
    var sideways = false
    var wipes = 0
    var byName: (() -> Void)?
    @State private var shown = 1.0
    @State private var last: (at: CGPoint, time: Date)?
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        GeometryReader { room in
            let long = sideways ? room.size.height : room.size.width, tall = sideways ? room.size.width : room.size.height
            ZStack(alignment: .bottomLeading) {
                Color(red: 0.96, green: 0.96, blue: 0.94)
                VStack(alignment: .leading, spacing: 4) { Rectangle().frame(height: 1); Text("Sign on the line").font(.footnote) }.foregroundStyle(Color(red: 0.35, green: 0.33, blue: 0.33)).padding(.horizontal, long * 0.06).padding(.bottom, tall * 0.12)
                InkView(ink: ink, shown: shown)
            }
            .frame(width: long, height: tall).clipShape(.rect(cornerRadius: sideways ? 0 : 6)).contentShape(.rect)
            .highPriorityGesture(DragGesture(minimumDistance: 0).onChanged { draw($0, long) }.onEnded { _ in last = nil })
            .rotationEffect(.degrees(sideways ? 90 : 0)).position(x: room.size.width / 2, y: room.size.height / 2)
        }
        .accessibilityElement().accessibilityLabel("Your signature").accessibilityValue(ink.isEmpty ? "Empty" : "Signed").accessibilityAction(named: "Sign by name") { byName?() }.accessibilityAction(named: "Clear") { wipe() }
        .sensoryFeedback(.impact(weight: .light, intensity: 0.5), trigger: ink.count).onChange(of: wipes) { wipe() }
    }

    private func draw(_ touch: DragGesture.Value, _ long: Double) {
        let p = touch.location, fresh = last == nil, gone = max(0.004, touch.time.timeIntervalSince(last?.time ?? touch.time)), way = last.map { hypot(p.x - $0.at.x, p.y - $0.at.y) } ?? 0
        if !fresh && way < 1.5 { return }
        let before = fresh ? 0.011 : ink.last?.last?.wide ?? 0.011, aim = 0.0135 - min(0.0095, way / gone / 1400 * 0.0095), dot = InkDot(x: p.x / long, y: p.y / long, wide: before * 0.7 + aim * 0.3)
        if fresh { ink.append([dot]) } else { ink[ink.count - 1].append(dot) }
        last = (p, touch.time)
    }
    private func wipe() {
        guard !ink.isEmpty else { return }
        if calm { ink = []; return }
        withAnimation(.easeIn(duration: 0.5)) { shown = 0 } completion: { ink = []; shown = 1 }
    }
}

/// The ink by itself, up to a part of its whole length.
struct InkView: View, Animatable {
    let ink: [[InkDot]]
    nonisolated var shown: Double
    nonisolated var animatableData: Double { get { shown } set { shown = newValue } }
    var body: some View {
        Canvas { space, size in
            let w: Double = size.width, all = ink.reduce(0) { $0 + $1.count }; var left = Int(Double(all) * shown)
            for line in ink {
                let dots = line.prefix(max(0, left)); left -= line.count
                func at(_ d: InkDot) -> CGPoint { CGPoint(x: d.x * w, y: d.y * w) }
                func middle(_ a: InkDot, _ b: InkDot) -> CGPoint { CGPoint(x: (a.x + b.x) / 2 * w, y: (a.y + b.y) / 2 * w) }
                if dots.count == 1, let d = dots.first { let r: Double = d.wide * w * 0.7, p = at(d); space.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: r * 2, height: r * 2)), with: .color(InkView.blue)) }
                for i in dots.indices.dropFirst() {
                    let a = dots[max(dots.startIndex, i - 2)], b = dots[i - 1], c = dots[i]; var bit = Path(); bit.move(to: middle(a, b)); bit.addQuadCurve(to: middle(b, c), control: at(b)); space.stroke(bit, with: .color(InkView.blue), style: StrokeStyle(lineWidth: b.wide * w, lineCap: .round))
                }
            }
        }
        .allowsHitTesting(false).accessibilityHidden(true)
    }
    static let blue = Color(red: 0.07, green: 0.10, blue: 0.38)
}

// MARK: In use

/// A violin on loan. The paper can be turned so that a long name has room.
struct G9Demo: View {
    @State private var ink: [[InkDot]] = ["signed", "sideways", "done"].contains(Ask.state) ? G9Demo.sample : []
    @State private var sideways = Ask.state == "sideways"
    @State private var wipes = 0
    @State private var name = ""
    @State private var naming = false
    @State private var done = Ask.state == "done"
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let ground = scheme == .dark ? Color(red: 0.13, green: 0.03, blue: 0.05) : Color(red: 0.36, green: 0.07, blue: 0.11)
        ZStack {
            if sideways { SignaturePad(ink: $ink, sideways: true, wipes: wipes).ignoresSafeArea() } else {
                ScrollView {
                    VStack(alignment: .leading, spacing: 10) {
                        Color.clear.frame(height: 132).overlay { Photo("violin.webp").scaledToFit().frame(width: 132, height: 372).rotationEffect(.degrees(90)) }.accessibilityHidden(true)
                        Text(done ? "It is yours until 30 March" : "This violin goes home with you until 30 March").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).padding(.top, 14)
                        Text(done ? "This was a sample. Your signature was not kept." : "Keep it away from the radiator and out of the sun. If a string breaks, tell us; it costs you nothing.").font(.title3).fixedSize(horizontal: false, vertical: true)
                        if name.isEmpty { SignaturePad(ink: $ink, wipes: wipes, byName: { naming = true }).aspectRatio(1.85, contentMode: .fit).allowsHitTesting(!done).padding(.top, 12) } else { Text(name).font(.largeTitle.italic()).fontDesign(.serif).padding(.top, 12) }
                    }
                    .padding(24)
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity).foregroundStyle(.white).background(sideways ? Color(red: 0.96, green: 0.96, blue: 0.94) : ground).environment(\.colorScheme, sideways ? .light : .dark).tint(sideways ? InkView.blue : Color(red: 1, green: 0.76, blue: 0.50))
        .toolbar {
            ToolbarItem(placement: .bottomBar) { Button("Draw it again", systemImage: "eraser") { wipes += 1; name = ""; done = false }.disabled(ink.isEmpty && name.isEmpty) }
            ToolbarItem(placement: .bottomBar) { Button(sideways ? "Turn the paper back" : "Turn the paper sideways", systemImage: sideways ? "rectangle.portrait.rotate" : "rectangle.landscape.rotate") { withAnimation(calm ? nil : .smooth(duration: 0.5)) { sideways.toggle() } }.disabled(done) }
            ToolbarItem(placement: .bottomBar) { Button("Type my name instead", systemImage: "keyboard") { naming = true }.disabled(done) }
            ToolbarSpacer(.flexible, placement: .bottomBar)
            ToolbarItem(placement: .bottomBar) { Button(sideways ? "Done" : "Take it home") { withAnimation(calm ? nil : .smooth) { if sideways { sideways = false } else { done = true } } }.buttonStyle(.glassProminent).tint(sideways ? InkView.blue : Color(red: 1, green: 0.76, blue: 0.50)).disabled(done || (ink.isEmpty && name.isEmpty)) }
        }
        .toolbar(.hidden, for: .tabBar).sensoryFeedback(.success, trigger: done) { $1 }
        .alert("Sign by name", isPresented: $naming) { TextField("Your name", text: $name); Button("Use it") { ink = [] }; Button("Cancel", role: .cancel) { name = "" } }
    }

    /// A name nobody has: a run of loops, a line below it and a dot.
    private static let sample: [[InkDot]] = {
        let loops = (0...150).map { i -> InkDot in
            let t = Double(i) / 150, turn = t * 2 * .pi * 6.5, high = 0.105 * (1 - 0.75 * t) * (0.72 + 0.28 * sin(t * 11)) + 0.012
            return InkDot(x: 0.13 + 0.62 * t - 0.034 * sin(turn), y: 0.30 - high * cos(turn) - 0.03 * t, wide: 0.0085 + 0.0045 * cos(turn + 0.6))
        }
        let below = (0...40).map { i -> InkDot in let t = Double(i) / 40; return InkDot(x: 0.80 - 0.58 * t, y: 0.385 + 0.018 * sin(t * 5), wide: 0.004 + 0.006 * sin(t * .pi)) }
        return [loops, below, [InkDot(x: 0.50, y: 0.155, wide: 0.012)]]
    }()
}
