import SwiftUI

// MARK: The part. Copy from here.

/// Rows that are picked up by their grip, tilt with the hand, and fall into place while the others make room.
///
///     LiftStack($songs, name: \.title) { song, lifted in
///         Text(song.title).padding().frame(maxWidth: .infinity, alignment: .leading).background(.white)
///     }
///
/// Leave 48 points free at the right end of each row for the grip. Put it in a `ScrollView`; inside a plain settings list, use the system's `onMove` instead.
/// VoiceOver needs no dragging: every row says its place and offers "Move up", "Move down" and "Move to the top".
struct LiftStack<Item: Identifiable, Row: View>: View {
    @Binding var items: [Item]
    let name: (Item) -> String
    let spacing: Double
    let row: (Item, Bool) -> Row
    @State private var held: Item.ID?
    @State private var pull: CGSize
    @State private var falling = false
    @State private var landed = 0
    @State private var tall: [Item.ID: Double] = [:]
    @GestureState private var touching = false
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ items: Binding<[Item]>, name: @escaping (Item) -> String, spacing: Double = 8, held: Item.ID? = nil, pull: CGSize = .zero, @ViewBuilder row: @escaping (Item, Bool) -> Row) {
        _items = items; self.name = name; self.spacing = spacing; self.row = row; _held = State(initialValue: held); _pull = State(initialValue: pull)
    }

    var body: some View {
        let from = items.firstIndex { $0.id == held }, to = from.map { goal($0) }
        VStack(spacing: spacing) {
            ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
                let mine = held == item.id, up = mine && !falling
                row(item, up)
                    .overlay(alignment: .trailing) { grip(item) }
                    .onGeometryChange(for: Double.self) { $0.size.height } action: { tall[item.id] = $0 }
                    .scaleEffect(up && !calm ? 1.035 : 1).rotationEffect(.degrees(up && !calm ? tilt : 0))
                    .shadow(color: .black.opacity(up ? 0.38 : 0), radius: up ? 16 : 0, y: up ? 12 : 0)
                    .offset(x: mine ? pull.width * 0.25 : 0, y: shift(i, from, to))
                    .animation(mine ? nil : calm ? .easeInOut(duration: 0.15) : .snappy(duration: 0.28), value: to)
                    .zIndex(mine ? 1 : 0)
                    .accessibilityElement(children: .combine).accessibilityValue("\(i + 1) of \(items.count)")
                    .accessibilityActions {
                        if i > 0 { Button("Move up") { move(i, i - 1) }; Button("Move to the top") { move(i, 0) } }
                        if i < items.count - 1 { Button("Move down") { move(i, i + 1) } }
                    }
            }
        }
        .onChange(of: touching) { if !touching { drop() } }
        .sensoryFeedback(.impact(weight: .medium), trigger: held) { $1 != nil }.sensoryFeedback(.selection, trigger: to) { $0 != nil && $1 != nil }.sensoryFeedback(.impact(flexibility: .solid), trigger: landed)
    }

    private var tilt: Double { max(-4, min(4, pull.width / 30)) }

    private func grip(_ item: Item) -> some View {
        Image(systemName: "line.3.horizontal").font(.body.weight(.semibold)).opacity(0.45).frame(width: 48).frame(minHeight: 44, maxHeight: .infinity).contentShape(.rect)
            .highPriorityGesture(DragGesture(minimumDistance: 0, coordinateSpace: .global)
                .updating($touching) { _, state, _ in state = true }
                .onChanged { hand in
                    guard !falling else { return }
                    if held == nil { withAnimation(calm ? nil : .snappy(duration: 0.2)) { held = item.id } }
                    if held == item.id { pull = hand.translation }
                })
            .accessibilityHidden(true)
    }

    /// The place the held row would fall into now.
    private func goal(_ from: Int) -> Int {
        var at = from, way = 0.0
        if pull.height > 0 { while at + 1 < items.count, pull.height > way + step(at + 1) / 2 { at += 1; way += step(at) } } else { while at > 0, -pull.height > way + step(at - 1) / 2 { at -= 1; way += step(at) } }
        return at
    }
    private func step(_ i: Int) -> Double { (tall[items[i].id] ?? 60) + spacing }
    private func way(_ from: Int, _ to: Int) -> Double { to > from ? ((from + 1)...to).reduce(0) { $0 + step($1) } : to < from ? -(to..<from).reduce(0) { $0 + step($1) } : 0 }

    private func shift(_ i: Int, _ from: Int?, _ to: Int?) -> Double {
        guard let from, let to else { return 0 }
        if i == from { return pull.height }
        if from < to, i > from, i <= to { return -step(from) }
        if to < from, i >= to, i < from { return step(from) }
        return 0
    }

    private func drop() {
        guard let from = items.firstIndex(where: { $0.id == held }), !falling else { return }
        let to = goal(from), rest = way(from, to)
        landed += 1
        if calm { settle(from, to); return }
        withAnimation(.spring(duration: 0.34, bounce: 0.22)) { falling = true; pull = CGSize(width: 0, height: rest) } completion: { settle(from, to) }
    }
    /// The rows already stand where they belong, so the list may change without anybody seeing it.
    private func settle(_ from: Int, _ to: Int) {
        var quiet = Transaction(); quiet.disablesAnimations = true
        withTransaction(quiet) { if from != to { items.insert(items.remove(at: from), at: to) }; held = nil; pull = .zero; falling = false }
    }
    private func move(_ from: Int, _ to: Int) {
        let word = name(items[from])
        withAnimation(calm ? nil : .snappy) { items.insert(items.remove(at: from), at: to) }
        AccessibilityNotification.Announcement("\(word), now \(to + 1) of \(items.count)").post()
    }
}

