import SwiftUI

// MARK: The part. Copy from here.

/// A wheel of figures large enough to read from the other side of a table. Two of them can be joined, so that turning one turns the other.
///
///     ValueWheel("Flour", value: $flour, of: Array(stride(from: 300, through: 1500, by: 50)), unit: "g")
///
/// It writes to `value` only while a hand moves it. So a second wheel can follow by changing its own value, and the two never chase each other.
/// VoiceOver finds one value going up and down. With reduced motion the figures do not tilt.
struct ValueWheel: View {
    let name: String
    @Binding var value: Int
    let values: [Int], unit: String
    @State private var at: Int?
    @State private var byHand = false
    @ScaledMetric(relativeTo: .largeTitle) private var row = 64.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, value: Binding<Int>, of values: [Int], unit: String) { self.name = name; _value = value; self.values = values; self.unit = unit; _at = State(initialValue: value.wrappedValue) }

    var body: some View {
        let high = min(row, 72), flat = calm
        ScrollView(.vertical) {
            LazyVStack(spacing: 0) {
                ForEach(values, id: \.self) { v in
                    Text(v.formatted()).font(.system(size: high * 0.70, weight: .semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.5).frame(maxWidth: .infinity).frame(height: high)
                        .visualEffect { view, place in
                            let whole = place.bounds(of: .scrollView) ?? .zero, tall: Double = whole.height, d: Double = (place.frame(in: .scrollView).midY - tall / 2) / high, far: Double = min(1, abs(d) / 2.4)
                            return view.scaleEffect(flat ? 1 : 1 - 0.36 * far).opacity(1 - 0.88 * far).rotation3DEffect(.degrees(flat ? 0 : -d * 20), axis: (x: 1, y: 0, z: 0), perspective: 0.5)
                        }
                }
            }
            .scrollTargetLayout().padding(.vertical, high * 2)
        }
        .scrollTargetBehavior(RowStop(high: high)).scrollPosition(id: $at, anchor: .center).scrollIndicators(.hidden).frame(height: high * 5)
        .onScrollPhaseChange { _, now in byHand = now == .tracking || now == .interacting || now == .decelerating }
        .onChange(of: at) { if byHand, let at, at != value { value = at } }
        .onChange(of: value) { if !byHand, at != value { withAnimation(calm ? nil : .smooth(duration: 0.3)) { at = value } } }
        .sensoryFeedback(.selection, trigger: at) { _, _ in byHand }
        .accessibilityElement().accessibilityLabel(name).accessibilityValue("\(value) \(unit)").accessibilityAdjustableAction { way in
            guard let i = values.firstIndex(of: value) else { return }; let next = i + (way == .increment ? 1 : -1); if values.indices.contains(next) { value = values[next] }
        }
    }
}

/// Lets the wheel come to rest only with a figure in the middle.
private nonisolated struct RowStop: ScrollTargetBehavior {
    let high: CGFloat
    func updateTarget(_ target: inout ScrollTarget, context: TargetContext) { target.rect.origin.y = (target.rect.origin.y / high).rounded() * high }
}

// MARK: In use

/// Bread for tomorrow. Flour and water hang together; the glass between them shows it.
struct H5Demo: View {
    @State private var flour = 500
    @State private var water = Ask.state == "apart" ? 380 : 340
    @State private var loaves = 2
    @State private var part = Ask.state == "apart" ? 0.76 : 0.68
    @State private var joined = Ask.state != "apart"
    @State private var one = Ask.state == "one"
    @Namespace private var glass
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var row = 64.0
    private let flours = Array(stride(from: 300, through: 1500, by: 50)), waters = Array(stride(from: 150, through: 1300, by: 10))

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(one ? "How many loaves?" : "Dough for tomorrow").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(second).font(.title3).monospacedDigit().fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 12)
            if one { ValueWheel("Loaves", value: $loaves, of: Array(1...12), unit: "loaves").background { band }.frame(maxWidth: .infinity) } else {
                HStack(spacing: 0) { Text("Flour, g").frame(maxWidth: .infinity); Text("Water, g").frame(maxWidth: .infinity) }.font(.headline).accessibilityHidden(true)
                HStack(spacing: 14) {
                    ValueWheel("Flour", value: Binding { flour } set: { flour = $0; if joined { water = near(Double($0) * part, 10, waters) } }, of: flours, unit: "grams")
                    ValueWheel("Water", value: Binding { water } set: { water = $0; if joined { flour = near(Double($0) / part, 50, flours) } }, of: waters, unit: "grams")
                }
                .background { band }
                Button(joined ? "Turn them apart" : "Join them again", systemImage: joined ? "scissors" : "link") { withAnimation(calm ? nil : .smooth(duration: 0.45)) { if !joined { part = Double(water) / Double(flour) }; joined.toggle() } }.buttonStyle(.glass).controlSize(.large).padding(.top, 8)
            }
            Spacer(minLength: 0)
        }
        .foregroundStyle(.white).tint(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background { ZStack { Color.black.overlay { Photo("bread.webp").scaledToFill() }.clipped(); Color.black.opacity(0.64) }.ignoresSafeArea() }.environment(\.colorScheme, .dark).preferredColorScheme(.dark).sensoryFeedback(.impact(weight: .medium), trigger: joined).toolbar(.hidden, for: .tabBar)
        .toolbar { Menu("What to choose", systemImage: "scalemass") { Picker("What to choose", selection: $one) { Text("Flour and water").tag(false); Text("Loaves").tag(true) } } }
    }

    private var second: String {
        if one { return "\(loaves * 500) g of flour and \(loaves * 340) g of water. It fits in \(loaves > 3 ? "two bowls" : "one bowl")." }
        let now = joined ? part : Double(water) / Double(flour), wet = Int((now * 100).rounded())
        return joined ? "\(wet) parts of water to 100 of flour. Turn one, the other follows." : "Now each turns alone. It would be \(wet) parts of water."
    }

    /// One piece of glass under both figures while they are joined, two when not.
    private var band: some View {
        let high = min(row, 72)
        return GlassEffectContainer(spacing: 18) {
            HStack(spacing: joined || one ? 0 : 14) {
                Color.clear.frame(height: high).glassEffect(.regular, in: .rect(cornerRadius: 22)).glassEffectID("left", in: glass)
                if !joined && !one { Color.clear.frame(height: high).glassEffect(.regular, in: .rect(cornerRadius: 22)).glassEffectID("right", in: glass) }
            }
        }
        .accessibilityHidden(true)
    }
    private func near(_ x: Double, _ step: Int, _ all: [Int]) -> Int { min(all.last ?? 0, max(all.first ?? 0, Int((x / Double(step)).rounded()) * step)) }
}
