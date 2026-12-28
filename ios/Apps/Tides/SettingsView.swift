import SwiftUI

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @Environment(Store.self) private var store
    @AppStorage("unit") private var unit = Unit.metres
    @AppStorage("started") private var started = true

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Opens on", selection: Bindable(store).beach) { ForEach(Beach.all) { Text($0.name).tag($0) } }
                    Picker("Height in", selection: $unit) { ForEach(Unit.allCases) { Text($0.rawValue.capitalizedFirst).tag($0) } }
                } footer: { Text("The clock follows your iPhone, 12 or 24 hours.") }
                Section { Button("Notifications") { if let url = URL(string: UIApplication.openNotificationSettingsURLString) { openURL(url) } } } footer: { Text("Tides only ever sends the warnings you set.") }
                Section {
                    Text("These beaches and their tides are samples. They move the way real tides do, but no harbour uses them. Put a real tide table in before anybody walks out.")
                } header: { Text("About these tides") }
                Section { Button("Show the first start again") { started = false; dismiss() } }
            }
            .navigationTitle("Settings").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
    }
}
