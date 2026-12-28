import SwiftUI
import UserNotifications

// MARK: The part. Copy from here.

/// What somebody has said to a permission.
nonisolated enum AskAnswer: Hashable { case open, later, given, refused }

/// Says why, before the system asks: with the very thing that would arrive, not with promises. The system's own question comes only after a yes, because it can be asked only once.
///
///     AskFirst("Tell me when it clears", why: "One message, on the evening itself.", answer: $answer, no: "I will look myself", refused: "Messages are off for this app.", ask: { await allowMessages() }) { SampleMessage() }
///
/// "Not now" closes nothing: one quiet line stays where the question was, and can be pressed when the wish comes. After a refusal the same place leads to the right page in Settings. All states are read out by VoiceOver when they change.
struct AskFirst<Sample: View>: View {
    let title: String, why: String, no: String, refused: String, given: String, link: String
    @Binding var answer: AskAnswer
    let ask: () async -> Bool
    let sample: Sample
    @State private var asking = false
    @Environment(\.openURL) private var open
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ title: String, why: String, answer: Binding<AskAnswer>, no: String, given: String, refused: String, settings link: String = UIApplication.openSettingsURLString, ask: @escaping () async -> Bool, @ViewBuilder sample: () -> Sample) {
        self.title = title; self.why = why; self.no = no; self.given = given; self.refused = refused; self.link = link; _answer = answer; self.ask = ask; self.sample = sample()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            switch answer {
            case .open:
                sample.transition(calm ? .opacity : .scale(scale: 0.94, anchor: .bottom).combined(with: .opacity)).padding(.bottom, 6)
                Text(why).font(.title3).fixedSize(horizontal: false, vertical: true)
                Button { yes() } label: { Text(title).frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge).disabled(asking).padding(.top, 4)
                Button { set(.later) } label: { Text(no).frame(maxWidth: .infinity, minHeight: 44).contentShape(.rect) }.buttonStyle(.plain).font(.body.weight(.medium))
            case .later:
                Button { set(.open) } label: { Label(title, systemImage: "bell").frame(maxWidth: .infinity) }.buttonStyle(.glass).controlSize(.extraLarge)
            case .given:
                Label(given, systemImage: "bell.badge.fill").font(.title3.weight(.medium)).fixedSize(horizontal: false, vertical: true)
            case .refused:
                Label(refused, systemImage: "bell.slash.fill").font(.title3).fixedSize(horizontal: false, vertical: true)
                Button { if let url = URL(string: link) { open(url) } } label: { Text("Open Settings").frame(maxWidth: .infinity) }.buttonStyle(.glass).controlSize(.extraLarge)
            }
        }
        .sensoryFeedback(.success, trigger: answer) { $1 == .given }
        .onChange(of: answer) { _, now in if now == .given { AccessibilityNotification.Announcement(given).post() } else if now == .refused { AccessibilityNotification.Announcement(refused).post() } }
    }

    private func set(_ new: AskAnswer) { withAnimation(calm ? .easeOut(duration: 0.2) : .smooth(duration: 0.45)) { answer = new } }
    private func yes() { asking = true; Task { let allowed = await ask(); asking = false; set(allowed ? .given : .refused) } }
}

// MARK: In use

/// The sky over a dark beach. On most nights there is nothing to see, so the app would rather be quiet and call once.
struct D8Demo: View {
    @State private var answer: AskAnswer = ["later": .later, "given": .given, "refused": .refused][Ask.state ?? ""] ?? .open
    @Environment(\.scenePhase) private var phase

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 8) {
                Text(answer == .given ? "We will call you" : "Cloud until Thursday").font(.system(.largeTitle).weight(.bold)).tracking(-0.7).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
                Text("Then two clear nights, and no moon before eleven.").font(.title3).fixedSize(horizontal: false, vertical: true).padding(.bottom, 14)
                AskFirst("Tell me when it clears", why: "One message like this, on the evening itself. Nothing on the nights when it stays grey.", answer: $answer, no: "I will look myself", given: "One message, on the first clear evening. You can sleep until then.", refused: "Messages from this app are switched off, so it cannot call you. You can allow them in Settings.", settings: UIApplication.openNotificationSettingsURLString, ask: Self.allow) { D8Message() }
            }
            .foregroundStyle(.white).padding(.horizontal, 24).padding(.vertical, 16)
        }
        .defaultScrollAnchor(.bottom).scrollBounceBehavior(.basedOnSize)
        .background { ZStack { Color.clear.pictureGround("place-19.webp"); LinearGradient(colors: [.black.opacity(0.1), .black.opacity(0.80)], startPoint: UnitPoint(x: 0.5, y: 0.2), endPoint: UnitPoint(x: 0.5, y: 0.72)) }.ignoresSafeArea() }
        .tint(Color(red: 0.52, green: 0.24, blue: 0.56)).environment(\.colorScheme, .dark).preferredColorScheme(.dark).toolbarVisibility(.hidden, for: .tabBar)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("See the other answers", systemImage: "ellipsis") { Picker("Answer", selection: $answer.animation(.smooth)) { Text("Asking").tag(AskAnswer.open); Text("Not now").tag(AskAnswer.later); Text("Allowed").tag(AskAnswer.given); Text("Was refused").tag(AskAnswer.refused) } } } }
        // Somebody may come back from Settings with another answer.
        .onChange(of: phase) { _, now in if now == .active, answer == .refused { Task { if await Self.allowed() { withAnimation(.smooth) { answer = .given } } } } }
    }

    private static func allow() async -> Bool { (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false }
    private static func allowed() async -> Bool { await UNUserNotificationCenter.current().notificationSettings().authorizationStatus == .authorized }
}

/// The message as it would lie on the Lock Screen.
private struct D8Message: View {
    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Color.clear.frame(width: 40, height: 40).pictureGround("saturn.webp").clipShape(.rect(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 1) {
                HStack { Text("The sky is clear").font(.subheadline.weight(.semibold)); Spacer(minLength: 8); Text("20:50").font(.footnote).monospacedDigit().opacity(0.75) }
                Text("Dark from ten past nine. Saturn stands in the south, a hand above the hills.").font(.subheadline).fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(14).glassEffect(.regular, in: .rect(cornerRadius: 24)).accessibilityElement(children: .combine).accessibilityLabel("Sample of the message: The sky is clear. Dark from ten past nine. Saturn stands in the south.")
    }
}
