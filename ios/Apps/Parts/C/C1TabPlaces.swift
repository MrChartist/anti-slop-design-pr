import SwiftUI

// MARK: The part. Copy from here.

/// One place in the tab bar. `finds` puts it apart on the right as the search tab.
struct TabPlace: Identifiable {
    let id: String, symbol: String, tint: Color, news: Int, finds: Bool
    let page: () -> AnyView
    init(_ name: String, symbol: String, tint: Color, news: Int = 0, finds: Bool = false, @ViewBuilder page: @escaping () -> some View) {
        id = name; self.symbol = symbol; self.tint = tint; self.news = news; self.finds = finds; self.page = { AnyView(page()) }
    }
}

/// Apple's own tab bar, with the three things people forget: it gets out of the way when one reads on, a badge goes once its place was seen, and every place can have its own colour.
///
///     TabPlaces(here: $here, places: [
///         TabPlace("Swims", symbol: "water.waves", tint: .teal) { SwimsView() },
///         TabPlace("Find", symbol: "magnifyingglass", tint: .teal, finds: true) { FindView() }])
///
/// More than five places are cut off on purpose. VoiceOver, large text and reduced motion are looked after by the system bar.
struct TabPlaces: View {
    @Binding var here: String
    let places: [TabPlace]
    @State private var seen: Set<String> = []

    var body: some View {
        let shown = Array(places.prefix(5))
        TabView(selection: $here) {
            ForEach(shown) { p in
                Tab(p.id, systemImage: p.symbol, value: p.id, role: p.finds ? .search : nil) { p.page() }
                    .badge(seen.contains(p.id) ? 0 : p.news)
            }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
        .tint(shown.first { $0.id == here }?.tint)
        .onChange(of: here) { left, _ in seen.insert(left) }
        .onChange(of: shown.map(\.id)) { _, now in if !now.contains(here), let first = now.first { here = first } }
    }
}

// MARK: In use

/// A club that swims outdoors all winter: where to go in, who comes along, how cold it is.
struct C1Demo: View {
    @Environment(\.dismiss) private var leave
    @State private var here = ["search": "Find", "plans": "Plans"][Ask.state ?? ""] ?? "Swims"
    @State private var many = ["three": 3, "five": 5][Ask.state ?? ""] ?? 4

    var body: some View {
        TabPlaces(here: $here, places: places)
            .toolbarVisibility(.hidden, for: .navigationBar)
    }

