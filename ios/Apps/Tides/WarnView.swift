import SwiftUI

/// One warning, set by reading the sentence it will send.
struct WarnView: View {
    let beach: Beach
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @AppStorage("warning") private var stored = Data()
    @State private var mark: Mark
    @State private var minutes = 30
    @State private var refused = Launch.screen == "refused"
    @State private var on = false
    @State private var working = false

    init(beach: Beach) { self.beach = beach; _mark = State(initialValue: beach.marks.count > 2 ? beach.marks[1] : beach.marks[0]) }

    private var warning: Warning { Warning(beach: beach.id, mark: mark, minutes: minutes) }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(preview).font(.title2.bold()).contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
                        Text("\(minutes) minutes. Start back now.").foregroundStyle(.secondary)
                    }
                    .padding(.vertical, 6).accessibilityElement(children: .combine).accessibilityLabel("The warning will say: \(preview), \(minutes) minutes. Start back now.")
                }
                Section {
                    Picker("Before the sea covers", selection: $mark) { ForEach(beach.marks) { Text($0.name).tag($0) } }
                    Stepper(value: $minutes.animation(), in: 10...120, step: 10) { LabeledContent("Minutes before", value: "\(minutes)") }
                } footer: { Text("Worked out on this iPhone for the week ahead, so it comes without a signal too.") }
                if refused {
                    Section {
                        Text("iPhone is not letting Tides send notifications, so this warning would never reach you.")
                        Button("Open Settings") { if let url = URL(string: UIApplication.openNotificationSettingsURLString) { openURL(url) } }
                    }
                }
                if on { Section { Button("Stop this warning", role: .destructive) { Warning.stop(); stored = Data(); on = false } } }
            }
            .navigationTitle("Warn me").toolbarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Set", systemImage: "checkmark", role: .confirm, action: set).disabled(working || refused) }
            }
        }
        .presentationDetents([.medium, .large]).presentationBackground(.thickMaterial)
        .task {
            if Launch.screen == nil { refused = await Warning.refused() }
            if let old = try? JSONDecoder().decode(Warning.self, from: stored), old.beach == beach.id { mark = old.mark; minutes = old.minutes; on = true }
        }
        .sensoryFeedback(.success, trigger: on) { !$0 && $1 }
    }

    private var preview: String {
        guard let next = warning.times(from: currentTime()).first else { return "\(mark.name) stays dry this week" }
        return "\(mark.name) goes under at \(next.clock)"
    }

    private func set() {
        working = true
        Task {
            if await Warning.ask() { await warning.set(); stored = (try? JSONEncoder().encode(warning)) ?? Data(); on = true; dismiss() } else { refused = true }
            working = false
        }
    }
}
