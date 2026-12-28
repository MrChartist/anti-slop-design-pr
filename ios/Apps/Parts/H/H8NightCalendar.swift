import SwiftUI

// MARK: The part. Copy from here.

/// A calendar of nights. A night lies between two days, so a stay is drawn from the middle of one day to the middle of another, and one can arrive on the day others leave. Each chosen night shows its moon.
///
///     NightCalendar(from: $arrive, to: $leave, taken: takenNights, today: .now)     // a taken night is the day it begins
///     NightCalendar(from: $day, to: .constant(nil), single: true, today: .now)      // one day
///
/// Every day is a button that says its date and whether it is free. A stay across a taken night is refused in words. Weeks begin where the person's own calendar begins them.
struct NightCalendar: View {
    @Binding var from: Date?
    @Binding var to: Date?
    let taken: Set<Date>, single: Bool, today: Date
    @State private var month: Date
    @State private var note: String?
    @ScaledMetric(relativeTo: .body) private var row = 58.0
    @Environment(\.accessibilityReduceMotion) private var calm
    private let days = Calendar.current

    init(from: Binding<Date?>, to: Binding<Date?>, taken: Set<Date> = [], single: Bool = false, today: Date, note: String? = nil) {
        _from = from; _to = to; self.taken = taken; self.single = single; self.today = Calendar.current.startOfDay(for: today); _note = State(initialValue: note)
        let shown = from.wrappedValue ?? today; _month = State(initialValue: Calendar.current.dateInterval(of: .month, for: shown)?.start ?? shown)
    }

    private var count: Int { days.range(of: .day, in: .month, for: month)?.count ?? 30 }
    private var blank: Int { (days.component(.weekday, from: month) - days.firstWeekday + 7) % 7 }
    private func date(_ day: Int) -> Date { days.date(byAdding: .day, value: day - 1, to: month) ?? month }
    private func before(_ day: Date) -> Date { days.date(byAdding: .day, value: -1, to: day) ?? day }

    var body: some View {
        let high = min(row, 84), nights = 0...count, mine = nights.filter { n in guard let from, let to else { return false }; let d = date(n); return d >= from && d < to }
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text(month.formatted(.dateTime.month(.wide).year())).font(.title3.weight(.semibold)).contentTransition(.opacity).accessibilityAddTraits(.isHeader); Spacer()
                Button("The month before", systemImage: "chevron.left") { go(-1) }.disabled(month <= today).frame(width: 44, height: 44)
                Button("The next month", systemImage: "chevron.right") { go(1) }.frame(width: 44, height: 44)
            }
            .labelStyle(.iconOnly).fontWeight(.semibold)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 7), spacing: 0) {
                ForEach(0..<7, id: \.self) { i in Text(days.veryShortStandaloneWeekdaySymbols[(i + days.firstWeekday - 1) % 7]).font(.footnote.weight(.semibold)).opacity(0.7).accessibilityHidden(true) }
            }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 7), spacing: 0) {
                ForEach(0..<(blank + count), id: \.self) { i in if i < blank { Color.clear.frame(height: high) } else { cell(date(i - blank + 1), i - blank + 1).frame(height: high) } }
            }
            .background { NightBands(taken: nights.filter { taken.contains(date($0)) }, mine: mine, one: single ? from.flatMap { d in (1...count).first { date($0) == d } } : nil, moons: mine.map { Moon.phase(date($0)) }, blank: blank, count: count, high: high) }
            .id(month).transition(.opacity)
            if let note { Label(note, systemImage: "bed.double").font(.subheadline.weight(.medium)).fixedSize(horizontal: false, vertical: true).transition(.opacity) }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility2).sensoryFeedback(.selection, trigger: from).sensoryFeedback(.impact(weight: .medium), trigger: to) { $1 != nil }.sensoryFeedback(.warning, trigger: note) { $1 != nil }
    }

    private func cell(_ day: Date, _ n: Int) -> some View {
        let past = day < today, begins = !past && (single || !taken.contains(day)), ends = !past && !single && !taken.contains(before(day)), edge = day == from || day == to
        return Button { press(day) } label: {
            Text("\(n)").font(edge ? .body.weight(.heavy) : .body).monospacedDigit().opacity(past || !(begins || ends) ? 0.42 : 1).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top).padding(.top, 4).contentShape(.rect)
        }
        .buttonStyle(.plain).disabled(past || !(begins || ends)).accessibilityLabel(day.formatted(.dateTime.weekday(.wide).day().month(.wide))).accessibilityValue(day == from ? single ? "Chosen" : "You arrive" : day == to ? "You leave" : begins ? "Free" : "Taken").accessibilityAddTraits(edge ? .isSelected : [])
    }

    private func go(_ by: Int) { withAnimation(calm ? nil : .smooth(duration: 0.25)) { month = days.date(byAdding: .month, value: by, to: month) ?? month; note = nil } }
    private func press(_ day: Date) {
        withAnimation(calm ? nil : .snappy) {
            note = nil
            if single { from = day; to = nil; return }
            guard let start = from, to == nil, day > start else { if taken.contains(day) { note = "That night is taken. You can only leave on that day." } else { from = day; to = nil }; return }
            var night = start; while night < day { if taken.contains(night) { note = "Somebody sleeps there on \(night.formatted(.dateTime.day().month(.wide)))."; if !taken.contains(day) { from = day }; return }; night = days.date(byAdding: .day, value: 1, to: night) ?? day }
            to = day
        }
    }
}

