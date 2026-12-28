import SwiftUI

// MARK: The part. Copy from here.

/// Two colours for a whole app: the one that can be pressed, and its pair for the one thing that needs a look. You give each colour once. The four looks (light, dark, and both with higher contrast) are measured against the ground until words in them can be read.
///
///     let inks = TwoInks(accent: [0.06, 0.24, 0.80], pair: [0.88, 0.25, 0.13], light: [0.93, 0.95, 0.98], dark: [0.04, 0.06, 0.12])
///     Text("Closed today").foregroundStyle(inks.pair)
///     Button("Save") { save() }.tint(inks.accent.resolve(in: environment))
///
/// Follows the system setting Increase Contrast by itself: 4.5 to 1 becomes 7 to 1. Words on the accent use the ground colour, so they keep the same measured contrast.
nonisolated struct TwoInks {
    typealias RGB = SIMD3<Double>
    let accent: Ink, pair: Ink, ground: Ink

    init(accent: RGB, pair: RGB, light: RGB, dark: RGB) {
        self.accent = Ink(accent, light, dark); self.pair = Ink(pair, light, dark)
        ground = Ink(looks: [light, dark, RGB(1, 1, 1), RGB(0, 0, 0)])
    }

    nonisolated struct Ink: ShapeStyle {
        /// Light, dark, light with higher contrast, dark with higher contrast.
        let looks: [RGB]
        init(looks: [RGB]) { self.looks = looks }
        init(_ c: RGB, _ light: RGB, _ dark: RGB) {
            looks = [TwoInks.seen(c, on: light, 4.6), TwoInks.seen(c, on: dark, 4.6), TwoInks.seen(c, on: RGB(1, 1, 1), 7.2), TwoInks.seen(c, on: RGB(0, 0, 0), 7.2)]
        }
        func resolve(in all: EnvironmentValues) -> Color {
            let firm = all.firmColours || all.colorSchemeContrast == .increased
            let c = looks[(all.colorScheme == .dark ? 1 : 0) + (firm ? 2 : 0)]
            return Color(red: c.x, green: c.y, blue: c.z)
        }
    }

    /// Moves a colour toward black or white, in small steps, until it stands out enough from its ground.
    static func seen(_ c: RGB, on ground: RGB, _ least: Double) -> RGB {
        let end: RGB = bright(ground) > 0.18 ? RGB(0, 0, 0) : RGB(1, 1, 1)
        var much = 0.0, out = c
        while ratio(out, ground) < least, much < 1 { much += 0.02; out = c + (end - c) * much }
        return out
    }
    static func ratio(_ a: RGB, _ b: RGB) -> Double { let x = bright(a), y = bright(b); return (max(x, y) + 0.05) / (min(x, y) + 0.05) }
    static func bright(_ c: RGB) -> Double {
        func line(_ v: Double) -> Double { v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
        return 0.2126 * line(c.x) + 0.7152 * line(c.y) + 0.0722 * line(c.z)
    }
}

nonisolated struct FirmColoursKey: EnvironmentKey { static let defaultValue = false }
nonisolated extension EnvironmentValues {
    /// The higher contrast look, for an own setting inside the app or a preview. The system setting works without it.
    var firmColours: Bool { get { self[FirmColoursKey.self] } set { self[FirmColoursKey.self] = newValue } }
}

// MARK: In use

/// A bathing place, by day on the left and by night on the right. Drag the line to compare the two.
struct A1Demo: View {
    private let inks = TwoInks(accent: [0.06, 0.25, 0.80], pair: [0.90, 0.27, 0.13], light: [0.92, 0.95, 0.98], dark: [0.035, 0.055, 0.115])
    @State private var firm = Ask.state == "firm"
    @State private var locker = false
    @State private var line = 0.5
    @State private var start: Double?
    @State private var wide = 400.0

    var body: some View {
        ScrollView {
            ZStack(alignment: .topLeading) {
                A1Page(inks: inks, locker: $locker).environment(\.colorScheme, .light)
                A1Page(inks: inks, locker: $locker).environment(\.colorScheme, .dark).mask { half(Color.black) }.allowsHitTesting(false).accessibilityHidden(true)
            }
        }
        .scrollBounceBehavior(.basedOnSize)
        .background {
            // Under the clock and the battery the ground stays whole, or one of them could not be read.
            Rectangle().fill(inks.ground).ignoresSafeArea()
            ZStack { Rectangle().fill(inks.ground).environment(\.colorScheme, .light); half(Rectangle().fill(inks.ground).environment(\.colorScheme, .dark)) }.ignoresSafeArea(edges: [.horizontal, .bottom])
        }
        .overlay(alignment: .leading) { handle.offset(x: wide * line - 30) }
        .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 }
        .environment(\.firmColours, firm)
        .sensoryFeedback(.selection, trigger: line == 0 || line == 1) { $1 }
        .toolbar { Toggle("Higher contrast", systemImage: "circle.lefthalf.filled", isOn: $firm.animation(.smooth)) }
    }

    /// What lies to the right of the line.
    private func half(_ what: some View) -> some View { HStack(spacing: 0) { Color.clear.frame(width: wide * line); what } }

    private var drag: some Gesture {
        DragGesture(minimumDistance: 1, coordinateSpace: .global).onChanged { move in let from = start ?? line; start = from; line = min(1, max(0, from + move.translation.width / wide)) }.onEnded { _ in start = nil }
    }

    private var handle: some View {
        ZStack {
            Rectangle().fill(.white).frame(width: 2).ignoresSafeArea(edges: .bottom).allowsHitTesting(false)
            Image(systemName: "arrow.left.and.right").font(.headline).foregroundStyle(.black).frame(width: 52, height: 52).background(.white, in: .circle).contentShape(.circle).gesture(drag).offset(y: -92)
        }
        .frame(width: 60)
        .accessibilityElement().accessibilityLabel("Day and night").accessibilityValue("\(Int(line * 100)) percent by day")
        .accessibilityAdjustableAction { way in withAnimation { line = min(1, max(0, line + (way == .increment ? 0.25 : -0.25))) } }
    }
}

