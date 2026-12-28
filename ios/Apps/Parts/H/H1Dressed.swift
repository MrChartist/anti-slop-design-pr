import SwiftUI

// MARK: The part. Copy from here.

/// A switch whose thumb says what it is now. It stretches towards where it will go while a finger is on it.
///
///     Toggle("Lamp", isOn: $lamp).toggleStyle(LatchToggleStyle(on: "sun.max.fill", off: "moon.fill"))
///     PictureSegments(choice: $sky, of: [.init(.day, "Day", "sun.max"), .init(.dusk, "Dusk", "sunset")])
///     CountStepper("Bubbles", value: $bubbles, in: 0...9)
///
/// All three are the system's controls to VoiceOver: a switch, a set of buttons with one selected, and a value that goes up and down.
struct LatchToggleStyle: ToggleStyle {
    var on = "checkmark", off = "minus"
    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: { configuration.label.frame(maxWidth: .infinity, alignment: .leading) }
            .buttonStyle(LatchPress(on: configuration.isOn, symbol: configuration.isOn ? on : off)).sensoryFeedback(.impact(weight: .light), trigger: configuration.isOn)
            .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label } }
    }
}

private struct LatchPress: ButtonStyle {
    let on: Bool, symbol: String
    @ScaledMetric(relativeTo: .body) private var tall = 38.0
    @Environment(\.isEnabled) private var able
    @Environment(\.accessibilityReduceMotion) private var calm
    func makeBody(configuration: Configuration) -> some View {
        let high = min(tall, 54), thumb = high - 8
        HStack(spacing: 12) {
            configuration.label
            Image(systemName: symbol).font(.system(size: high * 0.40, weight: .bold)).foregroundStyle(.black.opacity(0.75)).contentTransition(.symbolEffect(.replace)).frame(width: configuration.isPressed ? thumb * 1.3 : thumb, height: thumb).background(.white, in: .capsule).padding(4)
                .frame(width: high * 1.78, height: high, alignment: on ? .trailing : .leading).background(on ? AnyShapeStyle(.tint) : AnyShapeStyle(Color.primary.opacity(0.24)), in: .capsule)
        }
        .frame(minHeight: 50).contentShape(.rect).opacity(able ? 1 : 0.45).animation(calm ? nil : .spring(duration: 0.32, bounce: 0.28), value: on).animation(calm ? nil : .snappy(duration: 0.18), value: configuration.isPressed)
    }
}

/// Two to four choices with a picture each. The glass runs under the finger, so one can slide along and look before letting go.
struct PictureSegments<Value: Hashable>: View {
    nonisolated struct Choice: Identifiable { let id: Value, name: String, symbol: String; init(_ id: Value, _ name: String, _ symbol: String) { self.id = id; self.name = name; self.symbol = symbol } }
    @Binding var choice: Value
    let of: [Choice]
    @State private var wide = 1.0
    @Environment(\.accessibilityReduceMotion) private var calm
    init(choice: Binding<Value>, of: [Choice]) { _choice = choice; self.of = of }

    var body: some View {
        let n = Double(max(1, of.count)), one = wide / n, at = Double(of.firstIndex { $0.id == choice } ?? 0)
        HStack(spacing: 0) {
            ForEach(of) { c in
                Button { choice = c.id } label: { VStack(spacing: 3) { Image(systemName: c.symbol).font(.title3).symbolVariant(choice == c.id ? .fill : .none); Text(c.name).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7) }.frame(maxWidth: .infinity, minHeight: 58).contentShape(.rect) }
                    .buttonStyle(.plain).accessibilityAddTraits(choice == c.id ? .isSelected : [])
            }
        }
        .background(alignment: .leading) { Color.clear.frame(width: max(1, one - 8)).frame(maxHeight: .infinity).glassEffect(.regular.interactive(), in: .capsule).padding(4).offset(x: at * one) }
        .background(.quaternary, in: .capsule)
        .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 }
        .simultaneousGesture(DragGesture(minimumDistance: 8).onChanged { finger in let i = Int(finger.location.x / one); if of.indices.contains(i), of[i].id != choice { choice = of[i].id } })
        .animation(calm ? nil : .spring(duration: 0.36, bounce: 0.22), value: choice).sensoryFeedback(.selection, trigger: choice).dynamicTypeSize(...DynamicTypeSize.accessibility2)
    }
}

/// A number between its two keys. Keep a finger down and it runs.
struct CountStepper: View {
    let name: String
    @Binding var value: Int
    let limits: ClosedRange<Int>
    @Environment(\.accessibilityReduceMotion) private var calm
    init(_ name: String, value: Binding<Int>, in limits: ClosedRange<Int>) { self.name = name; _value = value; self.limits = limits }