/// The beds below the figures. Everything is counted in cells: night n runs from the middle of day n to the middle of day n + 1.
private struct NightBands: View {
    let taken: [Int], mine: [Int], one: Int?, moons: [Double], blank: Int, count: Int, high: Double
    var body: some View {
        Canvas { space, size in
            let w: Double = size.width / 7
            for piece in NightBands.pieces(taken, blank, count) {
                let box = NightBands.box(piece, w, high), path = Path(roundedRect: box, cornerRadius: 5); var hatch = space; hatch.clip(to: path)
                for x in stride(from: Double(box.minX) - 24, to: Double(box.maxX), by: 6) { hatch.stroke(Path { $0.move(to: CGPoint(x: x, y: box.maxY)); $0.addLine(to: CGPoint(x: x + box.height, y: box.minY)) }, with: .color(.primary.opacity(0.42)), lineWidth: 1.2) }
            }
            for piece in NightBands.pieces(mine, blank, count) { space.fill(Path(roundedRect: NightBands.box(piece, w, high), cornerRadius: 11), with: .style(.tint)) }
            for (n, phase) in zip(mine, moons) { let p = blank + n - 1, row = p / 7, x: Double = min(6.82, Double(p % 7) + 1) * w; if p >= 0 { let middle = CGPoint(x: x, y: Double(row) * high + high - 17); space.fill(Path(ellipseIn: CGRect(x: middle.x - 6, y: middle.y - 6, width: 12, height: 12)), with: .color(.black.opacity(0.35))); space.fill(Moon.path(middle, 6, phase), with: .color(Color(red: 1, green: 0.96, blue: 0.80))) } }
            if let one { let p = blank + one - 1; space.fill(Path(roundedRect: CGRect(x: (Double(p % 7) + 0.16) * w, y: Double(p / 7) * high + high - 28, width: w * 0.68, height: 22), cornerRadius: 11), with: .style(.tint)) }
        }
        .accessibilityHidden(true)
    }
    nonisolated struct Piece { let row: Int, from: Double, to: Double }
    nonisolated static func box(_ p: Piece, _ w: Double, _ high: Double) -> CGRect { CGRect(x: p.from * w + 1.5, y: Double(p.row) * high + high - 28, width: max(0, (p.to - p.from) * w - 3), height: 22) }
    /// Neighbouring nights make one bed; a bed that runs over the end of a week goes on in the next line.
    nonisolated static func pieces(_ nights: [Int], _ blank: Int, _ count: Int) -> [Piece] {
        var runs: [(Double, Double)] = []
        for n in nights.sorted() { let a = Double(blank + n) - 0.5, b = a + 1; if let last = runs.last, last.1 == a { runs[runs.count - 1].1 = b } else { runs.append((a, b)) } }
        var out: [Piece] = []
        for run in runs { let a = max(Double(blank), run.0), b = min(Double(blank + count), run.1); var row = Int(a / 7); while Double(row * 7) < b { let left = max(a, Double(row * 7)), right = min(b, Double(row * 7 + 7)); if right > left { out.append(Piece(row: row, from: left - Double(row * 7), to: right - Double(row * 7))) }; row += 1 } }
        return out
    }
}

