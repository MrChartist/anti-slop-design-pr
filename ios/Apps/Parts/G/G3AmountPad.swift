import SwiftUI

// MARK: The part. Copy from here.

/// Keys for an amount of money, large enough for a thumb, that never let a wrong amount be typed: one comma, two places, no zeros in front.
///
///     AmountPad(text: $typed)                                  // "12.5", always with a point inside
///     Text(AmountPad.shown(typed, code: "EUR"))                // 12,50 € the way this country writes it
///     PurseGround(left: 72, of: 84.5)                          // what stays, as a level behind it all
///
/// Holding the delete key empties it. Every key is a button with a name; the amount itself should be read by the text beside it.
struct AmountPad: View {
    @Binding var text: String
    var places = 2
    @State private var no = 0
    private static let rows = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], [".", "0", "<"]]

    var body: some View {
        GlassEffectContainer(spacing: 6) {
            Grid(horizontalSpacing: 10, verticalSpacing: 10) { ForEach(AmountPad.rows, id: \.self) { row in GridRow { ForEach(row, id: \.self) { key($0) } } } }
        }
        .sensoryFeedback(.impact(weight: .light, intensity: 0.7), trigger: text).sensoryFeedback(.impact(flexibility: .rigid), trigger: no)
        .dynamicTypeSize(...DynamicTypeSize.accessibility2)
    }

    private func key(_ k: String) -> some View {
        Button { press(k) } label: {
            Group { if k == "<" { Image(systemName: "delete.left") } else { Text(k == "." ? AmountPad.comma : k) } }.font(.title2.weight(.semibold)).frame(maxWidth: .infinity, minHeight: 42)
        }
        .buttonStyle(.glass).buttonBorderShape(.capsule).buttonRepeatBehavior(k == "<" ? .enabled : .disabled).accessibilityLabel(k == "<" ? "Delete" : k == "." ? "Decimal point" : k)
    }

    private func press(_ k: String) {
        let parts = text.split(separator: ".", omittingEmptySubsequences: false)
        switch k {
        case "<": if text.isEmpty { no += 1 } else { text.removeLast(); if text == "0" { text = "" } }
        case ".": if parts.count > 1 { no += 1 } else { text = text.isEmpty ? "0." : text + "." }
        default: if (parts.count > 1 && parts[1].count >= places) || (parts.count < 2 && text.count >= 5) || (text.isEmpty && k == "0") { no += 1 } else { text += k }
        }
    }

    private static var comma: String { Locale.current.decimalSeparator ?? "." }
    static func value(_ text: String) -> Double { Double(text) ?? 0 }
    /// Only as many places as were typed, so the figure grows the way the hand types it.
    static func shown(_ text: String, code: String) -> String {
        let typed = text.split(separator: ".", omittingEmptySubsequences: false), places = typed.count > 1 ? typed[1].count : 0
        return value(text).formatted(.currency(code: code).precision(.fractionLength(places))) + (typed.count > 1 && places == 0 ? comma : "")
    }
}

/// What is left in a purse, as a level that sinks while an amount is typed and slops a little with every key.
struct PurseGround: View {
    let left: Double, of: Double
    var colour = Color.yellow
    @State private var kick = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let level = min(1, max(0, left / max(0.01, of)))
        PurseLevel(level: level, kick: kick).fill(colour).animation(calm ? nil : .spring(duration: 0.55, bounce: 0.2), value: level)
            .onChange(of: left) { if !calm { withAnimation(.linear(duration: 0.9)) { kick += 1 } } }
            .accessibilityHidden(true)
    }
}

nonisolated struct PurseLevel: Shape {
    var level: Double, kick: Double
    var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(level, kick) } set { level = newValue.first; kick = newValue.second } }
    func path(in room: CGRect) -> Path {
        let f: Double = kick - kick.rounded(.down), slop: Double = sin(f * .pi * 4) * (1 - f)
        let y: Double = room.minY + room.height * (1 - level), lean: Double = slop * 16 * min(1, level * 8), w: Double = room.width
        var p = Path(); p.move(to: CGPoint(x: 0, y: y - lean)); p.addCurve(to: CGPoint(x: w, y: y + lean), control1: CGPoint(x: w * 0.35, y: y - lean * 1.6), control2: CGPoint(x: w * 0.65, y: y + lean * 1.6))
        p.addLine(to: CGPoint(x: w, y: room.maxY)); p.addLine(to: CGPoint(x: 0, y: room.maxY)); p.closeSubpath(); return p
    }
}

// MARK: In use

/// Money for a boat trip, out of one's own purse into the common one. The yellow is what stays.
struct G3Demo: View {
    private let purse = 84.5
    @State private var typed = ["much": "97.5", "done": "24", "empty": ""][Ask.state ?? ""] ?? "24.5"
    @State private var done = Ask.state == "done"
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var big = 66.0

    var body: some View {
        let sum = AmountPad.value(typed), left = purse - sum, much = left < 0, dark = scheme == .dark
        VStack(alignment: .leading, spacing: 6) {
            Text(done ? "In the pot for the boat" : "Your share of the boat").font(.title2.bold()).fixedSize(horizontal: false, vertical: true)
            Text(AmountPad.shown(typed, code: "EUR")).font(.system(size: big, weight: .bold)).tracking(-1.5).monospacedDigit().lineLimit(1).minimumScaleFactor(0.5).contentTransition(calm ? .opacity : .numericText(value: sum)).opacity(typed.isEmpty ? 0.45 : 1)
            Group {
                if much { Text("That is \(money(-left)) more than you have") } else { Text(sum == 0 ? "You have \(money(purse))" : "\(money(left)) stays with you") }
            }
            .font(.title3.weight(much ? .semibold : .regular)).monospacedDigit().fixedSize(horizontal: false, vertical: true)
            if much { Button("Put in all \(money(purse))") { typed = "84.5" }.buttonStyle(.glass).controlSize(.large).padding(.top, 6) }
            Spacer(minLength: 12)
            if done { Text("This was a sample. No money has moved.").font(.body.weight(.medium)); Button("Do it again") { done = false; typed = "" }.buttonStyle(.glass).controlSize(.large) } else {
                AmountPad(text: $typed)
                Button { done = true } label: { Text("Put it in").font(.headline).frame(maxWidth: .infinity, minHeight: 36) }.buttonStyle(.glassProminent).controlSize(.large).disabled(sum == 0 || much).padding(.top, 8)
                Text("A sample. No money moves.").font(.footnote).frame(maxWidth: .infinity).padding(.top, 4)
            }
        }
        .animation(calm ? nil : .snappy, value: typed).animation(calm ? nil : .smooth, value: done)
        .padding(.horizontal, 24).padding(.bottom, 8).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background { ZStack { dark ? Color(red: 0.13, green: 0.11, blue: 0.08) : Color(red: 0.93, green: 0.92, blue: 0.90); PurseGround(left: left, of: purse, colour: dark ? Color(red: 0.42, green: 0.31, blue: 0.02) : Color(red: 1, green: 0.80, blue: 0.16)) }.ignoresSafeArea() }
        .tint(dark ? Color(red: 0.55, green: 0.40, blue: 0.02) : Color(red: 0.16, green: 0.13, blue: 0.08))
        .sensoryFeedback(.warning, trigger: much) { $1 }.sensoryFeedback(.success, trigger: done) { $1 }.toolbar(.hidden, for: .tabBar)
    }
    private func money(_ x: Double) -> String { x.formatted(.currency(code: "EUR")) }
}