    private var places: [TabPlace] {
        let sea = Color(red: 0.0, green: 0.44, blue: 0.50), warm = Color(red: 0.78, green: 0.28, blue: 0.12)
        var all = [TabPlace("Swims", symbol: "water.waves", tint: sea) { C1Swims(many: $many, leave: leave) }]
        if many > 3 { all.append(TabPlace("Cold", symbol: "thermometer.low", tint: sea) { C1Cold() }) }
        all.append(TabPlace("Plans", symbol: "calendar", tint: warm, news: 2) { C1Plans() })
        if many > 4 { all.append(TabPlace("People", symbol: "person.2", tint: warm) { C1People() }) }
        all.append(TabPlace("Find", symbol: "magnifyingglass", tint: sea, finds: true) { C1Find() })
        return all
    }
}

nonisolated private struct C1Water: Identifiable {
    let id: String, picture: String, way: String, degrees: Int
    static let all = [
        C1Water(id: "Under the arch", picture: "place-12.webp", way: "Down 140 steps, then pebbles", degrees: 11),
        C1Water(id: "The far sands", picture: "shore.webp", way: "Flat, and shallow for a long time", degrees: 12),
        C1Water(id: "Black hills beach", picture: "place-19.webp", way: "Over the rocks, wear shoes", degrees: 8),
        C1Water(id: "Boathouse lake", picture: "lake.webp", way: "By ladder from the landing stage", degrees: 5),
    ]
}

private struct C1Swims: View {
    @Binding var many: Int
    let leave: DismissAction
    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(spacing: 3) {
                    ForEach(C1Water.all) { w in
                        Color.clear.frame(height: w.id == C1Water.all[0].id ? 470 : 300).pictureGround(w.picture)
                            .overlay { LinearGradient(colors: [.clear, .black.opacity(0.72)], startPoint: UnitPoint(x: 0.5, y: 0.4), endPoint: .bottom) }
                            .overlay(alignment: .bottomLeading) { words(w) }
                            .accessibilityElement(children: .combine)
                    }
                }
            }
            .ignoresSafeArea(edges: .top).scrollIndicators(.hidden)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { WayOut(leave) }
                ToolbarItem(placement: .topBarTrailing) {
                    Menu("Places in the bar", systemImage: "ellipsis") {
                        Picker("Places in the bar", selection: $many) { Text("Three places").tag(3); Text("Four places").tag(4); Text("Five places").tag(5) }
                    }
                }
            }
        }
    }
    private func words(_ w: C1Water) -> some View {
        HStack(alignment: .lastTextBaseline, spacing: 16) {
            VStack(alignment: .leading, spacing: 2) { Text(w.id).font(.title.bold()).tracking(-0.4); Text(w.way).font(.body) }.fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
            Text("\(w.degrees)°").font(.title.weight(.medium)).monospacedDigit().accessibilityLabel("\(w.degrees) degrees")
        }
        .foregroundStyle(.white).padding(.horizontal, 20).padding(.bottom, 20)
    }
}

private struct C1Cold: View {
    var body: some View {
        NavigationStack {
            List {
                Section { ForEach(C1Water.all.sorted { $0.degrees < $1.degrees }) { w in LabeledContent(w.id) { Text("\(w.degrees)°").monospacedDigit() } } } footer: { Text("Read this morning at seven, one arm deep.") }
                Section("How long is long enough") { Text("About one minute for every degree. Get out while it still feels good.") }
            }
            .navigationTitle("How cold it is")
        }
    }
}

private struct C1Plans: View {
    @State private var coming: Set<String> = []
    private let plans = [("Wednesday, before work", "Boathouse lake, six are coming"), ("Sunday at first light", "Under the arch, bring a torch for the steps"), ("New Year’s Day at noon", "The far sands, soup afterwards")]
    var body: some View {
        NavigationStack {
            List(plans, id: \.0) { plan in
                Toggle(isOn: Binding { coming.contains(plan.0) } set: { on in if on { coming.insert(plan.0) } else { coming.remove(plan.0) } }) {
                    Text(plan.0).font(.headline); Text(plan.1).font(.subheadline).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Who is coming?").sensoryFeedback(.selection, trigger: coming)
        }
    }
}

private struct C1People: View {
    var body: some View {
        NavigationStack {
            List { LabeledContent("Ines", value: "Has the flask"); LabeledContent("Tomasz", value: "Drives, two seats free"); LabeledContent("Wren", value: "New, stay close"); LabeledContent("Ada", value: "Back in March") }
                .navigationTitle("People")
        }
    }
}

private struct C1Find: View {
    @State private var word = ""
    var body: some View {
        let found = C1Water.all.filter { word.isEmpty || ($0.id + " " + $0.way).localizedStandardContains(word) }
        NavigationStack {
            List(found) { w in
                HStack(spacing: 14) {
                    Color.clear.frame(width: 72, height: 54).pictureGround(w.picture).clipShape(.rect(cornerRadius: 8))
                    VStack(alignment: .leading) { Text(w.id).font(.headline); Text(w.way).font(.subheadline).foregroundStyle(.secondary) }
                }
            }
            .listStyle(.plain).overlay { if found.isEmpty { ContentUnavailableView.search(text: word) } }
            .navigationTitle("Find water").searchable(text: $word, prompt: "Sand, steps, ladder")
        }
    }
}
