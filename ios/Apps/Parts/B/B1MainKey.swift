import SwiftUI
import Accessibility

// MARK: The part. Copy from here.

/// The one button a screen is about. It stays in its place and says what is going on: a line of light runs round its edge while it works, a tick when it is done, a short shake and a second chance when it failed.
///
///     MainKey("Order", doing: "Asking the bakery", done: "Ordered", failed: "No signal. Try again", phase: phase) { order() }
///         .tint(.brown).disabled(closed)
///
/// VoiceOver hears every change. With reduced motion the running line becomes the system's own spinner, and nothing shakes.
struct MainKey: View {
    nonisolated enum Phase: Equatable { case ready, working, done, failed }
    let title: String, doing: String, done: String, failed: String, phase: Phase, held: Bool, act: () -> Void
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.isEnabled) private var on

    init(_ title: String, doing: String, done: String, failed: String, phase: Phase, held: Bool = false, act: @escaping () -> Void) {
        self.title = title; self.doing = doing; self.done = done; self.failed = failed; self.phase = phase; self.held = held; self.act = act
    }

    var body: some View {
        let still = calm || phase != .failed
        Button(action: act) {
            HStack(spacing: 10) {
                if phase == .done { Image(systemName: "checkmark").transition(.scale(scale: 0.4).combined(with: .opacity)) }
                if phase == .failed { Image(systemName: "arrow.clockwise").transition(.scale(scale: 0.4).combined(with: .opacity)) }
                if phase == .working && calm { ProgressView() }
                Text(words).multilineTextAlignment(.center).contentTransition(.opacity)
            }
            .font(.title3.weight(.semibold)).padding(.horizontal, 24).padding(.vertical, 10).frame(maxWidth: .infinity, minHeight: 62).contentShape(.capsule)
        }
        .buttonStyle(MainKeyStyle(held: held, wrong: phase == .failed))
        .overlay { if phase == .working && !calm { runner.transition(.opacity) } }
        .allowsHitTesting(phase == .ready || phase == .failed)
        .keyframeAnimator(initialValue: 0.0, trigger: phase == .failed) { view, x in view.offset(x: still ? 0 : x) } keyframes: { _ in
            KeyframeTrack(\.self) { CubicKeyframe(-9, duration: 0.07); CubicKeyframe(8, duration: 0.09); CubicKeyframe(-5, duration: 0.09); SpringKeyframe(0, duration: 0.3, spring: .snappy) }
        }
        .animation(calm ? nil : .smooth(duration: 0.35), value: phase)
        .sensoryFeedback(trigger: phase) { _, new in touch(new) }
        .onChange(of: phase) { AccessibilityNotification.Announcement(AttributedString(words)).post() }
    }

    private var words: String { switch phase { case .ready: title; case .working: doing; case .done: done; case .failed: failed } }
    private func touch(_ new: Phase) -> SensoryFeedback? {
        switch new { case .ready: nil; case .working: .impact(weight: .medium); case .done: .success; case .failed: .error }
    }
    private var runner: some View {
        TimelineView(.animation) { moment in
            let head = (moment.date.timeIntervalSinceReferenceDate / 1.5).truncatingRemainder(dividingBy: 1)
            ZStack { stretch(head, head + 0.24); stretch(head - 1, head - 0.76) }
        }
        .allowsHitTesting(false).accessibilityHidden(true)
    }
    private func stretch(_ from: Double, _ to: Double) -> some View {
        Capsule().inset(by: 4).trim(from: min(1, max(0, from)), to: min(1, max(0, to))).stroke(.white, style: StrokeStyle(lineWidth: 3, lineCap: .round)).opacity(to <= 0 ? 0 : 1)
    }
}

private struct MainKeyStyle: ButtonStyle {
    let held: Bool, wrong: Bool
    @Environment(\.isEnabled) private var on
    @Environment(\.accessibilityReduceMotion) private var calm
    func makeBody(configuration: Configuration) -> some View {
        let down = configuration.isPressed || held
        configuration.label.foregroundStyle(.white.opacity(on ? 1 : 0.72))
            .background { Capsule().fill(wrong ? AnyShapeStyle(Color(red: 0.70, green: 0.10, blue: 0.10)) : AnyShapeStyle(.tint)).brightness(down ? -0.10 : 0).opacity(on ? 0.92 : 0) }
            .glassEffect(.regular.interactive(on), in: .capsule)
            .scaleEffect(down && !calm ? 0.965 : 1).animation(calm ? nil : .spring(duration: 0.25, bounce: 0.3), value: down)
    }
}

// MARK: In use

/// Ordering tomorrow's bread before the bakery closes. The menu at the top plays a missing signal or a closed shop.
struct B1Demo: View {
    @State private var phase = B1Demo.asked
    @State private var course = Ask.state == "off" ? "closed" : "open"
    @State private var work: Task<Void, Never>?

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text("Two loaves for tomorrow").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(note).font(.title3).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
            MainKey("Order for 7.80 €", doing: "Asking the bakery", done: "They are baking it", failed: "No signal. Try again", phase: phase, held: Ask.state == "pressed") { order() }
                .tint(Color(red: 0.60, green: 0.30, blue: 0.06)).disabled(course == "closed").padding(.top, 14)
        }
        .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ZStack { Photo("bread.webp").scaledToFill(); LinearGradient(colors: [.clear, .black.opacity(0.88)], startPoint: UnitPoint(x: 0.5, y: 0.35), endPoint: UnitPoint(x: 0.5, y: 0.82)) }.ignoresSafeArea() }
        .environment(\.colorScheme, .dark).preferredColorScheme(.dark).animation(.smooth, value: note)
        .toolbar { Menu("Try", systemImage: "ellipsis") { Picker("What happens", selection: $course) { Text("The order goes through").tag("open"); Text("There is no signal").tag("silent"); Text("The bakery is closed").tag("closed") } } }
        .onChange(of: course) { work?.cancel(); phase = .ready }
    }

    private static var asked: MainKey.Phase { switch Ask.state { case "working": .working; case "done": .done; case "failed": .failed; default: .ready } }
    private var note: String {
        if course == "closed" { return "The bakery is on holiday until Tuesday." }
        return phase == .done ? "Say the name Holm at the counter. Pay when you fetch them." : "A baguette and a small white. Ready from eight, on the shelf by the door."
    }
    private func order() {
        phase = .working
        work = Task { try? await Task.sleep(for: .seconds(2.4)); if !Task.isCancelled { phase = course == "silent" ? .failed : .done } }
    }
}
