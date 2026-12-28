import Charts
import SwiftUI

// MARK: The part. Copy from here.

nonisolated struct DayValue: Identifiable, Hashable { let day: Date, value: Double; var id: Date { day } }

/// A line to put a finger on. One finger shows a day; two fingers show what changed between two days. The words above the line change, so no bubble covers it.
///
///     HoldLine(days: temperatures, unit: "°", rest: "in the lake today")
///
/// VoiceOver reads the chart with Apple's own audio graph.
struct HoldLine: View {
    let days: [DayValue]
    let unit: String
    var tint = Color.accentColor
    let rest: String
    @State private var one: Date?
    @State private var two: ClosedRange<Date>?

    init(days: [DayValue], unit: String, tint: Color = .accentColor, rest: String, one: Date? = nil, two: ClosedRange<Date>? = nil) { self.days = days; self.unit = unit; self.tint = tint; self.rest = rest; _one = State(initialValue: one); _two = State(initialValue: two) }

    var body: some View {
        let picked = one.flatMap(near), ends = two.flatMap { r in near(r.lowerBound).flatMap { a in near(r.upperBound).map { (a, $0) } } }
        VStack(alignment: .leading, spacing: 18) {
            VStack(alignment: .leading, spacing: 2) {
                Text(big(picked, ends)).font(.system(.largeTitle, weight: .bold)).fontWidth(.condensed).monospacedDigit().contentTransition(.numericText())
                Text(small(picked, ends)).font(.title3).foregroundStyle(.secondary)
            }
            .animation(.snappy(duration: 0.2), value: picked)
            Chart {
                ForEach(days) { d in LineMark(x: .value("Day", d.day), y: .value("Value", d.value)).interpolationMethod(.monotone).lineStyle(StrokeStyle(lineWidth: 3, lineCap: .round)).foregroundStyle(tint.opacity(ends == nil ? 1 : 0.35)) }
                if let ends { ForEach(days.filter { $0.day >= ends.0.day && $0.day <= ends.1.day }) { d in LineMark(x: .value("Day", d.day), y: .value("Value", d.value), series: .value("Part", "between")).interpolationMethod(.monotone).lineStyle(StrokeStyle(lineWidth: 5, lineCap: .round)).foregroundStyle(tint) }; mark(ends.0); mark(ends.1) } else if let picked { mark(picked) }
            }
            .chartXSelection(value: $one).chartXSelection(range: $two)
            .chartYScale(domain: .automatic(includesZero: false))
            .chartXAxis { AxisMarks(values: .stride(by: .month)) { AxisValueLabel(format: .dateTime.month(.abbreviated)) } }
            .chartYAxis { AxisMarks(values: .automatic(desiredCount: 4)) { v in AxisGridLine(); AxisValueLabel { if let n = v.as(Double.self) { Text("\(n.formatted(.number.precision(.fractionLength(0))))\(unit)") } } } }
        }
        .sensoryFeedback(.selection, trigger: picked)
    }

    @ChartContentBuilder private func mark(_ d: DayValue) -> some ChartContent {
        RuleMark(x: .value("Day", d.day)).foregroundStyle(.primary.opacity(0.35)).lineStyle(StrokeStyle(lineWidth: 1))
        PointMark(x: .value("Day", d.day), y: .value("Value", d.value)).symbolSize(150).foregroundStyle(tint)
    }
    private func near(_ t: Date) -> DayValue? { days.min { abs($0.day.timeIntervalSince(t)) < abs($1.day.timeIntervalSince(t)) } }
    private func word(_ v: Double) -> String { v.formatted(.number.precision(.fractionLength(1))) + unit }
    private func big(_ p: DayValue?, _ e: (DayValue, DayValue)?) -> String { if let e { let d = e.1.value - e.0.value; return (d < 0 ? "" : "+") + word(d) }; return word((p ?? days.last)?.value ?? 0) }
    private func small(_ p: DayValue?, _ e: (DayValue, DayValue)?) -> String { let f = Date.FormatStyle.dateTime.day().month(.wide); if let e { return "from \(e.0.day.formatted(f)) to \(e.1.day.formatted(f))" }; return p?.day.formatted(f.weekday(.wide)) ?? rest }
}

// MARK: In use

struct J1Demo: View {
    private static let days: [DayValue] = { let start = Calendar.current.date(from: DateComponents(year: 2026, month: 4, day: 1)) ?? currentTime(); return (0..<184).map { i in let x = Double(i); return DayValue(day: start + x * 86400, value: 13.4 - 6.9 * cos((x + 8) / 184 * 1.9 * .pi) + 0.9 * sin(x / 5.3) + 0.6 * sin(x / 2.1)) } }()
    var body: some View {
        let d = Self.days
        ScrollView {
            VStack(alignment: .leading, spacing: 26) {
                HoldLine(days: d, unit: "°", tint: Color(red: 0.05, green: 0.50, blue: 0.58), rest: "in the lake on the last day of the season", one: Ask.state == "one" ? d[118].day : nil, two: Ask.state == "two" ? d[40].day...d[104].day : nil).frame(height: 400)
                Text("Rest a finger on the line for one day. Put a second one beside it to see what changed between them.").foregroundStyle(.secondary)
            }
            .padding(20)
        }
        .navigationTitle("Water at the jetty").toolbarTitleDisplayMode(.inline)
    }
}
