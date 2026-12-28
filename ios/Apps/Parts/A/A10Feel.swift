import SwiftUI

// MARK: The part. Copy from here.

/// Four things a hand can be told, and one way to say them. Everywhere in the app the same touch means the same thing.
///
///     .feel(grams) { _, new in .weight(new / 1000) }        // something was put down, light or heavy
///     .feel(Int(angle / 15)) { _, _ in .detent }            // a dial went over a notch
///     .feel(state) { _, new in new == .full ? .done : nil }  // it is finished, or a warning before harm
///
/// Always show or say the same thing as well: many people have touch feedback turned off, and iPad has none.
nonisolated enum Feel {
    case done, warning, detent
    /// 0 is a feather, 1 is a brick.
    case weight(Double)

    var feedback: SensoryFeedback {
        switch self {
        case .done: .success
        case .warning: .warning
        case .detent: .selection
        case .weight(let w): .impact(weight: w < 0.34 ? .light : w < 0.67 ? .medium : .heavy, intensity: 0.4 + 0.6 * min(1, max(0, w)))
        }
    }
}

extension View {
    func feel<T: Equatable>(_ value: T, _ which: @escaping (T, T) -> Feel?) -> some View { sensoryFeedback(trigger: value) { old, new in which(old, new)?.feedback } }
}

// MARK: In use

/// Weighing flour on an old enamel scale. Turn the red mark to the weight you need, then add flour until the hand meets it.
struct A10Demo: View {
    @State private var goal = 450
    @State private var pan: [Int] = ["done": [250, 100, 100], "over": [250, 250, 100]][Ask.state ?? ""] ?? [250]
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.colorScheme) private var scheme
    @ScaledMetric(relativeTo: .headline) private var grown = 1.0

    private var grams: Int { pan.reduce(0, +) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("\(goal) grams of flour").font(.largeTitle.bold()).tracking(-0.6).monospacedDigit().contentTransition(.numericText(value: Double(goal))).fixedSize(horizontal: false, vertical: true)
                Text(advice).font(.title3).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true).padding(.top, 4)
                dial.frame(maxWidth: 420).frame(maxWidth: .infinity).padding(.vertical, 28)
                scoops
            }
            .padding(.horizontal, 24).padding(.bottom, 24)
        }
        .scrollBounceBehavior(.basedOnSize).foregroundStyle(.white)
        .navigationTitle("Kitchen scale").toolbarTitleDisplayMode(.inline)
        .background(scheme == .dark ? Color(red: 0.30, green: 0.04, blue: 0.05) : Color(red: 0.72, green: 0.10, blue: 0.09)).environment(\.colorScheme, .dark)
        .feel(goal) { _, _ in .detent }
        .feel(pan) { old, new in answer(old, new) }
        .animation(.smooth, value: advice)
    }

    private func answer(_ old: [Int], _ new: [Int]) -> Feel {
        let on = new.reduce(0, +)
        if new.count < old.count { return .detent }
        if on == goal { return .done }
        return on > goal ? .warning : .weight(Double(new.last ?? 0) / 250)
    }
    private var advice: String {
        let rest = goal - grams
        return rest == 0 ? "That is exactly right." : rest > 0 ? "\(rest) grams to go." : "\(-rest) grams too much. Take a scoop out."
    }

    private var dial: some View {
        GeometryReader { room in
            let r: Double = room.size.width / 2
            ZStack {
                A10Face()
                // the red mark on the rim, turned by a finger
                A10Mark().fill(Color(red: 0.80, green: 0.10, blue: 0.09)).frame(width: 26, height: 34).offset(y: 17 - r).rotationEffect(.degrees(Double(goal) * 0.36))
                A10Hand().fill(Color(white: 0.10)).frame(width: 16, height: r * 1.02).offset(y: -r * 0.33).rotationEffect(.degrees(Double(grams) * 0.36))
                    .animation(calm ? nil : .spring(duration: 0.8, bounce: 0.5), value: grams)
                Circle().fill(Color(white: 0.10)).frame(width: 30, height: 30)
            }
            .contentShape(.circle)
            .gesture(DragGesture(minimumDistance: 6).onChanged { drag in
                let turn: Double = atan2(drag.location.x - r, r - drag.location.y) * 180 / Double.pi, whole = turn < 0 ? turn + 360 : turn
                let next = min(950, max(50, Int((whole / 18).rounded()) * 50))
                if abs(next - goal) < 500 { goal = next }
            })
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityElement().accessibilityLabel("Scale").accessibilityValue("\(grams) grams on it, \(goal) needed").accessibilityHint("Changes how much you need")
        .accessibilityAdjustableAction { way in goal = min(950, max(50, goal + (way == .increment ? 50 : -50))) }
    }

    private var scoops: some View {
        HStack(alignment: .bottom, spacing: 12) {
            ForEach([250, 100, 50], id: \.self) { g in
                let size = (g == 250 ? 98.0 : g == 100 ? 78 : 62) * min(grown, 1.1)
                Button { pan.append(g) } label: { Text("\(g) g").font(.headline).monospacedDigit().minimumScaleFactor(0.5).lineLimit(1).padding(.horizontal, size * 0.16).foregroundStyle(Color(white: 0.12)).frame(width: size, height: size).background(Color(red: 0.97, green: 0.96, blue: 0.93), in: .circle) }
                    .disabled(grams + g > 950).accessibilityLabel("Add \(g) grams")
            }
            Spacer(minLength: 0)
            Button("Take a scoop out", systemImage: "arrow.uturn.backward") { _ = pan.popLast() }.labelStyle(.iconOnly).font(.title2.weight(.semibold)).frame(width: 56, height: 62).contentShape(.rect).disabled(pan.isEmpty)
        }
        .buttonStyle(A10Press())
    }
}

