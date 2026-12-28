import SwiftUI

/// Say the place. The answer is a sentence with a time in it, not a map to study.
struct WhereView: View {
    @Environment(Night.self) private var night
    @State private var text = ""
    @State private var path: [Place] = Launch.screen == "place" ? [Place.sample[0]] : []

    private var stops: [Place] {
        var seen = Set<String>()
        return Line.all.flatMap { line in line.stops.dropFirst().map { Place(name: $0, symbol: "bus", line: line.id, stop: $0, walk: 0) } }.filter { seen.insert($0.name).inserted }
    }

    var body: some View {
        NavigationStack(path: $path) {
            List {
                if text.isEmpty { Section { ForEach(Place.sample, content: row) } header: { Text("Yours") } }
                Section { ForEach(stops.filter { text.isEmpty || $0.name.localizedStandardContains(text) }, content: row) } header: { if text.isEmpty { Text("All stops") } }
            }
            .overlay { if !text.isEmpty, !stops.contains(where: { $0.name.localizedStandardContains(text) }) { ContentUnavailableView("No night bus goes to “\(text)”", systemImage: "bus", description: Text("Try the name of a stop near it.")) } }
            .navigationTitle("Where to?")
            .navigationDestination(for: Place.self) { PlaceView(place: $0) }
            .searchable(text: $text, prompt: "A stop, or one of your places")
        }
    }

    private func row(_ place: Place) -> some View {
        let now = currentTime(), next = night.departures(now).first { $0.line.id == place.line && !$0.cancelled }
        return NavigationLink(value: place) {
            LabeledContent { if let next { Text("\(place.line) \(next.time.formatted(date: .omitted, time: .shortened))").monospacedDigit() } } label: { Label(place.name, systemImage: place.symbol) }
        }
    }
}

struct PlaceView: View {
    let place: Place
    @Environment(Night.self) private var night
    @ScaledMetric(relativeTo: .largeTitle) private var big = 48.0

    var body: some View {
        let now = currentTime(), line = Line.named(place.line), next = night.departures(now).filter { $0.line == line && !$0.cancelled }, count = line.stops.firstIndex(of: place.stop) ?? 0, ride = Double(count) * Ride.between
        List {
            if let first = next.first {
                Section {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("There by \((first.time + ride + Double(place.walk) * 60).formatted(date: .omitted, time: .shortened))").font(.system(size: big, weight: .heavy).width(.condensed)).tracking(-0.5).fixedSize(horizontal: false, vertical: true)
                        Text("Take the \(line.id) at \(first.time.formatted(date: .omitted, time: .shortened)). Get off at the \(["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][min(8, count)]) stop, \(place.stop).\(place.walk > 0 ? " Then \(place.walk) minutes on foot." : "")").font(.title3).monospacedDigit().fixedSize(horizontal: false, vertical: true)
                    }
                    .listRowBackground(Color.clear).listRowInsets(EdgeInsets(top: 0, leading: 4, bottom: 8, trailing: 4))
                }
            }
            Section("If you miss it") { ForEach(next.dropFirst().prefix(4)) { d in LabeledContent("Leaves \(d.time.formatted(date: .omitted, time: .shortened))", value: "there \((d.time + ride + Double(place.walk) * 60).formatted(date: .omitted, time: .shortened))").monospacedDigit() } }
        }
        .navigationTitle(place.name).toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar)
        .safeAreaBar(edge: .bottom) { Button { night.board(line, to: place.stop) } label: { Text("I am on it").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.large).padding(.horizontal, 20).padding(.bottom, 8) }
    }
}
