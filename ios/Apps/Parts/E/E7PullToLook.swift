import SwiftUI

// MARK: The part. Copy from here.

/// How far the list is pulled (1 is far enough), whether it is looking, and what it found.
nonisolated struct PullMoment: Equatable { var pull = 0.0, looking = false, found: String? }

/// Pull to refresh with a picture of your own, that ends by saying what is new.
///
///     PullToLook { await box.look() } picture: { moment in LetterSlot(moment: moment) } content: { ForEach(notes) { … } }
///
/// `look` returns one short sentence ("Two new notes"), which stays for a moment and is read by VoiceOver.
/// VoiceOver finds a button above the first row. With reduced motion the picture gets the same moments and may stand still.
/// Where no own picture is needed, the system's `.refreshable` is right.
struct PullToLook<Picture: View, Content: View>: View {
    let look: @MainActor () async -> String
    let picture: (PullMoment) -> Picture
    let content: Content
    @State private var moment: PullMoment
    @State private var over = 0.0
    @State private var held: Double
    @ScaledMetric(relativeTo: .body) private var room = 172.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(shown: PullMoment = PullMoment(), look: @escaping @MainActor () async -> String, @ViewBuilder picture: @escaping (PullMoment) -> Picture, @ViewBuilder content: () -> Content) {
        self.look = look; self.picture = picture; self.content = content()
        _moment = State(initialValue: shown); _held = State(initialValue: shown == PullMoment() ? 0 : max(0.5, shown.pull) * 172)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Color.clear.frame(height: max(1, held)).accessibilityElement().accessibilityLabel("Look for what is new").accessibilityAddTraits(.isButton).accessibilityAction { begin() }
                content
            }
        }
        .background(alignment: .top) { picture(moment).frame(maxWidth: .infinity).frame(height: max(0, over + held), alignment: .bottom).clipShape(OpenAbove()).opacity(min(1, max(0, (over + held) / 60))).accessibilityHidden(true) }
        .onScrollGeometryChange(for: Double.self) { -($0.contentOffset.y + $0.contentInsets.top) } action: { _, y in
            over = y
            if !moment.looking, moment.found == nil, held == 0 { moment.pull = max(0, y / room) }
        }
        .onScrollPhaseChange { old, new in if old == .interacting, new != .interacting, moment.pull >= 1 { begin() } }
        .sensoryFeedback(.impact(weight: .medium), trigger: moment.pull >= 1) { $1 }.sensoryFeedback(.success, trigger: moment.found) { $1 != nil }
    }

    private func begin() {
        guard !moment.looking, moment.found == nil else { return }
        withAnimation(calm ? nil : .smooth(duration: 0.3)) { held = room; moment.pull = 1; moment.looking = true }
        Task {
            let words = await look()
            withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.25)) { moment.looking = false; moment.found = words }
            AccessibilityNotification.Announcement(words).post()
            try? await Task.sleep(for: .seconds(1.9))
            withAnimation(calm ? nil : .smooth(duration: 0.45)) { held = 0; moment.pull = 0 } completion: { moment = PullMoment() }
        }
    }
}

/// Cuts what hangs out below, but lets the colour of the picture run on behind the clock.
private nonisolated struct OpenAbove: Shape { func path(in box: CGRect) -> Path { Path(CGRect(x: box.minX, y: box.minY - 300, width: box.width, height: box.height + 300)) } }

