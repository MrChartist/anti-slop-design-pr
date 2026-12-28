import Network
import SwiftUI

// MARK: The part. Copy from here.

/// Knows whether there is a line out. `heard` is kept, so the app can say how old its figures are.
@Observable final class Signal {
    private(set) var there = true
    private let monitor = NWPathMonitor()
    init(there: Bool? = nil) { if let there { self.there = there; return }; monitor.pathUpdateHandler = { [weak self] path in let ok = path.status == .satisfied; Task { @MainActor in self?.there = ok } }; monitor.start(queue: DispatchQueue(label: "signal")) }
}

/// One strip that says what is old, and nothing more. It lies at the edge and does not cover what still works.
struct OldNews: View {
    let since: Date
    let again: () -> Void
    var body: some View {
        HStack(spacing: 12) { Image(systemName: "wifi.slash").font(.headline); VStack(alignment: .leading, spacing: 0) { Text("No signal").font(.headline); Text("As it stood at \(since.formatted(date: .omitted, time: .shortened))").font(.subheadline) }; Spacer(minLength: 0); Button("Try") { again() }.buttonStyle(.glass) }
            .padding(.leading, 18).padding(.trailing, 8).padding(.vertical, 8).glassEffect(.regular, in: .capsule).padding(.horizontal, 16).accessibilityElement(children: .contain)
    }
}

// MARK: In use

struct K5Demo: View {
    @State private var off = Ask.state != "back"
    @State private var tried = 0
    private let trains: [(String, String, Bool)] = [("9:52", "Harbour, platform 2", true), ("10:07", "Hills, platform 1", true), ("10:22", "Harbour, platform 2", true), ("10:37", "Hills, platform 1", true)]
    var body: some View {
        List {
            Section { ForEach(trains, id: \.0) { t in HStack(alignment: .firstTextBaseline) { VStack(alignment: .leading) { Text(t.0).font(.title2.bold()).monospacedDigit(); Text(t.1).foregroundStyle(.secondary) }; Spacer(); Text(off ? "as planned" : "on time").foregroundStyle(off ? AnyShapeStyle(.secondary) : AnyShapeStyle(Color(red: 0.12, green: 0.48, blue: 0.24))) } } } footer: { Text(off ? "The timetable is on your phone and stays right. Delays need a signal." : "Heard just now.") }
            Section("Works without a signal") { Label("Your ticket", systemImage: "ticket"); Label("The timetable until June", systemImage: "calendar") }
            Section { Label("Buying a ticket", systemImage: "creditcard") } header: { Text("Waits for a signal") } footer: { Text("Press it anyway, and it is bought as soon as there is one. You pay nothing before.") }.foregroundStyle(off ? .secondary : .primary)
        }
        .safeAreaInset(edge: .bottom) { if off { OldNews(since: currentTime() - 1140) { tried += 1; Task { try? await Task.sleep(for: .seconds(1)); withAnimation(.smooth) { off = false } } }.transition(.move(edge: .bottom).combined(with: .opacity)).padding(.bottom, 4) } }
        .navigationTitle("From Mill Bridge").toolbarTitleDisplayMode(.inline).toolbar { if !off { Button("Lose the signal", systemImage: "wifi.slash") { withAnimation(.smooth) { off = true } } } }.sensoryFeedback(.impact, trigger: tried).sensoryFeedback(.success, trigger: off) { !$1 }
    }
}
