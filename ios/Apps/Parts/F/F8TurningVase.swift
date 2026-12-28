import SwiftUI

// MARK: The part. Copy from here.

/// A thrown pot that turns under the finger and is lit from where the finger is. No model file: its outline is a row of radii, its painting a function of height and angle.
///
///     @State private var turn = 0.0
///     TurningVase(turn: $turn, glaze: .white, ink: .blue)
///
/// `turn` is in radians and runs on for a moment after a throw. Dragging sideways turns it, the lamp follows the hand.
/// VoiceOver turns it by a quarter with each swipe and says which side is in front. With reduced motion it stops when the finger stops.
struct TurningVase: View {
    @Binding var turn: Double
    var glaze = Color(red: 0.95, green: 0.96, blue: 0.95)
    var ink = Color(red: 0.10, green: 0.22, blue: 0.55)
    @State private var lamp = CGPoint(x: -0.55, y: -0.45)
    @State private var start: Double?
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        GeometryReader { room in
            let w = Double(room.size.width), h = Double(room.size.height)
            VasePicture(turn: turn, x: lamp.x, y: lamp.y, glaze: glaze, ink: ink)
                .contentShape(.rect)
                .gesture(DragGesture(minimumDistance: 2).onChanged { hand in
                    if start == nil { start = turn }
                    turn = (start ?? 0) + Double(hand.translation.width) / (w * 0.30)
                    let to = CGPoint(x: Double(hand.location.x) / w * 2 - 1, y: Double(hand.location.y) / h * 2 - 1)
                    withAnimation(.smooth(duration: 0.25)) { lamp = CGPoint(x: min(1.1, max(-1.1, to.x)), y: min(0.9, max(-1.1, to.y))) }
                }.onEnded { hand in
                    let on = Double(hand.predictedEndTranslation.width - hand.translation.width) / (w * 0.30); start = nil
                    if !calm { withAnimation(.smooth(duration: 1.5)) { turn += min(5, max(-5, on)) } }
                })
        }
        .accessibilityElement().accessibilityLabel("Vase").accessibilityAddTraits(.isImage).accessibilityValue(cos(turn) > 0.7 ? "Front" : cos(turn) < -0.7 ? "Back" : "Side")
        .accessibilityAdjustableAction { way in withAnimation(calm ? nil : .smooth(duration: 0.7)) { turn += way == .increment ? Double.pi / 2 : -Double.pi / 2 } }
    }
}

/// Outline, painting, light, and where they meet.
private struct VasePicture: View, Animatable {
    nonisolated var turn: Double
    nonisolated var x: Double
    nonisolated var y: Double
    let glaze: Color, ink: Color
    nonisolated var animatableData: AnimatablePair<Double, AnimatablePair<Double, Double>> { get { AnimatablePair(turn, AnimatablePair(x, y)) } set { turn = newValue.first; x = newValue.second.first; y = newValue.second.second } }

    var body: some View {
        ZStack {
            Canvas { space, size in cast(space, VaseForm(size)) }
            ZStack {
                VaseOutline().fill(glaze)
                Canvas { space, size in paint(space, VaseForm(size)) }
                light.clipShape(VaseOutline()).blendMode(.multiply)
                Canvas { space, size in shine(space, VaseForm(size)) }.clipShape(VaseOutline())
            }
            .compositingGroup()
            Canvas { space, size in mouth(space, VaseForm(size)) }
        }
    }

