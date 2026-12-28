import SwiftUI

struct StationsView: View {
    @Environment(Radio.self) private var radio
    @Environment(\.dismiss) private var dismiss
    @State private var text = ""

    var body: some View {
        let found = Station.all.filter { text.isEmpty || $0.name.flat.localizedStandardContains(text) || $0.about.localizedStandardContains(text) }, kept = found.filter { radio.saved.contains($0.id) }
        NavigationStack {
            List {
                if !kept.isEmpty { Section("Kept") { ForEach(kept, content: row) } }
                Section(kept.isEmpty ? "" : "On the dial") { ForEach(found.filter { !radio.saved.contains($0.id) }, content: row) }
            }
            .overlay { if found.isEmpty { ContentUnavailableView.search(text: text) } }
            .searchable(text: $text, prompt: "Rain, train, quiet")
            .navigationTitle("Stations").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
        .presentationDetents([.medium, .large]).presentationBackground(.thickMaterial).tint(.primary)
    }

    private func row(_ station: Station) -> some View {
        Button { withAnimation(.smooth(duration: 0.8)) { radio.needle = Double(Station.all.firstIndex(of: station)!) }; if !radio.playing { radio.play() }; dismiss() } label: {
            HStack(spacing: 14) {
                Poster(needle: Double(Station.all.firstIndex(of: station)!), noise: 0, playing: false).frame(width: 402, height: 874).scaleEffect(0.16, anchor: .topLeading).frame(width: 64, height: 64, alignment: .topLeading).clipShape(.rect(cornerRadius: 12))
                VStack(alignment: .leading, spacing: 2) { Text(station.name.flat).font(.headline); Text(station.about).font(.subheadline).foregroundStyle(.secondary) }
                Spacer(minLength: 0)
                if radio.station == station { Image(systemName: "speaker.wave.2.fill").symbolEffect(.variableColor, isActive: radio.playing).accessibilityLabel("On now") }
            }
            .contentShape(.rect)
        }
        .buttonStyle(.plain)
        .swipeActions { Button(radio.saved.contains(station.id) ? "Forget" : "Keep") { withAnimation { if !radio.saved.insert(station.id).inserted { radio.saved.remove(station.id) } } } }
    }
}

struct SleepView: View {
    @Environment(Radio.self) private var radio
    @Environment(\.dismiss) private var dismiss
    @State private var minutes = 30.0

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 18) {
                Text("Quiet at \((currentTime() + minutes * 60).formatted(date: .omitted, time: .shortened))").font(.largeTitle.bold()).monospacedDigit().contentTransition(.numericText())
                Slider(value: $minutes.animation(.snappy), in: 5...90, step: 5) { Text("Minutes") } minimumValueLabel: { Text("5") } maximumValueLabel: { Text("90") }.sensoryFeedback(.selection, trigger: minutes)
                Button { radio.sleep(Int(minutes)); dismiss() } label: { Text("Stop in \(Int(minutes)) minutes").monospacedDigit().frame(maxWidth: .infinity) }.mainButton().controlSize(.large)
                if radio.sleepAt != nil { Button("Play on all night", role: .destructive) { radio.sleep(nil); dismiss() }.frame(maxWidth: .infinity, minHeight: 44) }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 24).padding(.top, 8)
            .navigationTitle("Sleep").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
        .presentationDetents([.height(330), .large]).presentationBackground(.thickMaterial).tint(.primary)
    }
}

struct AboutView: View {
    let station: Station
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text(station.name.flat).font(.largeTitle.bold())
                    Text(station.about).font(.title3)
                    Text("Nobody recorded this. Your iPhone makes it as you listen, so it never comes round again, and it plays without a signal.").foregroundStyle(.secondary)
                    ShareLink("Tell somebody", item: "\(station.name.flat), \(station.at.formatted()) on Aloud").buttonStyle(.glass).controlSize(.large).padding(.top, 6)
                }
                .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading)
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
        .presentationDetents([.medium, .large]).presentationBackground(.thickMaterial).tint(.primary)
    }
}