private struct A10Press: ButtonStyle {
    @Environment(\.isEnabled) private var on
    func makeBody(configuration: Configuration) -> some View { configuration.label.scaleEffect(configuration.isPressed ? 0.95 : 1).opacity(on ? 1 : 0.4).animation(.snappy(duration: 0.2), value: configuration.isPressed) }
}

/// White enamel, with a stroke for every ten grams.
private struct A10Face: View {
    var body: some View {
        Canvas { space, size in
            let r: Double = min(size.width, size.height) / 2, mid = CGPoint(x: size.width / 2, y: size.height / 2), ink = Color(white: 0.10)
            func at(_ grams: Double, _ far: Double) -> CGPoint { let a = grams * 0.36 * Double.pi / 180; return CGPoint(x: mid.x + sin(a) * far, y: mid.y - cos(a) * far) }
            space.fill(Path(ellipseIn: CGRect(x: mid.x - r, y: mid.y - r, width: 2 * r, height: 2 * r)), with: .color(Color(red: 0.97, green: 0.97, blue: 0.95)))
            for i in 0..<100 {
                let long = i % 10 == 0 ? 20.0 : i % 5 == 0 ? 13 : 7
                space.stroke(Path { $0.move(to: at(Double(i) * 10, r - 40)); $0.addLine(to: at(Double(i) * 10, r - 40 - long)) }, with: .color(ink), lineWidth: i % 5 == 0 ? 2.5 : 1.2)
            }
            for i in 0..<10 { space.draw(Text(i == 0 ? "1000" : "\(i * 100)").font(.system(size: r * 0.105, weight: .semibold)).foregroundStyle(ink), at: at(Double(i) * 100, r - 78)) }
        }
        .accessibilityHidden(true)
    }
}

nonisolated private struct A10Mark: Shape {
    func path(in box: CGRect) -> Path { Path { $0.move(to: CGPoint(x: box.midX, y: box.maxY)); $0.addLine(to: CGPoint(x: box.minX, y: box.minY + 6)); $0.addQuadCurve(to: CGPoint(x: box.maxX, y: box.minY + 6), control: CGPoint(x: box.midX, y: box.minY - 4)); $0.closeSubpath() } }
}
/// A tapered hand with a short tail behind the middle.
nonisolated private struct A10Hand: Shape {
    func path(in box: CGRect) -> Path { Path { $0.move(to: CGPoint(x: box.midX - 1, y: box.minY)); $0.addLine(to: CGPoint(x: box.midX + 1, y: box.minY)); $0.addLine(to: CGPoint(x: box.maxX - 2, y: box.maxY)); $0.addLine(to: CGPoint(x: box.minX + 2, y: box.maxY)); $0.closeSubpath() } }
}