/// A brass letter slot in a painted door. The flap opens with the pull; what is new comes through it.
struct LetterSlot: View {
    let moment: PullMoment
    var paint = Color(red: 0.55, green: 0.11, blue: 0.12)
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let open = min(1.15, max(0, moment.pull)), brass = Color(red: 0.84, green: 0.68, blue: 0.36), new = moment.found != nil
        VStack(spacing: 20) {
            ZStack(alignment: .top) {
                RoundedRectangle(cornerRadius: 5).fill(Color(red: 0.07, green: 0.03, blue: 0.03)).frame(width: 196, height: 34)
                ZStack(alignment: .top) {
                    letter(Color(red: 0.82, green: 0.88, blue: 0.94), wide: 134).rotationEffect(.degrees(-3)).offset(x: -14, y: new ? 14 : -58)
                    letter(.white, wide: 146).rotationEffect(.degrees(2)).offset(x: 10, y: new ? 4 : -58)
                }
                .frame(width: 196, height: 96, alignment: .top).clipped()
                Flap(brass: brass, open: open, rattles: moment.looking && !calm)
            }
            .frame(height: 34, alignment: .top)
            .background { RoundedRectangle(cornerRadius: 9).fill(brass).frame(width: 212, height: 50) }
            Text(words).font(.headline).foregroundStyle(.white).contentTransition(.opacity).opacity(moment.pull > 0.35 ? 1 : 0).padding(.top, new ? 34 : 0).multilineTextAlignment(.center)
        }
        .padding(.bottom, 20).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom).background(paint)
    }
    private var words: String { moment.found ?? (moment.looking ? "Looking" : moment.pull >= 1 ? "Let go" : "Pull to look") }
    private func letter(_ color: Color, wide: Double) -> some View { Rectangle().fill(color).frame(width: wide, height: 56).overlay(alignment: .bottom) { Rectangle().fill(.black.opacity(0.12)).frame(height: 1) } }

    private struct Flap: View {
        let brass: Color, open: Double, rattles: Bool
        var body: some View {
            TimelineView(.animation(paused: !rattles)) { at in
                let shake = rattles ? 0.10 * sin(at.date.timeIntervalSinceReferenceDate * 21) * sin(at.date.timeIntervalSinceReferenceDate * 3) : 0
                RoundedRectangle(cornerRadius: 5).fill(brass).strokeBorder(.white.opacity(0.35), lineWidth: 1).overlay { Capsule().fill(.black.opacity(0.18)).frame(width: 92, height: 2) }
                    .frame(width: 196, height: 34).rotation3DEffect(.degrees(-78 * min(1, open + shake)), axis: (x: 1, y: 0, z: 0), anchor: .top, perspective: 0.35)
            }
        }
    }
}

// MARK: In use

private nonisolated struct E7Note: Identifiable { let id: Int, from: String, words: String, when: String }

/// Notes between neighbours, through the door of number nine.
struct E7Demo: View {
    @State private var notes = Ask.state == "new" ? E7Demo.late + E7Demo.early : E7Demo.early
    @Environment(\.colorScheme) private var scheme
    private static let early = [
        E7Note(id: 1, from: "Ground floor", words: "The blue bicycle is mine. It moves to the yard tonight, I promise.", when: "Yesterday"),
        E7Note(id: 2, from: "Second floor, left", words: "We are away until Sunday. Please take the paper if it sticks out of the box.", when: "Saturday"),
        E7Note(id: 3, from: "Under the roof", words: "Whoever carried my shopping up on Friday: thank you. There is cake.", when: "Saturday"),
        E7Note(id: 4, from: "First floor", words: "The cellar light is fixed. The switch still turns the wrong way round.", when: "Thursday"),
    ]
    private static let late = [
        E7Note(id: 5, from: "Second floor, right", words: "Water is off tomorrow from nine to eleven. Fill a pot tonight.", when: "Just now"),
        E7Note(id: 6, from: "First floor", words: "Has anybody seen a grey cat with one white foot?", when: "Just now"),
    ]
    private var shown: PullMoment {
        switch Ask.state { case "pulled": PullMoment(pull: 0.8); case "new": PullMoment(pull: 1, found: "Two new notes"); default: PullMoment() }
    }

    var body: some View {
        PullToLook(shown: shown) {
            try? await Task.sleep(for: .seconds(1.6))
            guard notes.count == E7Demo.early.count else { return "Nothing new" }
            withAnimation(.smooth) { notes.insert(contentsOf: E7Demo.late, at: 0) }
            return "Two new notes"
        } picture: { LetterSlot(moment: $0) } content: {
            VStack(alignment: .leading, spacing: 0) {
                Text("Notes in the hall").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).padding(.top, 14).padding(.bottom, 8).accessibilityAddTraits(.isHeader)
                ForEach(notes) { note in
                    VStack(alignment: .leading, spacing: 5) {
                        HStack(alignment: .firstTextBaseline) { Text(note.from).font(.headline); Spacer(minLength: 8); Text(note.when).font(.subheadline).foregroundStyle(.secondary) }
                        Text(note.words).font(.body).fixedSize(horizontal: false, vertical: true)
                    }
                    .padding(.vertical, 18).accessibilityElement(children: .combine).transition(.opacity)
                    Divider()
                }
            }
            .padding(.horizontal, 20)
        }
        .background(scheme == .dark ? Color(red: 0.10, green: 0.08, blue: 0.08) : .white)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("More", systemImage: "ellipsis") { Button("Take the new ones away", systemImage: "arrow.counterclockwise") { withAnimation { notes = E7Demo.early } } } } }
    }
}