private struct A1Page: View {
    let inks: TwoInks
    @Binding var locker: Bool
    @Environment(\.self) private var all

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("The lake is open until nine").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.top, 8)
            A1Lake(sun: inks.pair.resolve(in: all), water: inks.accent.resolve(in: all), ground: inks.ground.resolve(in: all)).frame(height: 268).padding(.top, 12)
            VStack(alignment: .leading, spacing: 16) {
                Label("The jetty is closed today", systemImage: "exclamationmark.triangle.fill").font(.headline).foregroundStyle(inks.pair)
                LabeledContent("Water") { Text("17 degrees").foregroundStyle(.primary) }
                LabeledContent("Lifeguard") { Text("from ten to six").foregroundStyle(.primary) }
                Button { locker.toggle() } label: { Text(locker ? "Locker 14 is yours" : "Keep a locker for me").font(.headline).foregroundStyle(inks.ground).frame(maxWidth: .infinity) }
                    .buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.extraLarge).tint(inks.accent.resolve(in: all)).padding(.top, 6)
            }
            .padding(24)
        }
        .foregroundStyle(.primary)
    }
}

/// The sun half in the water, in two colours and nothing else.
private struct A1Lake: View {
    let sun: Color, water: Color, ground: Color
    var body: some View {
        Canvas { space, size in
            let level: Double = size.height * 0.52, x: Double = size.width * 0.66, r = 92.0
            space.fill(Path(ellipseIn: CGRect(x: x - r, y: level - r * 1.05, width: 2 * r, height: 2 * r)), with: .color(sun))
            space.fill(Path(CGRect(x: 0, y: level, width: size.width, height: size.height - level)), with: .color(water))
            for i in 0..<6 {
                let n = Double(i), even = i % 2 == 0, y = level + 12 + n * 18, slip = even ? -6.0 : 12.0
                let long: Double = r * (1.75 - n * 0.24) * (even ? 1 : 0.72)
                space.fill(Path(roundedRect: CGRect(x: x - long / 2 + slip, y: y, width: long, height: 7), cornerRadius: 3.5), with: .color(sun))
            }
            for i in 0..<5 {
                let n = Double(i), y = level + 24 + n * 21, from: Double = size.width * (0.05 + 0.06 * abs(sin(n * 2.3)))
                space.fill(Path(roundedRect: CGRect(x: from, y: y, width: 34 + 40 * abs(cos(n * 1.9)), height: 2.5), cornerRadius: 1.25), with: .color(ground.opacity(0.75)))
            }
        }
        .accessibilityHidden(true)
    }
}