    /// The light as a net of colours laid round the pot, one knot for each piece of its surface.
    private var light: some View {
        GeometryReader { room in
            let form = VaseForm(room.size), across = 13, down = 17
            let knots: [(SIMD2<Float>, Color)] = (0..<(across * down)).map { n in
                let v = Double(n / across) / Double(down - 1), a = (Double(n % across) / Double(across - 1) - 0.5) * .pi
                let p = form.point(v, a, wider: 1.05), much = lit(form, v, a)
                return (SIMD2(Float(p.x / room.size.width), Float(p.y / room.size.height)), Color(red: min(1, much * 1.03), green: min(1, much), blue: min(1, much * 0.95 + 0.03)))
            }
            MeshGradient(width: across, height: down, points: knots.map { $0.0 }, colors: knots.map { $0.1 })
        }
    }
    private func lit(_ form: VaseForm, _ v: Double, _ a: Double) -> Double {
        let slope = form.slope(v), long = sqrt(1 + slope * slope), far = sqrt(x * x + y * y + 0.65)
        let hit = (sin(a) * x - slope * y + cos(a) * 0.8) / (long * far)
        return 0.20 + 0.86 * max(0, hit) + 0.10 * max(0, -hit)
    }

    private func paint(_ space: GraphicsContext, _ form: VaseForm) {
        for (v, wide) in [(0.045, 5.0), (0.285, 2.0), (0.31, 5.0), (0.80, 5.0), (0.83, 2.0), (0.955, 3.0)] { space.stroke(form.ring(v), with: .color(ink), lineWidth: wide) }
        // a wave round the shoulder
        var wave = Path(), pen = false
        for i in 0...120 { let a = Double(i) / 120 * 2 * .pi, v = 0.365 + 0.018 * sin(a * 12); if cos(a + turn) > 0.02 { let p = form.point(v, a + turn); if pen { wave.addLine(to: p) } else { wave.move(to: p) }; pen = true } else { pen = false } }
        space.stroke(wave, with: .color(ink), style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))
        // reeds in front, a fish behind
        for i in 0..<9 where i != 4 && i != 5 {
            let foot = Double(i) / 9 * 2 * .pi, high = 0.70 - 0.20 * (0.7 + 0.3 * sin(Double(i) * 2.4)), bend = i % 2 == 0 ? 0.10 : -0.10
            mark(space, form, foot, [(0.79, 0), (0.70, bend * 0.4), (high - 0.03, bend)], wide: 2.6)
            for k in 0..<3 { let v = 0.72 - Double(k) * 0.065, s = k % 2 == 0 ? 1.0 : -1.0; leaf(space, form, [(v, foot), (v - 0.055, foot + s * 0.13), (v - 0.095, foot + s * 0.23), (v - 0.035, foot + s * 0.17)]) }
        }
        let f = Double.pi
        leaf(space, form, [(0.56, f - 0.42), (0.505, f - 0.20), (0.50, f + 0.02), (0.55, f + 0.27), (0.51, f + 0.47), (0.565, f + 0.40), (0.62, f + 0.47), (0.575, f + 0.27), (0.625, f + 0.02), (0.615, f - 0.20)])
        if cos(f - 0.27 + turn) > 0.05 { let e = form.point(0.55, f - 0.27 + turn); space.fill(Path(ellipseIn: CGRect(x: e.x - 3.5, y: e.y - 3.5, width: 7, height: 7)), with: .color(glaze)) }
        for k in 0..<3 { mark(space, form, f - 0.62 - Double(k) * 0.09, [(0.53 - Double(k) * 0.03, 0), (0.525 - Double(k) * 0.03, 0.03)], wide: 4) }
    }
    private func mark(_ space: GraphicsContext, _ form: VaseForm, _ a: Double, _ way: [(Double, Double)], wide: Double) {
        guard way.contains(where: { cos(a + $0.1 + turn) > 0 }) else { return }
        space.stroke(Path { p in for (i, s) in way.enumerated() { let at = form.point(s.0, VaseForm.seen(a + s.1 + turn)); if i == 0 { p.move(to: at) } else { p.addLine(to: at) } } }, with: .color(ink), style: StrokeStyle(lineWidth: wide, lineCap: .round, lineJoin: .round))
    }
    /// A closed brush stroke with round corners.
    private func leaf(_ space: GraphicsContext, _ form: VaseForm, _ edge: [(Double, Double)]) {
        guard edge.contains(where: { cos($0.1 + turn) > 0 }) else { return }
        let dots = edge.map { form.point($0.0, VaseForm.seen($0.1 + turn)) }
        func half(_ a: CGPoint, _ b: CGPoint) -> CGPoint { CGPoint(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2) }
        space.fill(Path { p in p.move(to: half(dots[dots.count - 1], dots[0])); for i in dots.indices { p.addQuadCurve(to: half(dots[i], dots[(i + 1) % dots.count]), control: dots[i]) } }, with: .color(ink))
    }

    /// The lamp itself, seen in the glaze.
    private func shine(_ space: GraphicsContext, _ form: VaseForm) {
        let a = atan2(x, 1.9), low = 0.47 + 0.09 * y
        for (from, to, wide, much) in [(low - 0.10, low + 0.09, 0.075, 0.85), (0.10, 0.20, 0.10, 0.55)] {
            var side = Path(); for i in 0...12 { let t = Double(i) / 12; let p = form.point(from + (to - from) * t, a - wide * sin(t * .pi)); if i == 0 { side.move(to: p) } else { side.addLine(to: p) } }
            for i in (0...12).reversed() { let t = Double(i) / 12; side.addLine(to: form.point(from + (to - from) * t, a + wide * sin(t * .pi))) }
            var soft = space; soft.addFilter(.blur(radius: 5)); soft.fill(side, with: .color(.white.opacity(much)))
        }
    }
    private func mouth(_ space: GraphicsContext, _ form: VaseForm) {
        let c = form.point(0, .pi / 2), wide = c.x - form.middle, box = CGRect(x: form.middle - wide, y: c.y - wide * VaseForm.tilt, width: 2 * wide, height: 2 * wide * VaseForm.tilt)
        space.fill(Path(ellipseIn: box), with: .color(glaze)); space.fill(Path(ellipseIn: box), with: .color(.black.opacity(0.10)))
        space.fill(Path(ellipseIn: box.insetBy(dx: wide * 0.12, dy: wide * 0.12 * VaseForm.tilt)), with: .color(Color(red: 0.10, green: 0.08, blue: 0.09)))
    }
    private func cast(_ space: GraphicsContext, _ form: VaseForm) {
        let foot = form.point(1, 0), wide = form.point(1, .pi / 2).x - form.middle; var soft = space; soft.addFilter(.blur(radius: 13))
        soft.fill(Path(ellipseIn: CGRect(x: form.middle - wide * 1.5 - x * wide * 0.85, y: foot.y - wide * 0.52, width: wide * 3, height: wide * 0.62)), with: .color(.black.opacity(0.42)))
    }
}

