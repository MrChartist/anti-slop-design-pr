import SwiftUI

// MARK: In use. The order is the part: what goes, what stays, take it with you, then one clear press.

struct K9Demo: View {
    @State private var sure = false
    @State private var gone = Ask.state == "gone"
    var body: some View {
        Group {
            if gone {
                ContentUnavailableView { Label("Your account is gone", systemImage: "door.left.hand.open") } description: { Text("What was in it is deleted within 30 days, also from our copies. If you come back, you start fresh.") } actions: { Button("Undo, for one more hour") { withAnimation { gone = false } }.buttonStyle(.glass).controlSize(.large) }
            } else {
                List {
                    Section("This goes") { LabeledContent("Recipes", value: "41"); LabeledContent("Photographs", value: "118"); LabeledContent("Your name and address", value: "") }
                    Section { LabeledContent("Receipts", value: "7 years") } header: { Text("This stays, because the law says so") }
                    Section { ShareLink("Take everything with me first", item: "Rye, 2 days") } footer: { Text("One file with your recipes and photographs. Other apps can read it.") }
                    Section { Button("Delete my account", role: .destructive) { sure = true }.frame(maxWidth: .infinity) } footer: { Text("Your subscription ends too. You do not have to tell us why.") }
                }
            }
        }
        .navigationTitle(gone ? "" : "Delete my account").toolbarTitleDisplayMode(.inline)
        .alert("Delete 41 recipes and 118 photographs?", isPresented: $sure) { Button("Delete", role: .destructive) { withAnimation { gone = true } }; Button("Keep them", role: .cancel) {} } message: { Text("You can undo this for one hour.") }.sensoryFeedback(.warning, trigger: sure) { $1 }
    }
}
