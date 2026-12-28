import SwiftUI

/// All that is running, the next to be ready first and largest.
struct TimersView: View {
    @Environment(Kitchen.self) private var kitchen
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                ForEach(Array(kitchen.timers.sorted { $0.until < $1.until }.enumerated()), id: \.element.id) { n, run in
                    VStack(alignment: .leading, spacing: 6) {
                        Left(run: run).font(n == 0 ? .system(.largeTitle).weight(.bold) : .title2.weight(.semibold)).monospacedDigit()
                        Text(run.name).font(.headline)
                        Text("\(Recipe.named(run.recipe).name), ready at \(run.until.formatted(date: .omitted, time: .shortened))").font(.subheadline).foregroundStyle(.secondary).monospacedDigit()
                        TimelineView(.periodic(from: .now, by: 5)) { ProgressView(value: run.share(Launch.now ?? $0.date)).accessibilityHidden(true) }.padding(.top, 4)
                    }
                    .padding(.vertical, 6).accessibilityElement(children: .combine)
                    .swipeActions { Button("Stop", role: .destructive) { withAnimation { kitchen.stop(run) } } }
                    .contextMenu { Button("Stop this timer", systemImage: "stop", role: .destructive) { kitchen.stop(run) } }
                }
            }
            .overlay { if kitchen.timers.isEmpty { ContentUnavailableView("No timer is running", systemImage: "timer") } }
            .navigationTitle("Timers").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
        .presentationDetents([.medium, .large]).presentationBackground(.thickMaterial)
    }
}
