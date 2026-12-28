import SwiftUI

// MARK: The part. Copy from here.

/// A ground of colour that moves slowly, like something dissolving in water, and goes from one set of colours to another as `depth` goes from 0 to 1. Give the change a meaning: a timer, a temperature, a time of day.
///
///     DriftGround(from: [.yellow, .orange, .mint], to: [.brown, .red, .black], depth: done)
///
/// Three colours for each end are enough. Hidden from VoiceOver. With reduced motion the colours stand still and only `depth` changes them. `words(depth)` says whether black or white can be read on it.
struct DriftGround: View {
    let from: [Color], to: [Color]
    var depth = 0.0
    var pace = 1.0
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let colours = Self.colours(from, to, depth)
        TimelineView(.animation(minimumInterval: 1 / 24, paused: calm)) { moment in
            MeshGradient(width: 3, height: 3, points: Self.net(calm ? 4 : moment.date.timeIntervalSinceReferenceDate * pace), colors: colours)
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }

    static func colours(_ from: [Color], _ to: [Color], _ depth: Double) -> [Color] { [0, 1, 2, 1, 0, 1, 2, 1, 0].map { i in from[i].mix(with: to[i], by: min(1, max(0, depth))) } }

    /// Black or white, whichever stands out more from the middle of these colours.
    static func words(_ from: [Color], _ to: [Color], _ depth: Double, in all: EnvironmentValues) -> Color {
        let light = colours(from, to, depth).map { c -> Double in let r = c.resolve(in: all); return 0.2126 * Double(r.linearRed) + 0.7152 * Double(r.linearGreen) + 0.0722 * Double(r.linearBlue) }
        return light.reduce(0, +) / 9 > 0.18 ? .black : .white
    }

    /// The corners hold, the edges slide along themselves, the middle wanders.
    nonisolated static func net(_ t: Double) -> [SIMD2<Float>] {
        func swing(_ speed: Double, _ start: Double, _ much: Double) -> Float { Float(0.5 + sin(t * speed + start) * much) }
        let top = swing(0.23, 0, 0.24), left = swing(0.19, 1, 0.22), right = swing(0.17, 3, 0.24), bottom = swing(0.21, 5, 0.24), x = swing(0.29, 2, 0.24), y = swing(0.25, 4, 0.22)
        return [SIMD2<Float>(0, 0), SIMD2<Float>(top, 0), SIMD2<Float>(1, 0), SIMD2<Float>(0, left), SIMD2<Float>(x, y), SIMD2<Float>(1, right), SIMD2<Float>(0, 1), SIMD2<Float>(bottom, 1), SIMD2<Float>(1, 1)]
    }
}

// MARK: In use

/// A tea timer where the screen is the tea. It darkens as long as the leaves are in.
struct A8Demo: View {
    @State private var tea = A8Tea.all[Ask.state == "red" ? 2 : 0]
    @State private var since: Date? = ["half": 84.0, "red": 200.0, "done": 400.0][Ask.state ?? ""].map { Date.now - $0 }
    @State private var stopped: Double?
    @ScaledMetric(relativeTo: .largeTitle) private var big = 84.0
    @Environment(\.self) private var all

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let spent = stopped ?? since.map { max(0, moment.date.timeIntervalSince($0)) } ?? 0
            page(spent)
        }
        .toolbar { Menu("Tea", systemImage: "leaf") { Picker("Tea", selection: $tea) { ForEach(A8Tea.all) { Text($0.name).tag($0) } } } }
        .onChange(of: tea) { withAnimation(.smooth(duration: 0.8)) { since = nil; stopped = nil } }
    }

    private func page(_ spent: Double) -> some View {
        let left = max(0, Int((tea.seconds - spent).rounded(.up))), depth = min(1, spent / tea.seconds).squareRoot(), ink = DriftGround.words(tea.pale, tea.deep, depth, in: all)
        return VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text(tea.name).font(.title2.weight(.semibold))
            Text(left == 0 ? "Ready" : "\(left / 60):\(String(format: "%02d", left % 60))").font(.system(size: big, weight: .semibold)).tracking(-3).monospacedDigit().lineLimit(1).minimumScaleFactor(0.5).contentTransition(.numericText(countsDown: true)).animation(.smooth, value: left)
            Text(note(spent, left)).font(.title3).fixedSize(horizontal: false, vertical: true)
            Button { withAnimation(.smooth(duration: 1)) { if since == nil { since = .now } else if stopped == nil { stopped = spent } else { since = nil; stopped = nil } } } label: { Text(since == nil ? "The leaves are in" : stopped == nil ? "Take the leaves out" : "Another cup").font(.headline).frame(maxWidth: .infinity) }
                .buttonStyle(.glass).controlSize(.extraLarge).padding(.top, 18)
        }
        .foregroundStyle(ink).padding(.horizontal, 24).padding(.bottom, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { DriftGround(from: tea.pale, to: tea.deep, depth: depth).animation(.linear(duration: 1), value: depth) }
        .environment(\.colorScheme, ink == .black ? .light : .dark).preferredColorScheme(ink == .black ? .light : .dark)
        .sensoryFeedback(.success, trigger: left == 0) { $1 }
    }
    private func note(_ spent: Double, _ left: Int) -> String {
        if since == nil { return tea.hint }
        if stopped != nil { return "Drink it while it is hot." }
        return left == 0 ? "Any longer and it turns bitter." : "The colour is the tea in your cup. Stop when you like it."
    }
}

nonisolated private struct A8Tea: Identifiable, Hashable {
    let name: String, seconds: Double, hint: String, pale: [Color], deep: [Color]
    var id: String { name }
    static let all = [
        A8Tea(name: "Black tea", seconds: 210, hint: "Boiling water, one spoon for each cup.", pale: [Color(red: 0.97, green: 0.89, blue: 0.68), Color(red: 0.94, green: 0.79, blue: 0.48), Color(red: 0.99, green: 0.95, blue: 0.84)], deep: [Color(red: 0.55, green: 0.19, blue: 0.04), Color(red: 0.36, green: 0.10, blue: 0.03), Color(red: 0.72, green: 0.31, blue: 0.05)]),
        A8Tea(name: "Green tea", seconds: 120, hint: "Let the water stand for five minutes first.", pale: [Color(red: 0.93, green: 0.96, blue: 0.82), Color(red: 0.86, green: 0.92, blue: 0.68), Color(red: 0.97, green: 0.98, blue: 0.91)], deep: [Color(red: 0.66, green: 0.71, blue: 0.24), Color(red: 0.52, green: 0.60, blue: 0.17), Color(red: 0.80, green: 0.80, blue: 0.36)]),
        A8Tea(name: "Hibiscus", seconds: 420, hint: "Boiling water. It can take its time.", pale: [Color(red: 0.99, green: 0.86, blue: 0.86), Color(red: 0.97, green: 0.73, blue: 0.74), Color(red: 1.00, green: 0.94, blue: 0.91)], deep: [Color(red: 0.62, green: 0.02, blue: 0.13), Color(red: 0.40, green: 0.01, blue: 0.12), Color(red: 0.78, green: 0.08, blue: 0.14)]),
    ]
}
