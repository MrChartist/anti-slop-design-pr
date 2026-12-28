import AppIntents
import SwiftUI

// MARK: The part. Copy from here.

/// A question that Siri, Spotlight and Shortcuts can ask without opening the app. The answer is spoken and shown as a card.
nonisolated struct AskTide: AppIntent {
    static let title: LocalizedStringResource = "When is the next tide?"
    static let description = IntentDescription("Says when the sea turns next and how high it will stand.")
    init() {}
    @MainActor func perform() async throws -> some IntentResult & ProvidesDialog & ShowsSnippetView {
        let next = SeaLevel.turns(after: .now, count: 1)[0]
        return .result(dialog: "\(next.high ? "High" : "Low") water is at \(next.at.hourMinute).", view: TideAnswer(now: .now))
    }
}

/// The sentences people can say from the first day, without setting anything up.
nonisolated struct PartsShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: AskTide(), phrases: ["When is the tide in \(.applicationName)", "Ask \(.applicationName) for the tide"], shortTitle: "Next tide", systemImageName: "water.waves")
        AppShortcut(intent: StartTea(), phrases: ["Start the tea in \(.applicationName)"], shortTitle: "Start the tea", systemImageName: "cup.and.saucer.fill")
    }
}

struct TideAnswer: View {
    let now: Date
    var body: some View { TideMedium(now: now).padding(18).frame(height: 176).background { TideGround(now: now) } }
}

// MARK: In use

struct I8Demo: View {
    @State private var asked = Ask.state == "answer"
    @State private var tip = true
    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Spacer()
            Text("“When is the tide in Parts?”").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            if asked { TideAnswer(now: currentTime()).environment(\.colorScheme, .dark).clipShape(.rect(cornerRadius: 28, style: .continuous)).transition(.move(edge: .bottom).combined(with: .opacity)) } else { Text("Say it, type it in Spotlight, or put it in a morning routine. The app stays closed.").font(.title3).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true) }
            Spacer()
            SiriTipView(intent: AskTide(), isVisible: $tip)
            Button(asked ? "Ask again" : "Show the answer") { withAnimation(.smooth) { asked.toggle() } }.buttonStyle(.glassProminent).controlSize(.large)
            ShortcutsLink().shortcutsLinkStyle(.automatic)
        }
        .padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}
