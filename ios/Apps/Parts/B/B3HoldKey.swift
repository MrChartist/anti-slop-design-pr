import SwiftUI

// MARK: The part. Copy from here.

/// A button that only acts when it is held. It fills while the finger rests on it and runs back when the finger leaves early.
///
///     HoldKey("Hold to open", done: "Open", symbol: "lock.open") { open() }
///
/// With VoiceOver or a keyboard one ordinary press is enough, because holding is a guard against slipping, not against people.
struct HoldKey: View {
    let title: String, done: String, symbol: String
    var seconds = 1.1
    let act: () -> Void
    @State private var full: Double
    @State private var finished: Bool
    @State private var early = 0
    @State private var work: Task<Void, Never>?
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.isEnabled) private var on

    init(_ title: String, done: String, symbol: String, seconds: Double = 1.1, full: Double = 0, finished: Bool = false, act: @escaping () -> Void) {
        self.title = title; self.done = done; self.symbol = symbol; self.seconds = seconds; self.act = act; _full = State(initialValue: full); _finished = State(initialValue: finished)
    }

    var body: some View {
        Label(finished ? done : title, systemImage: symbol)
            .font(.title3.weight(.semibold)).contentTransition(.symbolEffect(.replace)).frame(maxWidth: .infinity, minHeight: 62).padding(.horizontal, 20)
            .background(alignment: .leading) { GeometryReader { room in Rectangle().fill(.tint).frame(width: room.size.width * (finished ? 1 : full)) }.opacity(finished ? 0.95 : 0.75) }
            .clipShape(.capsule).glassEffect(.regular.interactive(), in: .capsule).opacity(on ? 1 : 0.45)
            .contentShape(.capsule)
            .gesture(DragGesture(minimumDistance: 0).onChanged { _ in begin() }.onEnded { _ in leave() }, isEnabled: on && !finished)
            .sensoryFeedback(.impact(weight: .light, intensity: 0.5), trigger: Int(full * 8)) { $1 > $0 }.sensoryFeedback(.success, trigger: finished) { $1 }.sensoryFeedback(.impact(flexibility: .soft), trigger: early)
            .accessibilityElement().accessibilityLabel(finished ? done : title).accessibilityAddTraits(.isButton).accessibilityAction { finish() }
    }

    private func begin() {
        guard work == nil else { return }
        work = Task { let start = Date.now; while !Task.isCancelled { full = min(1, Date.now.timeIntervalSince(start) / seconds); if full >= 1 { finish(); return }; try? await Task.sleep(for: .milliseconds(16)) } }
    }
    private func leave() { work?.cancel(); work = nil; guard !finished, full > 0 else { return }; early += 1; withAnimation(calm ? nil : .spring(duration: 0.45, bounce: 0.1)) { full = 0 } }
    private func finish() { work?.cancel(); work = nil; withAnimation(calm ? nil : .smooth) { finished = true }; act() }
}

// MARK: In use

/// A hut in the hills: the key box opens once, so it should not open in a pocket.
struct B3Demo: View {
    @State private var open = Ask.state == "done"
    @State private var again = 0
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Spacer()
            Text(open ? "The key is on the second hook" : "The key box opens once").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
            Text(open ? "Hang it back before ten tomorrow, please." : "Hold only when you stand in front of it. It locks again after one minute.").font(.title3).fixedSize(horizontal: false, vertical: true)
            HoldKey("Hold to open", done: "It is open", symbol: open ? "lock.open.fill" : "lock.fill", full: Ask.state == "half" ? 0.55 : 0, finished: open) { open = true }.id(again).tint(Color(red: 0.72, green: 0.36, blue: 0.10)).padding(.top, 14)
        }
        .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity)
        .background { ZStack { Photo("wood.webp").scaledToFill(); LinearGradient(colors: [.clear, .black.opacity(0.78)], startPoint: UnitPoint(x: 0.5, y: 0.3), endPoint: .bottom) }.ignoresSafeArea() }
        .environment(\.colorScheme, .dark).preferredColorScheme(.dark)
        .toolbar { if open { Button("Lock again", systemImage: "arrow.counterclockwise") { withAnimation { open = false; again += 1 } } } }
    }
}
