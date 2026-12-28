import SwiftUI

// MARK: The part. Copy from here.

/// A year in dots: a week is a row, and a day with the thing in it is a full dot. There is no broken streak, only days.
struct YearDots: View {
    let done: Set<Int>
    let today: Int
    var tint = Color.accentColor
    @Binding var picked: Int?

    var body: some View {
        GeometryReader { room in
            let columns = 18, step = room.size.width / Double(columns)
            Canvas { space, size in
                for d in 1...365 {
                    let i = d - 1, c = CGPoint(x: (Double(i % columns) + 0.5) * step, y: (Double(i / columns) + 0.5) * step), full = done.contains(d), r = step * (full ? 0.40 : 0.16) * (picked == d ? 1.2 : 1), box = CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)
                    space.fill(Path(ellipseIn: box), with: .color(full ? tint : .primary.opacity(d > today ? 0.10 : 0.30)))
                    if d == today { let q = step * 0.47; space.stroke(Path(ellipseIn: CGRect(x: c.x - q, y: c.y - q, width: 2 * q, height: 2 * q)), with: .color(.primary), lineWidth: 1.6) }
                }
            }
            .contentShape(.rect).gesture(DragGesture(minimumDistance: 0).onChanged { g in let x = Int(g.location.x / step), y = Int(g.location.y / step), d = y * columns + x + 1; if (1...today).contains(d), x < columns { picked = d } })
        }
        .aspectRatio(18.0 / 21.0, contentMode: .fit).sensoryFeedback(.selection, trigger: picked)
        .accessibilityElement().accessibilityLabel("\(done.count) of \(today) days")
    }
}

// MARK: In use

struct J4Demo: View {
    @State private var picked: Int? = Ask.state == "day" ? 203 : nil
    private static let done: Set<Int> = Set((1...361).filter { d in let warm = sin((Double(d) - 95) / 365 * 2 * .pi) * 0.42 + 0.34; return abs(sin(Double(d) * 12.9898) * 43758.5453).truncatingRemainder(dividingBy: 1) < warm })
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                VStack(alignment: .leading, spacing: 4) { Text(head).font(.largeTitle.bold()).tracking(-0.5).contentTransition(.numericText()); Text(line).font(.title3).foregroundStyle(.secondary) }.animation(.snappy(duration: 0.2), value: picked)
                YearDots(done: Self.done, today: 362, tint: Color(red: 0.03, green: 0.42, blue: 0.56), picked: $picked)
            }
            .padding(20)
        }
        .navigationTitle("In the sea").toolbarTitleDisplayMode(.inline)
    }
    private var head: String { guard let picked, let d = date(picked) else { return "\(Self.done.count) days in the water" }; return d.formatted(.dateTime.day().month(.wide)) }
    private var line: String { guard let picked else { return "The winter was quiet. It always is." }; return Self.done.contains(picked) ? "You swam." : "You stayed dry." }
    private func date(_ d: Int) -> Date? { Calendar.current.date(from: DateComponents(year: 2026, month: 1, day: d)) }
}
