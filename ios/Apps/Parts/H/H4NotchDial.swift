import SwiftUI

// MARK: The part. Copy from here.

/// A large dial of which one sees the upper part. It sticks a little in every notch and jumps to the next, so the hand can count without looking. The light on the metal stays where it is while the dial turns under it.
///
///     NotchDial("Heat", value: $heat, in: 0...1300, step: 20, long: 5) { "\(Int($0))" }
///         .frame(height: 300)
///
/// Every fifth notch (`long`) is firmer and carries its figure. VoiceOver finds one value going up and down by a step. Reduced motion turns it without the spring.
struct NotchDial: View {
    let name: String
    @Binding var value: Double
    let limits: ClosedRange<Double>, step: Double, long: Int
    let says: (Double) -> String
    @State private var loose: Double?
    @State private var last: Double?
    @State private var kept: Double?
    @Environment(\.accessibilityReduceMotion) private var calm
    static let part = 6.0

    init(_ name: String, value: Binding<Double>, in limits: ClosedRange<Double>, step: Double, long: Int = 5, says: @escaping (Double) -> String) { self.name = name; _value = value; self.limits = limits; self.step = step; self.long = long; self.says = says }

    private var notch: Int { Int((value / step).rounded()) }

    var body: some View {
        GeometryReader { room in
            let r = room.size.width * 0.68, middle = CGPoint(x: room.size.width / 2, y: r + 34)
            ZStack {
                Circle().fill(AngularGradient(stops: NotchDial.metal, center: .center)).overlay { Circle().stroke(.black.opacity(0.5), lineWidth: 1) }.frame(width: r * 2, height: r * 2).position(middle)
                DialFace(turn: loose ?? Double(notch), first: Int((limits.lowerBound / step).rounded()), end: Int((limits.upperBound / step).rounded()), long: long, step: step, says: says, middle: middle, r: r)
                Circle().fill(Color(white: 0.13)).overlay { Circle().stroke(AngularGradient(stops: NotchDial.metal, center: .center), lineWidth: 2) }.frame(width: r * 1.12, height: r * 1.12).position(middle)
                DialPointer().fill(.tint).frame(width: 20, height: 18).position(x: room.size.width / 2, y: 16)
            }
            .contentShape(.rect).gesture(DragGesture(minimumDistance: 0).onChanged { turn($0.location, middle) }.onEnded { _ in last = nil; kept = nil; withAnimation(calm ? nil : .spring(duration: 0.25, bounce: 0.4)) { loose = nil } })
        }
        .clipped().animation(calm || loose != nil ? nil : .snappy, value: value)
        .sensoryFeedback(trigger: notch) { _, now in now % long == 0 ? .impact(weight: .heavy, intensity: 0.9) : .impact(weight: .light, intensity: 0.6) }
        .accessibilityElement().accessibilityLabel(name).accessibilityValue(says(value)).accessibilityAdjustableAction { way in value = held(value + (way == .increment ? step : -step)) }
    }

    private func held(_ v: Double) -> Double { min(limits.upperBound, max(limits.lowerBound, v)) }
    private func turn(_ finger: CGPoint, _ middle: CGPoint) {
        let now = atan2(finger.y - middle.y, finger.x - middle.x) * 180 / .pi; defer { last = now }
        guard let last else { return }
        let by = (now - last + 540).truncatingRemainder(dividingBy: 360) - 180, free = min(limits.upperBound / step, max(limits.lowerBound / step, raw - by / NotchDial.part)), near = free.rounded()
        raw = free; let off = free - near; loose = near + off * abs(off) * 2 // slow near the notch, quick between two
        if near != Double(notch) { value = near * step }
    }
    private var raw: Double { get { last == nil ? Double(notch) : kept ?? Double(notch) } nonmutating set { kept = newValue } }

    /// Brushed metal: bright where the light falls in, twice round.
    private static let shine: [(Double, Double)] = [(0, 0.42), (0.09, 0.30), (0.20, 0.62), (0.25, 0.80), (0.30, 0.62), (0.41, 0.28), (0.52, 0.40), (0.62, 0.30), (0.75, 0.58), (0.88, 0.28), (1, 0.42)]
    static let metal = shine.map { Gradient.Stop(color: Color(white: $0.1), location: $0.0) }
}

