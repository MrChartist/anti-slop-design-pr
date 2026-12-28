import SwiftUI

// MARK: The part. Copy from here.

/// A wall of pictures that is one thing from far to near. Pinch, and every picture travels from its place in the year to its place in the day; the one under your fingers stays under them.
///
///     PinchGrid(pictures, near: $near, first: $first) { picture, near in Image(picture.file).resizable().scaledToFill() }
///
/// `near` runs over `columns`: 0 is the most columns. It stops at whole steps and passes through everything between. `first` tells which picture is at the top, for a title.
/// Pressing a picture goes one step nearer. VoiceOver reads the pictures in order; give it two buttons that change `near`, as in the example below. With reduced motion the steps change without travel.
struct PinchGrid<Item: Identifiable, Tile: View>: View {
    let items: [Item]
    @Binding var near: Double
    @Binding var first: Int
    let columns: [Int]
    let name: (Item) -> String
    let tile: (Item, Double) -> Tile
    @State private var spot = ScrollPosition()
    @State private var top = 0.0
    @State private var room = CGSize(width: 393, height: 700)
    @State private var grip: Grip?
    @Environment(\.accessibilityReduceMotion) private var calm
    private struct Grip { let near: Double, item: Int, y: Double }

    init(_ items: [Item], near: Binding<Double>, first: Binding<Int>, columns: [Int] = [9, 5, 3, 1], name: @escaping (Item) -> String, @ViewBuilder tile: @escaping (Item, Double) -> Tile) {
        self.items = items; _near = near; _first = first; self.columns = columns; self.name = name; self.tile = tile
    }

    var body: some View {
        ScrollView {
            BetweenGrids(near: near, columns: columns) {
                ForEach(Array(items.enumerated()), id: \.element.id) { i, item in
                    Button { if near < Double(columns.count - 1) { step(1, at: i, y: room.height * 0.35) } } label: { Color.clear.overlay { tile(item, near) }.clipped().contentShape(.rect) }
                        .buttonStyle(.plain).accessibilityLabel(name(item))
                }
            }
        }
        .scrollPosition($spot)
        .onGeometryChange(for: CGSize.self) { $0.size } action: { room = $0 }
        .onScrollGeometryChange(for: Double.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, y in top = y; tell() }
        .onChange(of: near) { tell() }
        .simultaneousGesture(MagnifyGesture(minimumScaleDelta: 0.02).onChanged { pinch in
            if grip == nil { grip = Grip(near: near, item: item(at: pinch.startLocation), y: Double(pinch.startLocation.y)) }
            guard let grip else { return }
            let grown: Double = log2(max(0.05, Double(pinch.magnification))) * 1.15
            near = min(Double(columns.count - 1), max(0, grip.near + grown)); hold(grip.item, grip.y)
        }.onEnded { pinch in
            guard let old = grip else { return }; grip = nil
            let swing: Double = min(0.5, max(-0.5, Double(pinch.velocity) * 0.06)), goal = (near + swing).rounded(), to = min(Double(columns.count - 1), max(0, goal))
            withAnimation(calm ? nil : .spring(duration: 0.42, bounce: 0.12)) { near = to; hold(old.item, old.y) }
        })
        .sensoryFeedback(.impact(weight: .light), trigger: Int(near.rounded()))
    }

    private func step(_ by: Double, at i: Int, y: Double) { withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.1)) { near = min(Double(columns.count - 1), max(0, near.rounded() + by)); hold(i, y) } }
    private func hold(_ i: Int, _ y: Double) { let box = BetweenGrids.place(i, near, columns, room.width); spot.scrollTo(y: max(0, box.midY - y)) }
    private func item(at p: CGPoint) -> Int {
        let y = top + p.y
        return items.indices.min { a, b in let one = BetweenGrids.place(a, near, columns, room.width), two = BetweenGrids.place(b, near, columns, room.width); return hypot(one.midX - p.x, one.midY - y) < hypot(two.midX - p.x, two.midY - y) } ?? 0
    }
    private func tell() {
        let n = columns[Int(near.rounded())], side = Double(room.width) / Double(n)
        let row = Int((top / side + 0.5).rounded(.down)), at = min(max(0, items.count - 1), max(0, row * n))
        if first != at { first = at }
    }
}

