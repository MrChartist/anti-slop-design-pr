import SwiftUI

/// Seven days as seven lines of water. The first sentence says which one to take.
struct WeekView: View {
    @Environment(Store.self) private var store
    @AppStorage("unit") private var unit = Unit.metres

    struct Walk { let day: Date; let low: Beach.Turn; let from: Date; let to: Date }

    var body: some View {
        let days = (0..<7).map { Calendar.current.date(byAdding: .day, value: $0, to: currentTime().startOfDay)! }, walks = days.map(walk), best = walks.compactMap { $0 }.max { $0.to.timeIntervalSince($0.from) < $1.to.timeIntervalSince($1.from) }
        NavigationStack {
            List {
                if let best {
                    Section {
                        VStack(alignment: .leading, spacing: 6) {
                            Text("Go on \(name(best.day))").font(.largeTitle.bold()).tracking(-0.5)
                            Text("\(mark.name) is dry from \(best.from.clock) to \(best.to.clock), all of it in daylight.").font(.body).foregroundStyle(.secondary)
                        }
                        .listRowBackground(Color.clear).listRowInsets(EdgeInsets(top: 0, leading: 4, bottom: 8, trailing: 4))
                        .accessibilityElement(children: .combine)
                    }
                }
                Section {
                    ForEach(Array(zip(days, walks)), id: \.0) { day, walk in
                        Button { store.chosen = walk?.low.date ?? day + 43200; store.tab = .today } label: { row(day, walk, best: walk?.day == best?.day) }.tint(.primary)
                    }
                } footer: { Text("The bright part of each line is daylight. The dotted line is \(mark.name.lowercasedFirst): below it you can cross.") }
            }
            .navigationTitle("Week").toolbarTitleDisplayMode(.inline)
        }
    }

    private var mark: Mark { let m = store.beach.marks; return m.count > 2 ? m[1] : m[0] }

    private func name(_ day: Date) -> String { day == currentTime().startOfDay ? "today" : day.formatted(.dateTime.weekday(.wide)) }

    private func row(_ day: Date, _ walk: Walk?, best: Bool) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .firstTextBaseline) { title(day, best); Spacer(); said(walk) }
                VStack(alignment: .leading, spacing: 2) { title(day, best); said(walk) }
            }
            DayLine(beach: store.beach, day: day, ink: .tide, dry: mark.height).frame(height: 46)
        }
        .padding(.vertical, 4)
        .accessibilityElement(children: .combine)
        .accessibilityHint("Shows this day")
    }

    private func title(_ day: Date, _ best: Bool) -> some View { Text(name(day).capitalizedFirst).font(best ? .headline : .body) }

    private func said(_ walk: Walk?) -> some View {
        Text(walk.map { "Dry \($0.from.clock) to \($0.to.clock)" } ?? "Not in daylight").font(.subheadline).monospacedDigit().foregroundStyle(.secondary)
    }

    /// The longest dry stretch of the day that lies in daylight.
    private func walk(_ day: Date) -> Walk? {
        let place = store.beach, height = mark.height
        return place.turns(from: day, to: day + 86400).filter { !$0.high && $0.level < height }.compactMap { low in
            var from = low.date, to = low.date
            while place.level(from - 300) < height, from > day { from -= 300 }
            while place.level(to + 300) < height { to += 300 }
            while place.sun(from) < 0, from < to { from += 300 }
            while place.sun(to) < 0, to > from { to -= 300 }
            return to.timeIntervalSince(from) > 1800 ? Walk(day: day, low: low, from: from, to: to) : nil
        }
        .max { $0.to.timeIntervalSince($0.from) < $1.to.timeIntervalSince($1.from) }
    }
}

nonisolated extension String {
    var capitalizedFirst: String { prefix(1).uppercased() + dropFirst() }
    var lowercasedFirst: String { prefix(1).lowercased() + dropFirst() }
}
