import SwiftUI

// MARK: The part. Copy from here.

/// A second chance that shows how long it lasts. The whole thing is one button. The time drains as a bar behind the words or as a ring round the arrow, and shaking the phone does the same.
///
///     UndoKey("Lentil soup is out", undo: "Put it back", kind: .bar) { putBack() } over: { taken = nil }
///         .id(taken.id)
///
/// While VoiceOver is on, the time does not run out. With reduced motion it does not drain, it only leaves. Shaking follows the system setting Shake to Undo.
struct UndoKey: View {
    nonisolated enum Kind: String, CaseIterable, Identifiable { case bar, ring, shake; var id: String { rawValue } }
    let words: String, back: String, kind: Kind, seconds: Double, act: () -> Void, over: () -> Void
    @State private var since: Date
    @ScaledMetric(relativeTo: .headline) private var ring = 36.0
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.accessibilityVoiceOverEnabled) private var spoken

    init(_ words: String, undo: String, kind: Kind = .bar, seconds: Double = 6, spent: Double = 0, act: @escaping () -> Void, over: @escaping () -> Void) {
        self.words = words; back = undo; self.kind = kind; self.seconds = seconds; self.act = act; self.over = over; _since = State(initialValue: Date.now - spent)
    }

    var body: some View {
        TimelineView(.animation(paused: calm || spoken)) { moment in
            let left = calm || spoken ? 1 : max(0, 1 - moment.date.timeIntervalSince(since) / seconds)
            Button(action: act) {
                HStack(spacing: 14) {
                    Text(words).font(.subheadline).multilineTextAlignment(.leading)
                    Spacer(minLength: 0)
                    Text(back).font(.headline).multilineTextAlignment(.trailing)
                    mark(left)
                }
                .padding(.leading, 22).padding(.trailing, 13).padding(.vertical, 10).frame(maxWidth: .infinity, minHeight: 60)
                .background(alignment: .leading) { if kind == .bar { GeometryReader { room in Rectangle().fill(.tint).opacity(0.30).frame(width: room.size.width * left) } } }
                .clipShape(.capsule).contentShape(.capsule)
            }
            .buttonStyle(.plain).glassEffect(.regular.interactive(), in: .capsule)
        }
        .background { ShakeListener { if UIAccessibility.isShakeToUndoEnabled { act() } }.frame(width: 0, height: 0).accessibilityHidden(true) }
        .task { guard !spoken else { return }; try? await Task.sleep(for: .seconds(max(0, seconds - Date.now.timeIntervalSince(since)))); if !Task.isCancelled { over() } }
    }

    @ViewBuilder private func mark(_ left: Double) -> some View {
        let symbol = Image(systemName: kind == .shake ? "iphone.radiowaves.left.and.right" : "arrow.uturn.backward").font(.subheadline.weight(.bold))
        if kind == .ring {
            symbol.frame(width: ring, height: ring).background { Circle().stroke(.primary.opacity(0.18), lineWidth: 3.5); Circle().trim(from: 0, to: left).stroke(.tint, style: StrokeStyle(lineWidth: 3.5, lineCap: .round)).rotationEffect(.degrees(-90)) }
        } else { symbol.frame(width: ring, height: ring) }
    }
}

/// Hears the phone being shaken while it is on screen.
struct ShakeListener: UIViewControllerRepresentable {
    let act: () -> Void
    func makeUIViewController(context: Context) -> Ear { let ear = Ear(); ear.act = act; return ear }
    func updateUIViewController(_ ear: Ear, context: Context) { ear.act = act }

    final class Ear: UIViewController {
        var act: () -> Void = {}
        override var canBecomeFirstResponder: Bool { true }
        override func viewDidAppear(_ animated: Bool) { super.viewDidAppear(animated); becomeFirstResponder() }
        override func motionEnded(_ motion: UIEvent.EventSubtype, with event: UIEvent?) { if motion == .motionShake { act() } else { super.motionEnded(motion, with: event) } }
    }
}

// MARK: In use

/// What is in the freezer. Take something out, and put it back if it was the wrong box.
struct B8Demo: View {
    @State private var boxes = B8Box.all.filter { Ask.state == nil || $0.id != "Lentil soup" }
    @State private var out: B8Box? = Ask.state == nil ? nil : B8Box.all[1]
    @State private var kind = UndoKey.Kind(rawValue: Ask.state ?? "") ?? .bar
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        List {
            ForEach(boxes) { box in
                HStack(alignment: .firstTextBaseline, spacing: 16) {
                    VStack(alignment: .leading, spacing: 2) { Text(box.id).font(.title3.weight(.semibold)); Text(box.since).font(.subheadline).foregroundStyle(.secondary) }
                    Spacer(minLength: 8)
                    Button("Take out") { take(box) }.font(.subheadline.weight(.semibold)).buttonStyle(.bordered).buttonBorderShape(.capsule).accessibilityLabel("Take out \(box.id)")
                }
                .padding(.vertical, 8).listRowBackground(Color.clear).listRowInsets(EdgeInsets(top: 4, leading: 24, bottom: 4, trailing: 24)).listRowSeparatorTint(.primary.opacity(0.25))
            }
        }
        .listStyle(.plain).scrollContentBackground(.hidden)
        .background(scheme == .dark ? Color(red: 0.03, green: 0.12, blue: 0.17) : Color(red: 0.80, green: 0.92, blue: 0.96))
        .overlay { if boxes.isEmpty { ContentUnavailableView("The freezer is empty", systemImage: "snowflake", description: Text("A good day to clean it.")) } }
        .safeAreaInset(edge: .bottom) {
            if let gone = out {
                UndoKey("\(gone.id) is out", undo: "Put it back", kind: kind, seconds: Ask.state == nil ? 6 : 900, spent: Ask.state == nil ? 0 : 330) { putBack(gone) } over: { withAnimation(.smooth) { out = nil } }
                    .id(gone.id + kind.rawValue).padding(.horizontal, 24).padding(.bottom, 8).transition(calm ? AnyTransition.opacity : AnyTransition.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .tint(scheme == .dark ? Color(red: 0.45, green: 0.80, blue: 0.95) : Color(red: 0.02, green: 0.36, blue: 0.52)).navigationTitle("In the freezer")
        .sensoryFeedback(.impact(flexibility: .soft), trigger: boxes.count)
        .toolbar { Menu("Way to undo", systemImage: "arrow.uturn.backward") { Picker("Way to undo", selection: $kind) { Text("Bar").tag(UndoKey.Kind.bar); Text("Ring").tag(UndoKey.Kind.ring); Text("Shake the phone").tag(UndoKey.Kind.shake) } } }
    }

    private func take(_ box: B8Box) { withAnimation(calm ? nil : .smooth) { boxes.removeAll { $0.id == box.id }; out = box } }
    private func putBack(_ box: B8Box) { withAnimation(calm ? nil : .smooth) { boxes = B8Box.all.filter { one in one.id == box.id || boxes.contains { $0.id == one.id } }; out = nil } }
}

nonisolated private struct B8Box: Identifiable {
    let id: String, since: String
    static let all = [B8Box(id: "Peas", since: "Half a bag, open"), B8Box(id: "Lentil soup", since: "Two portions, since October"), B8Box(id: "Plum cake", since: "Three slices, since Sunday"), B8Box(id: "Spinach", since: "One block, since spring"), B8Box(id: "Bread, sliced", since: "Eight slices, since last week"), B8Box(id: "Raspberries", since: "One box, from the garden")]
}