/// Lays everything out for a value between two numbers of columns: each picture is on its way from the one place to the other.
nonisolated struct BetweenGrids: Layout {
    var near: Double
    let columns: [Int]
    var animatableData: Double { get { near } set { near = newValue } }

    static func place(_ i: Int, _ near: Double, _ columns: [Int], _ wide: Double) -> CGRect {
        let last = Double(columns.count - 1), n = min(last, max(0, near)), low = Int(n.rounded(.down)), high = min(columns.count - 1, low + 1), t = CGFloat(n - Double(low))
        let a = cell(i, columns[low], wide), b = cell(i, columns[high], wide)
        return CGRect(x: a.minX + (b.minX - a.minX) * t, y: a.minY + (b.minY - a.minY) * t, width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t)
    }
    private static func cell(_ i: Int, _ n: Int, _ wide: Double) -> CGRect {
        let gap = n > 6 ? 1.0 : 2.0, side = (wide - gap * Double(n - 1)) / Double(n)
        return CGRect(x: Double(i % n) * (side + gap), y: Double(i / n) * (side + gap), width: side, height: side)
    }
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let wide = Double(proposal.width ?? 393)
        return CGSize(width: wide, height: subviews.isEmpty ? 0 : Double(BetweenGrids.place(subviews.count - 1, near, columns, wide).maxY))
    }
    func placeSubviews(in box: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for (i, view) in subviews.enumerated() { let r = BetweenGrids.place(i, near, columns, Double(box.width)); view.place(at: CGPoint(x: box.minX + r.minX, y: box.minY + r.minY), proposal: ProposedViewSize(r.size)) }
    }
}

// MARK: In use

private nonisolated struct F6Picture: Identifiable { let id: Int, file: String, day: Date, name: String }

/// A year outdoors.
struct F6Demo: View {
    private static let starts: [String: Double] = ["year": 0, "between": 1.45, "week": 2, "day": 3]
    @State private var near: Double = starts[Ask.state ?? ""] ?? 1
    @State private var first = 0
    private static let names = ["place-19": "Low water", "high": "The upper hut", "fern": "Fern by the spring", "lake": "Before the rain", "barn": "Hay barn", "poppies": "Behind the station", "agave": "Agave house", "wood": "Light in the kitchen", "place-12": "The arch", "shore": "First swim", "bread": "First loaves", "banana": "The office plant", "soup": "Lentils, again", "jelly": "Aquarium", "buns": "Café by the bridge"]
    private static let order = ["wood", "high", "soup", "place-19", "buns", "lake", "fern", "barn", "bread", "high", "agave", "place-12", "jelly", "shore", "poppies", "lake", "banana", "place-19", "fern", "poppies", "shore", "barn", "place-12"]
    private let pictures: [F6Picture] = (0..<108).map { i in let f = F6Demo.order[(i * 7 + i / 23) % F6Demo.order.count]; return F6Picture(id: i, file: f, day: currentTime().addingTimeInterval(-86400 * Double(i) * 3.3), name: F6Demo.names[f] ?? "") }

    var body: some View {
        PinchGrid(pictures, near: $near, first: $first, name: { "\($0.name), \($0.day.formatted(date: .abbreviated, time: .omitted))" }) { p, near in
            Color.clear.overlay { F6Tile(file: "\(p.file).webp", turn: p.id, large: near > 2.2) }.clipped()
                .overlay(alignment: .bottomLeading) {
                    if near > 2.5 { VStack(alignment: .leading, spacing: 0) { Text(p.name).font(.title2.bold()); Text(p.day, format: .dateTime.weekday(.wide).day().month(.wide)).font(.body) }.foregroundStyle(.white).padding(16).padding(.top, 50).frame(maxWidth: .infinity, alignment: .leading).background { LinearGradient(colors: [.clear, .black.opacity(0.7)], startPoint: .top, endPoint: .bottom) }.opacity((near - 2.5) * 2) }
                }
        }
        .navigationTitle(title).toolbarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .bottomBar) {
                Button("Further away", systemImage: "minus.magnifyingglass") { go(-1) }.disabled(near <= 0)
                Text(["Year", "Months", "Weeks", "Days"][Int(near.rounded())]).font(.headline).frame(minWidth: 84)
                Button("Nearer", systemImage: "plus.magnifyingglass") { go(1) }.disabled(near >= 3)
            }
        }
    }
    private var title: String { let style: Date.FormatStyle = near > 0.5 ? .dateTime.month(.wide).year() : .dateTime.year(); return pictures[first].day.formatted(style) }
    private func go(_ by: Double) { withAnimation(.spring(duration: 0.5, bounce: 0.1)) { near = min(3, max(0, near.rounded() + by)) } }
}

/// Small pictures come from small copies, so that a hundred of them cost little.
private struct F6Tile: View {
    let file: String, turn: Int, large: Bool
    private static let small = NSCache<NSString, UIImage>()
    var body: some View {
        let part = UnitPoint(x: Double(turn * 5 % 11) / 10, y: Double(turn * 3 % 7) / 6)
        Group { if large { Photo(file).scaledToFill() } else if let copy = F6Tile.copy(file) { Image(uiImage: copy).resizable().scaledToFill() } }.scaleEffect(turn % 3 == 0 ? 1 : 1.5, anchor: part)
    }
    private static func copy(_ file: String) -> UIImage? {
        if let old = small.object(forKey: file as NSString) { return old }
        guard let full = Photo.read(file) else { return nil }
        let k = 420 / max(full.size.width, full.size.height); guard let new = full.preparingThumbnail(of: CGSize(width: full.size.width * k, height: full.size.height * k)) else { return full }
        small.setObject(new, forKey: file as NSString); return new
    }
}
