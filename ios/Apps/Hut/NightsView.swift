import SwiftUI

/// The next stay with its door code, kept on the phone because there is no signal at the door.
struct NightsView: View {
    let find: () -> Void
    @Environment(Trips.self) private var trips
    @State private var shown = Launch.screen == "code"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 84.0

    var body: some View {
        let today = Calendar.current.startOfDay(for: currentTime()), next = trips.stays.filter { $0.to >= today }.sorted { $0.from < $1.from }, past = trips.stays.filter { $0.to < today }
        NavigationStack {
            List {
                ForEach(next) { stay in Section { card(stay, today) }.listRowInsets(EdgeInsets()) }
                if !past.isEmpty { Section("Slept") { ForEach(past) { s in
                    HStack(alignment: .top, spacing: 16) { Photo(s.place.picture).scaledToFill().frame(width: 76, height: 76).clipShape(.rect(cornerRadius: 12)); VStack(alignment: .leading, spacing: 3) { Text(s.place.name).font(.headline); Text(s.from.formatted(.dateTime.day().month(.wide).year())).font(.subheadline).foregroundStyle(.secondary); if !s.note.isEmpty { Text(s.note).font(.subheadline).padding(.top, 2) } } }.padding(.vertical, 4).accessibilityElement(children: .combine)
                } } }
            }
            .overlay { if trips.stays.isEmpty { ContentUnavailableView { Label("No nights yet", systemImage: "moon.stars") } description: { Text("Walk along the path and stop at a hut you like.") } actions: { Button("To the path", action: find).mainButton().controlSize(.large) } } }
            .navigationTitle("My nights")
            .sheet(isPresented: $shown) { if let s = next.first { code(s) } }
        }
    }

    private func card(_ s: Stay, _ today: Date) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Color.clear.frame(height: 220).pictureGround(s.place.picture)
            VStack(alignment: .leading, spacing: 6) {
                Text(s.from == today ? "Tonight, \(s.place.name)" : s.place.name).font(.title2.bold())
                Text("\(s.nights == 1 ? "One night" : "\(s.nights) nights"), \(s.beds.count == 1 ? "bed" : "beds") \(s.beds.map { "\($0 + 1)" }.formatted(.list(type: .and))). Leave the road by \((sunset(today) - (Trail.minutes(to: s.place.km) + 30) * 60).formatted(date: .omitted, time: .shortened)) to arrive in daylight.").foregroundStyle(.secondary).monospacedDigit()
                Button { shown = true } label: { Label("Door code", systemImage: "key").frame(maxWidth: .infinity) }.mainButton().controlSize(.large).padding(.top, 10)
                if s.from != today { Button("Give it back", role: .destructive) { withAnimation { trips.stays.removeAll { $0.id == s.id } } }.frame(maxWidth: .infinity, minHeight: 44) }
            }
            .padding(20)
        }
    }

    /// Close enough for a walk in the Alps in winter or summer.
    private func sunset(_ day: Date) -> Date { let n = Double(Calendar.current.ordinality(of: .day, in: .year, for: day) ?? 1); return day + (18.4 - 2.1 * cos((n + 10) / 365 * 2 * .pi)) * 3600 }

    private func code(_ s: Stay) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(s.place.name).font(.title2.bold()).padding(.top, 34)
            Text(s.code.map(String.init).joined(separator: "\u{2009}")).font(.system(size: big, weight: .bold)).monospacedDigit().minimumScaleFactor(0.5).lineLimit(1).accessibilityLabel("Code \(s.code.map(String.init).joined(separator: ", "))")
            Text("Press the four numbers, then the bell. Pull the door towards you first; it sticks.").font(.title3).fixedSize(horizontal: false, vertical: true)
            Text("Kept on this iPhone. It shows without a signal.").foregroundStyle(.secondary).padding(.top, 4)
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading).presentationDetents([.height(340), .large]).presentationBackground(.thickMaterial).presentationDragIndicator(.visible)
    }
}
