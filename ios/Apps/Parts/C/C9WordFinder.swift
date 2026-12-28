import SwiftUI

// MARK: The part. Copy from here.

/// Search over a list, with the parts around it that are usually left out: words to begin with, a picture that answers while one types, and, when nothing fits, the nearest word that does.
///
///     WordFinder(items, name: \.name, word: $word, prompt: "Hinge, glue", begin: ["Hinge", "Rope"]) { found in Plan(lit: found) } row: { ItemRow($0) }
///
/// It uses the system's search field, so it lies at the bottom on a phone and in the bar on a wide screen. Put it into `Tab(role: .search)` and the tab becomes the field. The number of results is announced to VoiceOver.
struct WordFinder<Item: Identifiable, Top: View, Row: View>: View {
    let items: [Item], name: (Item) -> String, prompt: String, begin: [String]
    @Binding var word: String
    @Binding var typing: Bool
    let top: ([Item]) -> Top, row: (Item) -> Row
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ items: [Item], name: @escaping (Item) -> String, word: Binding<String>, typing: Binding<Bool>, prompt: String, begin: [String], @ViewBuilder top: @escaping ([Item]) -> Top, @ViewBuilder row: @escaping (Item) -> Row) {
        self.items = items; self.name = name; _word = word; _typing = typing; self.prompt = prompt; self.begin = begin; self.top = top; self.row = row
    }

    var body: some View {
        let asked = word.trimmingCharacters(in: .whitespaces), found = asked.isEmpty ? [] : items.filter { name($0).localizedStandardContains(asked) }
        let many = found.count
        List {
            top(found).listRowInsets(EdgeInsets(top: 8, leading: 20, bottom: 12, trailing: 20)).listRowSeparator(.hidden).listRowBackground(Color.clear)
            if !asked.isEmpty, found.isEmpty { nothing(asked) } else { ForEach(asked.isEmpty ? items : found) { row($0) } }
        }
        .listStyle(.plain).animation(calm ? nil : .smooth, value: found.map(\.id))
        .searchable(text: $word, isPresented: $typing, prompt: prompt)
        .searchSuggestions { if asked.isEmpty { ForEach(begin, id: \.self) { w in Label(w, systemImage: "magnifyingglass").searchCompletion(w) } } }
        .autocorrectionDisabled()
        .task(id: asked) { guard !asked.isEmpty, (try? await Task.sleep(for: .seconds(0.8))) != nil else { return }; AccessibilityNotification.Announcement("\(many) found").post() }
    }

    private func nothing(_ asked: String) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("There is no “\(asked)” here").font(.title2.bold()).accessibilityAddTraits(.isHeader)
            if let near = Self.nearest(asked, in: items.map(name)) {
                Text("One word comes close.")
                Button { word = near } label: { Label(near, systemImage: "arrow.turn.down.right") }.buttonStyle(.bordered).controlSize(.large)
            } else { Text("Try a shorter word, or say what you want to do with it.") }
        }
        .fixedSize(horizontal: false, vertical: true).padding(.vertical, 12).listRowSeparator(.hidden).listRowBackground(Color.clear)
    }

    /// The name that needs the fewest letters changed, if that is few enough to be a slip of the finger.
    static func nearest(_ word: String, in names: [String]) -> String? {
        let scored = names.map { n in (n, n.split(separator: " ").map { steps(word.lowercased(), $0.lowercased()) }.min() ?? 99) }
        guard let best = scored.min(by: { $0.1 < $1.1 }), best.1 <= max(1, word.count / 3) else { return nil }
        return best.0
    }
    private static func steps(_ a: String, _ b: String) -> Int {
        let a = Array(a), b = Array(b); var row = Array(0...b.count)
        for i in a.indices { var left = row[0]; row[0] = i + 1; for j in b.indices { let up = row[j + 1]; row[j + 1] = min(up + 1, row[j] + 1, left + (a[i] == b[j] ? 0 : 1)); left = up } }
        return row[b.count]
    }
}

