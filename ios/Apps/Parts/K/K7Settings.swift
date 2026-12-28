import SwiftUI

// MARK: In use. A settings page is Apple's own Form; the part here is what stands in it and what does not.

/// Only things people decide differently. Each row says what it does now. No switch for what the phone already knows (dark mode, text size, language).
struct K7Demo: View {
    @AppStorage("k7.wake") private var wake = true
    @AppStorage("k7.unit") private var unit = "Grams"
    @AppStorage("k7.early") private var early = 10
    @State private var leaving = false
    @State private var word = Ask.state == "search" ? "note" : ""

    var body: some View {
        Form {
            if shows("Mia Berg account name") { Section { NavigationLink { Text("Name, address and what you bought").navigationTitle("Mia Berg") } label: { HStack(spacing: 14) { Image(systemName: "person.crop.circle.fill").font(.system(size: 46)).foregroundStyle(.secondary); VStack(alignment: .leading) { Text("Mia Berg").font(.title3.bold()); Text("Sample account").foregroundStyle(.secondary) } } } } }
            if shows("Keep the screen on while cooking") || shows("Weigh in grams cups") { Section("While cooking") { if shows("Keep the screen on while cooking") { Toggle("Keep the screen on", isOn: $wake) }; if shows("Weigh in grams cups") { Picker("Weigh in", selection: $unit) { ForEach(["Grams", "Ounces", "Cups"], id: \.self) { Text($0) } } } } }
            if shows("Notes notification tell me before a step") { Section { Stepper("Tell me \(early) minutes before a step", value: $early, in: 0...60, step: 5) } header: { Text("Notes to you") } footer: { Text(early == 0 ? "It tells you when the step begins." : "Long enough to finish what you are doing.") } }
            if shows("Language text size notes settings phone") { Section { if let u = URL(string: UIApplication.openSettingsURLString) { Link(destination: u) { Label("Language and permissions", systemImage: "arrow.up.forward.app") } } } footer: { Text("Text size and dark mode follow your phone.") } }
            if shows("Recipes export copy leave delete sign out") { Section { ShareLink("Take my recipes with me", item: "Rye, 2 days"); Button("Sign out") { leaving = true }; NavigationLink("Delete my account") { K9Demo() } } footer: { Text("Version 1.0") } }
        }
        .navigationTitle("Settings").searchable(text: $word, prompt: "A setting")
        .confirmationDialog("Sign out on this phone?", isPresented: $leaving, titleVisibility: .visible) { Button("Sign out", role: .destructive) {} } message: { Text("Your recipes stay in your account and come back when you sign in.") }
    }
    private func shows(_ words: String) -> Bool { word.isEmpty || words.localizedStandardContains(word) }
}