/// The moon on a night: 0 is new, a half is full.
nonisolated enum Moon {
    static func phase(_ day: Date) -> Double { let t = (day.timeIntervalSince1970 + 22 * 3600 - 947_182_440) / 86400 / 29.530588853; return t - t.rounded(.down) }
    static func path(_ middle: CGPoint, _ r: Double, _ phase: Double) -> Path {
        let side: Double = phase < 0.5 ? 1 : -1, inner: Double = cos(phase * 2 * .pi); var p = Path()
        for i in 0...24 { let a: Double = (Double(i) / 24 - 0.5) * .pi, at = CGPoint(x: middle.x + side * r * cos(a), y: middle.y + r * sin(a)); if i == 0 { p.move(to: at) } else { p.addLine(to: at) } }
        for i in 0...24 { let a: Double = (0.5 - Double(i) / 24) * .pi; p.addLine(to: CGPoint(x: middle.x + side * inner * r * cos(a), y: middle.y + r * sin(a))) }
        p.closeSubpath(); return p
    }
    static func says(_ phase: Double) -> String { switch phase { case ..<0.06, 0.94...: "No moon. Bring a torch."; case ..<0.20: "A thin moon in the evening."; case ..<0.32: "Half a moon until midnight."; case ..<0.45: "A bright moon for most of the night."; case ..<0.56: "Full moon. You can walk without a torch."; case ..<0.70: "A bright moon, late in the evening."; case ..<0.82: "Half a moon after midnight."; default: "A thin moon before dawn." } }
}

// MARK: In use

/// The keeper's room in a lighthouse, and the boat that goes there.
struct H8Demo: View {
    @State private var from: Date?
    @State private var to: Date?
    @State private var boat: Date?
    @State private var one = Ask.state == "one"
    @State private var asked = false
    @Environment(\.colorScheme) private var scheme
    private let taken: Set<Date>

    init() {
        let start = Calendar.current.dateInterval(of: .month, for: currentTime() + 32 * 86400)?.start ?? currentTime()
        func day(_ n: Int) -> Date { Calendar.current.date(byAdding: .day, value: n - 1, to: start) ?? start }
        taken = Set([3, 4, 14, 15, 16, 17, 18, 26, 27].map(day)); _boat = State(initialValue: day(19))
        _from = State(initialValue: day(Ask.state == "taken" ? 12 : 19)); _to = State(initialValue: Ask.state == "taken" || Ask.state == "start" ? nil : day(22)); sample = day(14)
    }
    private let sample: Date

    var body: some View {
        let dark = scheme == .dark
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(title).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                    Text(second).font(.title3).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                }
                if one { NightCalendar(from: $boat, to: .constant(nil), single: true, today: currentTime()) } else {
                    NightCalendar(from: $from, to: $to, taken: taken, today: currentTime(), note: Ask.state == "taken" ? "Somebody sleeps there on \(sample.formatted(.dateTime.day().month(.wide)))." : nil)
                }
                Button { asked = true } label: { Text(asked ? "Noted in this sample only" : one ? "Take this boat" : "Ask for these nights").font(.headline).frame(maxWidth: .infinity, minHeight: 34) }.buttonStyle(.glassProminent).controlSize(.large).disabled(asked || (one ? boat == nil : to == nil))
            }
            .padding(24)
        }
        .background(dark ? Color(red: 0.03, green: 0.06, blue: 0.13) : Color(red: 0.83, green: 0.88, blue: 0.93)).tint(dark ? Color(red: 0.30, green: 0.46, blue: 0.80) : Color(red: 0.09, green: 0.17, blue: 0.40)).onChange(of: from) { asked = false }.onChange(of: boat) { asked = false }
        .toolbar { Menu("What to choose", systemImage: "calendar") { Picker("What to choose", selection: $one) { Text("Nights in the keeper's room").tag(false); Text("A day for the boat").tag(true) } } }
    }

    private var many: Int { guard let from, let to else { return 0 }; return Calendar.current.dateComponents([.day], from: from, to: to).day ?? 0 }
    private var title: String { one ? "The boat goes at nine" : many > 0 ? "\(many == 1 ? "One night" : "\(many) nights") in the keeper's room" : "And when do you leave?" }
    private var second: String {
        if one { return boat.map { "On \($0.formatted(.dateTime.weekday(.wide).day().month(.wide))), if the sea lets it." } ?? "Choose a day." }
        guard let from, let to else { return "Press the day you go home." }
        return "\(from.formatted(.dateTime.day().month())) to \(to.formatted(.dateTime.day().month())). \(Moon.says(Moon.phase(from + Double(many / 2) * 86400)))"
    }
}