// MARK: In use

nonisolated private struct C9Good: Identifiable {
    let id: String, aisle: Int, right: Bool, bay: Int, high: String
    static let all: [C9Good] = [
        C9Good(id: "Door hinge", aisle: 3, right: false, bay: 1, high: "At your knees"), C9Good(id: "Piano hinge", aisle: 3, right: false, bay: 2, high: "Eye level"), C9Good(id: "Gate hinge", aisle: 5, right: true, bay: 0, high: "On the floor"),
        C9Good(id: "Wood glue", aisle: 2, right: true, bay: 3, high: "Eye level"), C9Good(id: "Tile glue", aisle: 6, right: false, bay: 4, high: "On the floor"), C9Good(id: "Hot glue sticks", aisle: 2, right: true, bay: 4, high: "Top shelf"),
        C9Good(id: "Sash rope", aisle: 5, right: false, bay: 3, high: "On the reel, they cut it"), C9Good(id: "Brass screws", aisle: 1, right: false, bay: 2, high: "Second drawer"), C9Good(id: "Wall plugs", aisle: 1, right: true, bay: 2, high: "Eye level"),
        C9Good(id: "Picture hooks", aisle: 1, right: true, bay: 4, high: "Eye level"), C9Good(id: "Sandpaper", aisle: 4, right: false, bay: 1, high: "In the rack"), C9Good(id: "Paint roller", aisle: 4, right: true, bay: 3, high: "Eye level"),
        C9Good(id: "White wall paint", aisle: 4, right: true, bay: 1, high: "On the floor"), C9Good(id: "Tap washer", aisle: 6, right: true, bay: 2, high: "Third drawer"), C9Good(id: "Bicycle oil", aisle: 5, right: true, bay: 4, high: "Top shelf"),
    ]
}

/// A hardware shop. The question is never whether they have it, but where it lies.
struct C9Demo: View {
    @Environment(\.dismiss) private var leave
    @State private var asTab = Ask.state == "tab"
    @State private var tab = Ask.state == "tab" ? 1 : 0
    @State private var word = ["none": "hindge", "words": "", "one": "sash"][Ask.state ?? ""] ?? (Ask.part == "C9" ? "glue" : "")
    @State private var typing = Ask.state == "words"

    var body: some View {
        if asTab {
            TabView(selection: $tab) {
                Tab("The shop", systemImage: "storefront", value: 0) { NavigationStack { C9Shop().toolbar { ToolbarItem(placement: .topBarLeading) { WayOut(leave) }; ToolbarItem(placement: .topBarTrailing) { kind } } } }
                Tab("Find", systemImage: "magnifyingglass", value: 1, role: .search) { NavigationStack { finder.toolbar { ToolbarItem(placement: .topBarLeading) { WayOut(leave) } } } }
            }
            .tint(C9Plan.lamp).toolbarVisibility(.hidden, for: .navigationBar)
        } else { finder.toolbar { ToolbarItem(placement: .topBarTrailing) { kind } }.tint(C9Plan.lamp) }
    }

    private var kind: some View { Menu("Where the search is", systemImage: "ellipsis") { Picker("Where the search is", selection: $asTab) { Text("In the bar").tag(false); Text("As a tab").tag(true) } } }

    private var finder: some View {
        WordFinder(C9Good.all, name: { $0.id }, word: $word, typing: $typing, prompt: "Hinge, glue, rope", begin: ["Hinge", "Glue", "Screws", "Paint"]) { found in C9Plan(lit: found).frame(height: 236) } row: { g in
            LabeledContent { Text("Aisle \(g.aisle)").font(.headline).monospacedDigit().foregroundStyle(.primary) } label: { Text(g.id).font(.headline); Text("\(g.right ? "Right" : "Left") side. \(g.high)") }
        }
        .navigationTitle("Where is it?").toolbarTitleDisplayMode(.inlineLarge)
    }
}

