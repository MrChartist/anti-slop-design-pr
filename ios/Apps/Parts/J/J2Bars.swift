import Charts
import SwiftUI

// MARK: The part. Copy from here.

/// Bars against an aim. What is over the aim is full colour, what is below it is lighter; the words say the rest. Press a bar to read it.
struct AimBars: View {
    struct Bar: Identifiable, Hashable { let name: String, value: Double; var id: String { name } }
    let bars: [Bar]
    let aim: Double?
    var tint = Color.accentColor
    let say: (Bar) -> String
    @State private var picked: String?

    var body: some View {
        Chart {
            ForEach(bars) { b in BarMark(x: .value("When", b.name), y: .value("Hours", b.value), width: .ratio(0.72)).foregroundStyle(tint.opacity((aim.map { b.value >= $0 } ?? true) ? 1 : 0.42)).cornerRadius(5).annotation(position: .top, spacing: 5) { if picked == b.name { Text(say(b)).font(.subheadline.weight(.semibold)).fixedSize() } } }
            if let aim { RuleMark(y: .value("Aim", aim)).lineStyle(StrokeStyle(lineWidth: 1.5, dash: [5, 4])).foregroundStyle(.primary.opacity(0.6)).annotation(position: .topTrailing, spacing: 2) { if picked == nil { Text("Aim").font(.footnote.weight(.semibold)).foregroundStyle(.secondary) } } }
        }
        .chartXSelection(value: $picked).chartYAxis { AxisMarks(values: .automatic(desiredCount: 3)) { AxisGridLine(); AxisValueLabel() } }.sensoryFeedback(.selection, trigger: picked)
    }
}

// MARK: In use

struct J2Demo: View {
    private enum Span: String, CaseIterable { case day = "Day", week = "Week", year = "Year" }
    @State private var span: Span = Ask.state == "day" ? .day : Ask.state == "year" ? .year : .week
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Picker("How long", selection: $span.animation(.smooth)) { ForEach(Span.allCases, id: \.self) { Text($0.rawValue) } }.pickerStyle(.segmented)
                VStack(alignment: .leading, spacing: 3) { Text(head).font(.title.bold()).fixedSize(horizontal: false, vertical: true); Text(line).font(.title3).foregroundStyle(.secondary) }
                AimBars(bars: bars, aim: span == .week ? 1.5 : nil, tint: Color(red: 0.24, green: 0.52, blue: 0.20)) { b in span == .day ? "\(Int(b.value)) min" : "\(b.value.formatted(.number.precision(.fractionLength(1)))) h" }.frame(height: 300)
            }
            .padding(20)
        }
        .navigationTitle("Time outside").toolbarTitleDisplayMode(.inline)
    }
    private var head: String { switch span { case .day: "An hour and ten today"; case .week: "Three days over the aim"; case .year: "June was the best month" } }
    private var line: String { switch span { case .day: "Most of it before nine."; case .week: "Saturday made up for Wednesday."; case .year: "Winter is short on light, not on you." } }
    private var bars: [AimBars.Bar] {
        switch span {
        case .day: zip(["6", "8", "10", "12", "14", "16", "18", "20"], [12.0, 31, 0, 9, 0, 5, 13, 0]).map { AimBars.Bar(name: $0, value: $1) }
        case .week: zip(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], [1.2, 1.6, 0.4, 1.1, 1.3, 3.4, 2.1]).map { AimBars.Bar(name: $0, value: $1) }
        case .year: zip(["J", "F", "M", "A", "Ma", "Jn", "Jl", "Au", "S", "O", "N", "D"], [16.0, 19, 31, 38, 52, 61, 57, 49, 44, 33, 21, 15]).map { AimBars.Bar(name: $0, value: $1) }
        }
    }
}