/// The marks and figures that turn.
private struct DialFace: View, Animatable {
    nonisolated var turn: Double
    let first: Int, end: Int, long: Int, step: Double, says: (Double) -> String, middle: CGPoint, r: Double
    nonisolated var animatableData: Double { get { turn } set { turn = newValue } }
    var body: some View {
        Canvas { space, _ in
            for i in max(first, Int(turn) - 14)...max(first, min(end, Int(turn) + 14)) {
                let a = (Double(i) - turn) * NotchDial.part, big = i % long == 0; var here = space; here.translateBy(x: middle.x, y: middle.y); here.rotate(by: .degrees(a))
                here.fill(Path(roundedRect: CGRect(x: big ? -1.6 : -0.8, y: -r + 8, width: big ? 3.2 : 1.6, height: big ? 26 : 15), cornerRadius: 1), with: .color(.black.opacity(0.85)))
                if big { here.draw(Text(says(Double(i) * step)).font(.title3.weight(.bold)).monospacedDigit().foregroundStyle(Color.black.opacity(0.88)), at: CGPoint(x: 0, y: -r + 52)) }
            }
            // the ribs one holds
            for i in 0..<120 { let a = (Double(i) * 3 - turn * NotchDial.part) * .pi / 180, x = cos(a), y = sin(a); guard y < 0.1 else { continue }; space.stroke(Path { $0.move(to: CGPoint(x: middle.x + x * r * 0.575, y: middle.y + y * r * 0.575)); $0.addLine(to: CGPoint(x: middle.x + x * r * 0.63, y: middle.y + y * r * 0.63)) }, with: .color(.black.opacity(0.55)), lineWidth: 2.4) }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
    }
}

private nonisolated struct DialPointer: Shape { func path(in r: CGRect) -> Path { Path { $0.move(to: CGPoint(x: r.minX, y: r.minY)); $0.addLine(to: CGPoint(x: r.maxX, y: r.minY)); $0.addLine(to: CGPoint(x: r.midX, y: r.maxY)); $0.closeSubpath() } } }

// MARK: In use

/// A potter's kiln. The room has the colour that clay really has at that heat.
struct H4Demo: View {
    @State private var heat: Double = ["cold": 220.0, "white": 1280][Ask.state ?? ""] ?? 1060
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var big = 64.0

    var body: some View {
        let glow = H4Glow.at(heat), pale = glow.light > 0.19
        VStack(alignment: .leading, spacing: 4) {
            Text("\(Int(heat)) degrees").font(.system(size: big, weight: .bold)).fontWidth(.condensed).tracking(-1).monospacedDigit().lineLimit(1).minimumScaleFactor(0.5).contentTransition(calm ? .opacity : .numericText(value: heat)).animation(calm ? nil : .snappy(duration: 0.2), value: heat)
            Text(says).font(.title3.weight(.medium)).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity).animation(.easeInOut(duration: 0.2), value: says)
            Photo("teapot.webp").scaledToFit().colorMultiply(H4Glow.at(heat + 130).pot).frame(maxWidth: .infinity, maxHeight: 260).padding(.vertical, 12).accessibilityLabel("A teapot in the kiln")
            Spacer(minLength: 0)
        }
        .foregroundStyle(pale ? Color(red: 0.14, green: 0.04, blue: 0.01) : .white).padding(.horizontal, 24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .safeAreaInset(edge: .bottom, spacing: 0) { NotchDial("Heat of the kiln", value: $heat, in: 0...1300, step: 20) { "\(Int($0))" }.frame(height: 274).tint(pale ? Color(red: 0.14, green: 0.04, blue: 0.01) : .white) }
        .ignoresSafeArea(edges: .bottom)
        .background(glow.color.ignoresSafeArea()).animation(calm ? nil : .easeOut(duration: 0.25), value: heat).environment(\.colorScheme, pale ? .light : .dark).toolbar(.hidden, for: .tabBar)
    }

    private var says: String { heat < 120 ? "Cold. The door can be opened." : heat < 600 ? "The last water leaves the clay." : heat < 960 ? "It glows, but it would still be soft." : heat < 1120 ? "Hard and still thirsty: earthenware." : heat < 1240 ? "Too hot for one clay, too cold for the other." : "Stoneware and porcelain close up." }
}

/// The colour of heat, from ash to nearly white.
nonisolated struct H4Glow {
    let r: Double, g: Double, b: Double
    var color: Color { Color(red: r, green: g, blue: b) }
    var pot: Color { Color(red: 0.42 + 0.58 * r, green: 0.36 + 0.64 * g, blue: 0.34 + 0.60 * b) }
    var light: Double { 0.2126 * pow(r, 2.2) + 0.7152 * pow(g, 2.2) + 0.0722 * pow(b, 2.2) }
    private static let marks: [(Double, Double, Double, Double)] = [(0, 0.12, 0.12, 0.13), (440, 0.13, 0.10, 0.10), (560, 0.27, 0.05, 0.03), (700, 0.50, 0.07, 0.03), (850, 0.76, 0.15, 0.04), (1000, 0.93, 0.34, 0.06), (1150, 1, 0.60, 0.17), (1300, 1, 0.86, 0.55)]
    static func at(_ heat: Double) -> H4Glow {
        guard let i = marks.firstIndex(where: { $0.0 >= heat }), i > 0 else { let m = heat <= 0 ? marks[0] : marks[marks.count - 1]; return H4Glow(r: m.1, g: m.2, b: m.3) }
        let a = marks[i - 1], z = marks[i], t: Double = (heat - a.0) / (z.0 - a.0); return H4Glow(r: a.1 + (z.1 - a.1) * t, g: a.2 + (z.2 - a.2) * t, b: a.3 + (z.3 - a.3) * t)
    }
}