/// The shop from above. Shelves that hold what was asked for are lit, and when only one is left the way to it is drawn from the door.
private struct C9Plan: View {
    let lit: [C9Good]
    static let lamp = Color(red: 0.80, green: 0.34, blue: 0.0)
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        GeometryReader { room in
            let grid = C9Grid(size: room.size), one = lit.count == 1 ? lit.first : nil
            ZStack(alignment: .topLeading) {
                ForEach(1...6, id: \.self) { a in
                    Text("\(a)").font(.footnote.weight(.semibold)).foregroundStyle(lit.contains { $0.aisle == a } ? AnyShapeStyle(.primary) : AnyShapeStyle(.secondary)).position(x: grid.lane(a), y: 9)
                    ForEach(0..<10, id: \.self) { n in
                        let box = grid.shelf(a, right: n > 4, bay: n % 5), on = lit.contains { $0.aisle == a && $0.right == (n > 4) && $0.bay == n % 5 }
                        RoundedRectangle(cornerRadius: 4).fill(on ? AnyShapeStyle(Self.lamp) : AnyShapeStyle(Color.primary.opacity(0.11))).frame(width: box.width, height: box.height).scaleEffect(on ? 1.14 : 1).position(x: box.midX, y: box.midY)
                    }
                }
                C9Way(to: one ?? C9Good.all[0]).trim(from: 0, to: one == nil ? 0 : 1).stroke(Self.lamp, style: StrokeStyle(lineWidth: 3.5, lineCap: .round, lineJoin: .round)).opacity(one == nil ? 0 : 1)
                Label("You are here", systemImage: "figure.stand").font(.footnote.weight(.semibold)).position(x: room.size.width / 2, y: room.size.height - 8)
            }
            .animation(calm ? nil : .smooth(duration: 0.5), value: lit.map(\.id))
        }
        .dynamicTypeSize(...DynamicTypeSize.xxLarge).accessibilityElement().accessibilityLabel(lit.isEmpty ? "Plan of the shop, six aisles" : "Lit on the plan: aisle \(Set(lit.map(\.aisle)).sorted().map(String.init).joined(separator: ", "))")
    }
}

nonisolated private struct C9Grid {
    let size: CGSize
    func lane(_ aisle: Int) -> Double { (Double(aisle) - 0.5) * size.width / 6 }
    func shelf(_ aisle: Int, right: Bool, bay: Int) -> CGRect {
        let cell: Double = size.width / 6, high: Double = (size.height - 66) / 5, x: Double = right ? lane(aisle) + cell * 0.18 : lane(aisle) - cell * 0.46
        return CGRect(x: x, y: 22 + Double(bay) * high, width: cell * 0.28, height: high - 4)
    }
}

/// From the door along the front, up the aisle, to the shelf.
nonisolated private struct C9Way: Shape {
    let to: C9Good
    func path(in r: CGRect) -> Path {
        let grid = C9Grid(size: r.size), box = grid.shelf(to.aisle, right: to.right, bay: to.bay), front: Double = r.height - 34, lane: Double = grid.lane(to.aisle)
        return Path { p in p.move(to: CGPoint(x: r.midX, y: r.height - 20)); p.addLine(to: CGPoint(x: r.midX, y: front)); p.addLine(to: CGPoint(x: lane, y: front)); p.addLine(to: CGPoint(x: lane, y: box.midY)); p.addLine(to: CGPoint(x: to.right ? box.minX : box.maxX, y: box.midY)) }
    }
}

private struct C9Shop: View {
    var body: some View {
        List {
            Section { LabeledContent("Today", value: "Seven until six"); LabeledContent("Keys cut", value: "While you wait"); LabeledContent("Wood sawn", value: "Until four") }
            Section("Bring it back") { Text("Anything unopened, for four weeks. Rope and paint are cut and mixed for you, so those stay yours.") }
        }
        .navigationTitle("The shop")
    }
}
