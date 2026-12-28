import SwiftUI

// MARK: The part. Copy from here.

/// How good was it? Pull the soup down: an empty bowl is the best answer a cook can get. Zero to five, in halves.
///
///     BowlRating(value: $value, says: ["Did not touch it", …])      // nil until somebody answers; eleven sentences
///     BowlMark(value: 4.5).frame(width: 40, height: 22)             // the same answer, small, for a list
///
/// VoiceOver finds one value, says it as "4 and a half of 5" with its sentence, and moves it by halves. With reduced motion the soup does not sway.
struct BowlRating: View {
    @Binding var value: Double?
    let says: [String]
    @State private var from: Double?
    @State private var kick = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        GeometryReader { room in
            BowlArt(value: value ?? 0, kick: kick, fine: true).contentShape(.rect)
                .highPriorityGesture(DragGesture(minimumDistance: 4).onChanged { pull($0.translation.height / (room.size.height * 0.62)) }.onEnded { _ in from = nil })
        }
        .aspectRatio(1.62, contentMode: .fit).animation(calm ? nil : .smooth(duration: 0.3), value: value)
        .onChange(of: value) { if !calm { withAnimation(.linear(duration: 0.8)) { kick += 1 } } }
        .sensoryFeedback(.impact(weight: .light, intensity: 0.7), trigger: value).sensoryFeedback(.success, trigger: (value ?? 0) >= 5) { $1 }
        .accessibilityElement().accessibilityLabel("How it was").accessibilityValue(heard).accessibilityAdjustableAction { way in let by: Double = way == .increment ? 0.5 : -0.5; set((value ?? 0) + by) }
    }

    private var heard: String { if let value { "\(BowlRating.spoken(value)) of 5. \(says[min(says.count - 1, Int(value * 2))])" } else { "Not answered" } }
    private func pull(_ far: Double) { if from == nil { from = value ?? 0 }; set((from ?? 0) + far * 5) }
    private func set(_ wish: Double) {
        let next = min(5, max(0, (wish * 2).rounded() / 2)); guard next != value else { return }
        value = next
    }
    static func spoken(_ v: Double) -> String { v == 0.5 ? "a half" : v == v.rounded() ? "\(Int(v))" : "\(Int(v)) and a half" }
}

/// The answer by itself, small enough for a row.
struct BowlMark: View {
    let value: Double
    var body: some View { BowlArt(value: value, kick: 0, fine: false).accessibilityElement().accessibilityLabel("\(BowlRating.spoken(value)) of 5") }
}