// MARK: In use

private nonisolated struct E4Song: Identifiable { let id: String, key: String, seconds: Int; var retune = false }

/// The set list on the stage floor: strips of tape, moved about until the last minute.
struct E4Demo: View {
    @State private var songs = [
        E4Song(id: "Low water", key: "G", seconds: 221), E4Song(id: "Kitchen radio", key: "D", seconds: 187), E4Song(id: "Eleven stairs", key: "A minor", seconds: 254),
        E4Song(id: "Paper boat", key: "low D", seconds: 302, retune: true), E4Song(id: "Bus to the coast", key: "C", seconds: 198), E4Song(id: "Cold hands", key: "low D", seconds: 236, retune: true), E4Song(id: "Last one home", key: "G", seconds: 341),
    ]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Text("Tonight, small hall").font(.largeTitle.weight(.heavy)).fontWidth(.condensed).foregroundStyle(.white).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
                LiftStack($songs, name: \.id, held: Ask.state == "lift" ? "Kitchen radio" : nil, pull: Ask.state == "lift" ? CGSize(width: 54, height: 118) : .zero) { song, lifted in
                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        Text(song.id).font(.title2.weight(.heavy)).fontWidth(.condensed).fixedSize(horizontal: false, vertical: true)
                        Spacer(minLength: 0)
                        Text(song.key).font(.body.weight(.medium))
                    }
                    .foregroundStyle(.black).padding(.leading, 20).padding(.trailing, 54).padding(.vertical, 13)
                    .background(song.retune ? Color(red: 0.98, green: 0.80, blue: 0.18) : Color(red: 0.94, green: 0.94, blue: 0.91), in: E4Tape(seed: song.seconds))
                    .rotationEffect(.degrees(lifted ? 0 : Double(song.seconds % 7 - 3) * 0.16))
                }
                .environment(\.colorScheme, .light)
                Text("\(songs.reduce(0) { $0 + $1.seconds } / 60 + songs.count) minutes with breaks. Yellow means the guitar is tuned down, so keep those two together.").font(.callout).foregroundStyle(.white.opacity(0.78)).fixedSize(horizontal: false, vertical: true)
            }
            .padding(.horizontal, 20).padding(.vertical, 12)
        }
        .navigationTitle("Set list").toolbarTitleDisplayMode(.inline)
        .background { E4Floor().ignoresSafeArea() }
        .environment(\.colorScheme, .dark)
    }
}

/// A strip torn by hand at both ends.
private nonisolated struct E4Tape: Shape {
    let seed: Int
    func path(in box: CGRect) -> Path {
        let teeth = 9, h = box.height / Double(teeth)
        func bite(_ i: Int, _ end: Double) -> Double { 5.5 * abs(sin(Double(seed + i * 37) * 1.7 + end)) }
        var p = Path(); p.move(to: CGPoint(x: box.minX + bite(0, 0), y: box.minY))
        for i in 0...teeth { p.addLine(to: CGPoint(x: box.maxX - bite(i, 2), y: box.minY + h * Double(i))) }
        for i in (0...teeth).reversed() { p.addLine(to: CGPoint(x: box.minX + bite(i, 0), y: box.minY + h * Double(i))) }
        p.closeSubpath(); return p
    }
}

/// Black boards with the scuffs of a hundred evenings.
private struct E4Floor: View {
    var body: some View {
        Canvas { space, size in
            space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(Color(red: 0.085, green: 0.085, blue: 0.095)))
            for i in 0..<6 { let x = size.width * Double(i) / 5; space.fill(Path(CGRect(x: x - 1, y: 0, width: 2, height: size.height)), with: .color(.black)) }
            for i in 0..<34 {
                let n = Double(i), x = size.width * abs(sin(n * 5.1)), y = size.height * abs(cos(n * 2.3)), long = 14 + 40 * abs(sin(n)), turn = n * 1.9
                space.stroke(Path { $0.move(to: CGPoint(x: x, y: y)); $0.addLine(to: CGPoint(x: x + cos(turn) * long, y: y + sin(turn) * long)) }, with: .color(.white.opacity(0.05)), lineWidth: 1.2)
            }
        }
        .accessibilityHidden(true)
    }
}
