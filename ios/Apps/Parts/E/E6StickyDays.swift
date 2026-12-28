import SwiftUI

// MARK: The part. Copy from here.

/// A list in days. The date stands in its own column and stays at the top for as long as its day lasts; the next day pushes it out.
///
///     StickyDays(days, column: 86) { day in Text(day.date, format: .dateTime.day()) } rows: { day in ForEach(day.entries) { … } }
///
/// Only the date moves, by itself, so nothing is covered and nothing needs a bar behind it. At the very large text sizes the date goes above its rows and stays there on `ground`.
/// VoiceOver finds every date as a heading.
struct StickyDays<Day: Identifiable, Mark: View, Rows: View>: View {
    let days: [Day]
    let gap: Double
    let ground: Color
    let mark: (Day) -> Mark
    let rows: (Day) -> Rows
    @ScaledMetric private var column: Double
    @State private var top = StickyTop()
    @Environment(\.dynamicTypeSize) private var type

    init(_ days: [Day], column: Double = 86, gap: Double = 34, ground: Color = Color(.systemBackground), @ViewBuilder mark: @escaping (Day) -> Mark, @ViewBuilder rows: @escaping (Day) -> Rows) {
        self.days = days; self.gap = gap; self.ground = ground; self.mark = mark; self.rows = rows; _column = ScaledMetric(wrappedValue: column, relativeTo: .largeTitle)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: gap) {
                ForEach(days) { day in
                    StickyDay(top: top, tall: type.isAccessibilitySize, column: column, ground: ground) { mark(day) } rows: { rows(day) }
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading).coordinateSpace(.named("sticky days"))
        }
        .onScrollGeometryChange(for: Double.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, y in top.y = y }
        .background(ground)
    }
}

/// Read only by the dates, so that scrolling redraws them and nothing else.
@Observable private final class StickyTop { var y = 0.0 }

private struct StickyDay<Mark: View, Rows: View>: View {
    let top: StickyTop
    let tall: Bool
    let column: Double
    let ground: Color
    @ViewBuilder let mark: Mark
    @ViewBuilder let rows: Rows
    @State private var place = CGRect.zero
    @State private var own = 0.0
    /// How far the date has to come down to stay in sight, but never out of its own day.
    private var down: Double { let past: Double = top.y - Double(place.minY), room: Double = max(0, Double(place.height) - own); return min(max(0, past), room) }

    var body: some View {
        let line = tall ? AnyLayout(VStackLayout(alignment: .leading, spacing: 10)) : AnyLayout(HStackLayout(alignment: .top, spacing: 0))
        line {
            mark.accessibilityElement(children: .combine).accessibilityAddTraits(.isHeader)
                .onGeometryChange(for: Double.self) { $0.size.height } action: { own = $0 }
                .frame(width: tall ? nil : CGFloat(column), alignment: .leading).frame(maxWidth: tall ? .infinity : nil, alignment: .leading)
                .background { if tall { ground } }
                .offset(y: down).zIndex(1)
            VStack(alignment: .leading, spacing: 0) { rows }.frame(maxWidth: .infinity, alignment: .leading)
        }
        .onGeometryChange(for: CGRect.self) { $0.frame(in: .named("sticky days")) } action: { place = $0 }
    }
}

// MARK: In use

private nonisolated struct E6Sight: Identifiable { let id: Int, time: String, bird: String, count: Int, note: String }
private nonisolated struct E6Day: Identifiable { let id: Int; let sights: [E6Sight] }