    var body: some View {
        HStack(spacing: 6) {
            Text(name).frame(maxWidth: .infinity, alignment: .leading)
            key("Fewer", "minus", -1)
            Text(value.formatted()).font(.title2.weight(.semibold)).monospacedDigit().contentTransition(calm ? .opacity : .numericText(value: Double(value))).frame(minWidth: 38)
            key("More", "plus", 1)
        }
        .frame(minHeight: 50).animation(calm ? nil : .snappy, value: value).sensoryFeedback(.increase, trigger: value) { $1 > $0 }.sensoryFeedback(.decrease, trigger: value) { $1 < $0 }
        .accessibilityElement().accessibilityLabel(name).accessibilityValue(value.formatted()).accessibilityAdjustableAction { way in step(way == .increment ? 1 : -1) }
    }
    private func key(_ name: String, _ symbol: String, _ by: Int) -> some View {
        Button(name, systemImage: symbol) { step(by) }.labelStyle(.iconOnly).font(.title3.weight(.bold)).frame(width: 46, height: 46).background(.quaternary, in: .circle).contentShape(.circle).buttonStyle(.plain).buttonRepeatBehavior(.enabled).disabled(!limits.contains(value + by)).opacity(limits.contains(value + by) ? 1 : 0.35)
    }
    private func step(_ by: Int) { if limits.contains(value + by) { value += by } }
}

// MARK: In use

/// The night round in an aquarium. Every control changes the tank above it.
struct H1Demo: View {
    nonisolated enum Sky: String, CaseIterable { case day, dusk, moon
        var symbol: String { switch self { case .day: "sun.max"; case .dusk: "sun.horizon"; case .moon: "moon" } }
        var tone: Color { switch self { case .day: .white; case .dusk: Color(red: 1, green: 0.66, blue: 0.48); case .moon: Color(red: 0.42, green: 0.62, blue: 1) } }
    }
    @State private var lamp = Ask.state != "off"
    @State private var sky = Ask.state == "dusk" ? Sky.dusk : .moon
    @State private var bubbles = 4
    @State private var dressed = Ask.state != "system"
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                tank
                VStack(alignment: .leading, spacing: 14) {
                    Text("Tank four, for the night").font(.title.bold()).fixedSize(horizontal: false, vertical: true)
                    if dressed {
                        Toggle("Lamp", isOn: $lamp).toggleStyle(LatchToggleStyle(on: "lightbulb.fill", off: "lightbulb.slash"))
                        PictureSegments(choice: $sky, of: Sky.allCases.map { .init($0, $0.rawValue.capitalized, $0.symbol) }).disabled(!lamp).opacity(lamp ? 1 : 0.45)
                        CountStepper("Bubbles", value: $bubbles, in: 0...9)
                    } else {
                        Toggle("Lamp", isOn: $lamp)
                        Picker("Light", selection: $sky) { ForEach(Sky.allCases, id: \.self) { Text($0.rawValue.capitalized).tag($0) } }.pickerStyle(.segmented).controlSize(.large).disabled(!lamp)
                        Stepper(value: $bubbles, in: 0...9) { LabeledContent("Bubbles", value: bubbles.formatted()) }
                    }
                }
                .font(.title3).padding(.horizontal, 24).padding(.bottom, 24)
            }
        }
        .foregroundStyle(.white).background(Color(red: 0.02, green: 0.05, blue: 0.11)).environment(\.colorScheme, .dark).preferredColorScheme(.dark).tint(Color(red: 0.20, green: 0.52, blue: 0.88)).ignoresSafeArea(edges: .top)
        .toolbar { Menu("Look", systemImage: "paintbrush") { Picker("Look", selection: $dressed.animation()) { Text("As the system draws it").tag(false); Text("Dressed").tag(true) } } }
    }

    private var tank: some View {
        Color.clear.containerRelativeFrame(.vertical) { tall, _ in tall * 0.50 }.overlay { Photo("jelly.webp").scaledToFill().colorMultiply(lamp ? sky.tone : Color(white: 0.55)).brightness(lamp ? 0 : -0.24).animation(calm ? nil : .easeInOut(duration: 0.7), value: sky).animation(calm ? nil : .easeInOut(duration: 0.7), value: lamp) }
            .overlay { TimelineView(.animation(minimumInterval: 1 / 30, paused: calm || bubbles == 0)) { moment in Canvas { space, size in H1Demo.rise(space, size, bubbles, moment.date.timeIntervalSinceReferenceDate) } } }.clipped().accessibilityElement().accessibilityLabel("A spotted jellyfish. \(lamp ? "The light is on" : "The light is off")")
    }
    private nonisolated static func rise(_ space: GraphicsContext, _ size: CGSize, _ many: Int, _ time: Double) {
        for i in 0..<(many * 7) {
            let a = Double(i), speed: Double = 0.10 + 0.05 * sin(a * 2.3), t: Double = (time * speed + a * 0.377).truncatingRemainder(dividingBy: 1), r: Double = 2.2 + 3 * abs(sin(a * 1.7)), x: Double = size.width * 0.86 + sin(a * 5.1) * 22 + sin(time * 2 + a) * 5 * t, y: Double = size.height * (1.04 - 1.08 * t)
            space.stroke(Path(ellipseIn: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)), with: .color(.white.opacity(0.65)), lineWidth: 1.2)
        }
    }
}