/// The pot as numbers: how wide it is at each height, and where a point of its skin lies on the screen.
private nonisolated struct VaseForm {
    static let tilt = 0.15
    static let radii: [Double] = [0.205, 0.180, 0.142, 0.132, 0.170, 0.262, 0.336, 0.362, 0.352, 0.318, 0.272, 0.226, 0.190, 0.172, 0.180]
    let middle: Double, top: Double, tall: Double
    init(_ size: CGSize) { tall = min(Double(size.height) * 0.92, Double(size.width) * 1.22); middle = Double(size.width) / 2; top = (Double(size.height) - tall) / 2 }

    /// An angle on the near half. What lies behind is laid on the edge, so a mark slips round the side and is not cut off.
    static func seen(_ a: Double) -> Double { min(.pi / 2, max(-.pi / 2, remainder(a, 2 * .pi))) }
    func radius(_ v: Double) -> Double {
        let r = VaseForm.radii, s = min(1, max(0, v)) * Double(r.count - 1), i = min(r.count - 2, Int(s)), t = s - Double(i)
        let a = r[max(0, i - 1)], b = r[i], c = r[i + 1], d = r[min(r.count - 1, i + 2)]
        let one = c - a, two = 2 * a - 5 * b + 4 * c - d, three = 3 * b - a - 3 * c + d
        return 0.5 * (2 * b + (one + (two + three * t) * t) * t)
    }
    func slope(_ v: Double) -> Double { let a = max(0, v - 0.02), b = min(1, v + 0.02); return (radius(b) - radius(a)) / (b - a) }
    func point(_ v: Double, _ a: Double, wider: Double = 1) -> CGPoint { let r = radius(v) * tall; return CGPoint(x: middle + r * wider * sin(a), y: top + tall * v + r * cos(a) * VaseForm.tilt) }
    func ring(_ v: Double) -> Path { Path { p in p.move(to: point(v, -.pi / 2)); for i in 1...30 { p.addLine(to: point(v, (Double(i) / 30 - 0.5) * .pi)) } } }
}