/// A bowl cut open, so one sees how much is in it.
struct BowlArt: View, Animatable {
    nonisolated var value: Double
    nonisolated var kick: Double
    let fine: Bool
    var soup = Color(red: 0.91, green: 0.45, blue: 0.10)
    @Environment(\.colorScheme) private var scheme
    nonisolated var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(value, kick) } set { value = newValue.first; kick = newValue.second } }

    var body: some View {
        Canvas { space, size in
            let w: Double = size.width, h: Double = size.height, thick: Double = max(1.5, w * 0.028), rim: Double = h * 0.06, floor: Double = h * 0.88
            let china = scheme == .dark ? Color(white: 0.84) : Color.white
            var hollow = Path(); hollow.move(to: CGPoint(x: thick * 1.6, y: rim)); hollow.addCurve(to: CGPoint(x: w / 2, y: floor - thick * 1.4), control1: CGPoint(x: w * 0.06, y: h * 0.58), control2: CGPoint(x: w * 0.24, y: floor - thick * 1.4)); hollow.addCurve(to: CGPoint(x: w - thick * 1.6, y: rim), control1: CGPoint(x: w * 0.76, y: floor - thick * 1.4), control2: CGPoint(x: w * 0.94, y: h * 0.58)); hollow.closeSubpath()
            var wall = Path(); wall.move(to: CGPoint(x: 0, y: rim * 0.4)); wall.addCurve(to: CGPoint(x: w * 0.36, y: floor), control1: CGPoint(x: w * 0.01, y: h * 0.62), control2: CGPoint(x: w * 0.16, y: floor * 0.98)); wall.addLine(to: CGPoint(x: w * 0.34, y: h * 0.99)); wall.addLine(to: CGPoint(x: w * 0.66, y: h * 0.99)); wall.addLine(to: CGPoint(x: w * 0.64, y: floor)); wall.addCurve(to: CGPoint(x: w, y: rim * 0.4), control1: CGPoint(x: w * 0.84, y: floor * 0.98), control2: CGPoint(x: w * 0.99, y: h * 0.62)); wall.closeSubpath()
            space.fill(wall, with: .color(china)); if !fine { space.stroke(wall, with: .color(.primary.opacity(0.35)), lineWidth: 1) }
            space.fill(hollow, with: .color(scheme == .dark ? Color(white: 0.62) : Color(red: 0.88, green: 0.89, blue: 0.88)))
            var inside = space; inside.clip(to: hollow)
            let full: Double = h * 0.17, left: Double = max(0, 1 - value / 4.5), y: Double = floor - (floor - full) * left, f: Double = kick - kick.rounded(.down), sway: Double = sin(f * .pi * 4) * (1 - f) * h * 0.035
            // what the soup left on the china, until bread has wiped it
            if fine && value > 0 { inside.fill(Path(CGRect(x: 0, y: full, width: w, height: h)), with: .color(soup.opacity(0.20 * min(1, (5 - value) * 2)))) }
            if left > 0.001 {
                var top = Path(); top.move(to: CGPoint(x: 0, y: y - sway)); top.addCurve(to: CGPoint(x: w, y: y + sway), control1: CGPoint(x: w * 0.35, y: y - sway * 1.8), control2: CGPoint(x: w * 0.65, y: y + sway * 1.8)); let edge = top
                top.addLine(to: CGPoint(x: w, y: h)); top.addLine(to: CGPoint(x: 0, y: h)); top.closeSubpath(); inside.fill(top, with: .color(soup)); if fine { inside.stroke(edge, with: .color(Color(red: 1, green: 0.72, blue: 0.36)), lineWidth: 5) }
            }
        }
    }
}

// MARK: In use

/// The board of a small kitchen that cooks one soup a day.
struct H7Demo: View {
    static let says = ["Did not touch it", "One spoonful, to be polite", "A few spoonfuls", "Left most of it", "Left more than half", "Ate half", "Ate more than half", "Left a little", "Left one spoonful", "Finished it", "Wiped the bowl with bread"]
    @State private var value: Double? = Ask.state == "rest" ? nil : Ask.state == "best" ? 5 : 3.5
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm
    private let before = [("Leek and potato", 4.5), ("Beetroot", 3.0), ("Fish, with dill", 4.0)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(value.map { H7Demo.says[Int($0 * 2)] } ?? "Pull the soup down").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                    Text(value.map { "\($0.formatted()) of 5 for the red lentils" } ?? "as far as you ate the red lentils today").font(.title3).monospacedDigit().contentTransition(calm ? .opacity : .numericText()).fixedSize(horizontal: false, vertical: true)
                }
                .animation(calm ? nil : .snappy(duration: 0.2), value: value)
                BowlRating(value: $value, says: H7Demo.says).padding(.vertical, 8)
                VStack(alignment: .leading, spacing: 0) {
                    Text("You and the other soups").font(.headline).padding(.bottom, 6)
                    ForEach(before, id: \.0) { soup in HStack { Text(soup.0); Spacer(); Text(soup.1.formatted()).monospacedDigit().foregroundStyle(.secondary); BowlMark(value: soup.1).frame(width: 42, height: 25) }.font(.title3).frame(minHeight: 48); if soup.0 != before.last?.0 { Divider() } }
                }
            }
            .padding(24)
        }
        .background(scheme == .dark ? Color(red: 0.05, green: 0.17, blue: 0.14) : Color(red: 0.62, green: 0.84, blue: 0.74))
        .toolbar { if value != nil { Button("Take my answer back", systemImage: "arrow.uturn.backward") { value = nil } } }
    }
}