/// Birds at one kitchen window. As many birds sit on the wire as were seen.
struct E6Demo: View {
    @State private var spot = ScrollPosition()
    @ScaledMetric(relativeTo: .largeTitle) private var big = 62.0
    @Environment(\.colorScheme) private var scheme
    private let days: [E6Day] = [
        E6Day(id: 0, sights: [E6Sight(id: 1, time: "8:10", bird: "Great tits", count: 2, note: "Took turns at the feeder."), E6Sight(id: 2, time: "8:45", bird: "House sparrows", count: 7, note: "All at once, all shouting."), E6Sight(id: 3, time: "9:20", bird: "Robin", count: 1, note: "On the watering can again.")]),
        E6Day(id: 1, sights: [E6Sight(id: 4, time: "7:55", bird: "Blackbird", count: 1, note: "Turned over every leaf by the wall."), E6Sight(id: 5, time: "11:30", bird: "Long-tailed tits", count: 6, note: "Gone within a minute."), E6Sight(id: 6, time: "15:05", bird: "Jays", count: 2, note: "Burying something under the pear tree.")]),
        E6Day(id: 2, sights: [E6Sight(id: 7, time: "9:40", bird: "Goldfinches", count: 4, note: "First ones since October.")]),
        E6Day(id: 4, sights: [E6Sight(id: 8, time: "8:20", bird: "Starlings", count: 8, note: "Emptied the feeder."), E6Sight(id: 9, time: "10:00", bird: "Wren", count: 1, note: "Heard long before seen."), E6Sight(id: 10, time: "14:15", bird: "Wood pigeons", count: 2, note: "Too heavy for the feeder, tried anyway.")]),
        E6Day(id: 5, sights: [E6Sight(id: 11, time: "8:05", bird: "Robin", count: 1, note: "Sang in the dark."), E6Sight(id: 12, time: "12:30", bird: "House sparrows", count: 5, note: "Bathing in the saucer.")]),
    ]

    var body: some View {
        let dark = scheme == .dark, ink = dark ? Color(red: 0.86, green: 0.92, blue: 0.97) : Color(red: 0.06, green: 0.17, blue: 0.28)
        StickyDays(days, ground: dark ? Color(red: 0.06, green: 0.12, blue: 0.19) : Color(red: 0.80, green: 0.89, blue: 0.96)) { day in
            let date = currentTime().addingTimeInterval(-86400 * Double(day.id))
            VStack(alignment: .leading, spacing: -6) {
                Text(date, format: .dateTime.day()).font(.system(size: big, weight: .bold)).fontWidth(.compressed).monospacedDigit()
                Text(date, format: .dateTime.weekday(.wide)).font(.subheadline.weight(.medium)).lineLimit(1).minimumScaleFactor(0.7).padding(.trailing, 8)
            }
        } rows: { day in
            ForEach(day.sights) { s in
                VStack(alignment: .leading, spacing: 3) {
                    E6Wire(count: s.count, seed: s.id).padding(.bottom, 7)
                    HStack(alignment: .firstTextBaseline) { Text(s.bird).font(.headline); Spacer(minLength: 8); Text(s.time).font(.subheadline).monospacedDigit() }
                    Text(s.note).font(.body).opacity(0.82).fixedSize(horizontal: false, vertical: true)
                }
                .padding(.bottom, 24).accessibilityElement(children: .ignore).accessibilityLabel("\(s.time), \(s.bird), \(s.count). \(s.note)")
            }
        }
        .foregroundStyle(ink).scrollPosition($spot).contentMargins(.horizontal, 20, for: .scrollContent).contentMargins(.top, 8, for: .scrollContent)
        .navigationTitle("At the window").toolbarTitleDisplayMode(.inline)
        .task { if Ask.state == "scrolled" { try? await Task.sleep(for: .milliseconds(300)); spot.scrollTo(y: 190) } }
    }
}

private struct E6Wire: View {
    let count: Int, seed: Int
    var body: some View {
        HStack(alignment: .bottom, spacing: 3) {
            ForEach(0..<count, id: \.self) { i in
                Image(systemName: "bird.fill").font(.footnote).scaleEffect(x: (i * 5 + seed) % 3 == 0 ? -1 : 1).padding(.leading, Double((i * 7 + seed * 3) % 5) * 1.6)
            }
        }
        .padding(.leading, Double(seed * 13 % 40)).frame(maxWidth: .infinity, minHeight: 18, alignment: .bottomLeading)
        .overlay(alignment: .bottom) { Rectangle().frame(height: 1.2).offset(y: 1) }
        .dynamicTypeSize(...DynamicTypeSize.xxxLarge).accessibilityHidden(true)
    }
}