private nonisolated struct VaseOutline: Shape {
    func path(in box: CGRect) -> Path {
        let form = VaseForm(box.size)
        return Path { p in
            p.move(to: form.point(0, -.pi / 2)); for i in 1...60 { p.addLine(to: form.point(Double(i) / 60, -.pi / 2)) }
            for i in 1...24 { p.addLine(to: form.point(1, (Double(i) / 24 - 0.5) * .pi)) }
            for i in (0..<60).reversed() { p.addLine(to: form.point(Double(i) / 60, .pi / 2)) }
            p.closeSubpath()
        }
    }
}

// MARK: In use

/// A pottery shows what came out of the kiln. Whoever turns this one finds something on its back.
struct F8Demo: View {
    nonisolated enum Glaze: String, CaseIterable, Identifiable { case cobalt = "Cobalt", iron = "Iron", ash = "Ash green"; var id: String { rawValue } }
    @State private var glaze = Ask.state == "iron" ? Glaze.iron : .cobalt
    @State private var turn = Ask.state == "back" ? Double.pi : Ask.state == "iron" ? 0.6 : 0
    @State private var found = Ask.state == "back"
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let dark = scheme == .dark
        let wall = dark ? Color(red: 0.24, green: 0.13, blue: 0.11) : Color(red: 0.90, green: 0.63, blue: 0.53), table = dark ? Color(red: 0.31, green: 0.19, blue: 0.15) : Color(red: 0.95, green: 0.75, blue: 0.65)
        VStack(alignment: .leading, spacing: 0) {
            Text("Vase, 31 centimetres").font(.largeTitle.bold()).tracking(-0.6).accessibilityAddTraits(.isHeader)
            Text(found ? "Now you have met the fish." : "Turn it. There is something on the back.").font(.title3).contentTransition(.opacity)
            TurningVase(turn: $turn, glaze: skin.0, ink: skin.1).padding(.vertical, 8)
            Picker("Glaze", selection: $glaze) { ForEach(Glaze.allCases) { Text($0.rawValue).tag($0) } }.pickerStyle(.segmented).controlSize(.large)
        }
        .padding(.horizontal, 24).padding(.bottom, 12)
        .background { ZStack(alignment: .bottom) { wall; table.containerRelativeFrame(.vertical) { h, _ in h * 0.27 } }.ignoresSafeArea() }
        .foregroundStyle(dark ? Color.white : Color(red: 0.20, green: 0.07, blue: 0.05))
        .onChange(of: cos(turn) < -0.8) { if $1, !found { withAnimation { found = true } } }
        .sensoryFeedback(.success, trigger: found) { $1 }
        .toolbar { if Ask.state == nil, abs(sin(turn / 2)) > 0.05 { Button("To the front", systemImage: "arrow.counterclockwise") { withAnimation(.smooth(duration: 0.8)) { turn = (turn / (2 * .pi)).rounded() * 2 * .pi } } } }
    }
    private var skin: (Color, Color) {
        switch glaze {
        case .cobalt: (Color(red: 0.95, green: 0.96, blue: 0.95), Color(red: 0.10, green: 0.22, blue: 0.55))
        case .iron: (Color(red: 0.93, green: 0.86, blue: 0.72), Color(red: 0.38, green: 0.14, blue: 0.06))
        case .ash: (Color(red: 0.62, green: 0.74, blue: 0.62), Color(red: 0.10, green: 0.24, blue: 0.19))
        }
    }
}
