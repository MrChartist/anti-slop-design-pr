import SwiftUI

// MARK: The part. Copy from here.

/// Groups, the things in them, and one thing in full: three columns on a wide screen, or two. On a phone the columns fold into one, and the list that would be lost becomes a strip of neighbours under the thumb.
///
///     FoldingList("Places", groups: scenes, items: \.places, columns: 3, group: $scene, item: $place) { SceneRow($0) } row: { PlaceRow($0) } small: { Thumbnail($0) } page: { PlacePage($0) }
///
/// Selection, folding and the swipe from the edge are the system's own. Each neighbour is a button with the name you give it in `small`.
struct FoldingList<Group: Identifiable & Hashable, Item: Identifiable & Hashable, Head: View, Row: View, Small: View, Page: View>: View {
    let title: String, groups: [Group], items: (Group) -> [Item], columns: Int
    @Binding var group: Group?
    @Binding var item: Item?
    /// What stands at the top left of the first list, a close button for example.
    let corner: AnyView?
    let head: (Group) -> Head, row: (Item) -> Row, small: (Item) -> Small, page: (Item) -> Page
    @State private var column: NavigationSplitViewColumn
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ title: String, groups: [Group], items: @escaping (Group) -> [Item], columns: Int = 3, group: Binding<Group?>, item: Binding<Item?>, folded: NavigationSplitViewColumn = .sidebar, corner: AnyView? = nil, @ViewBuilder head: @escaping (Group) -> Head, @ViewBuilder row: @escaping (Item) -> Row, @ViewBuilder small: @escaping (Item) -> Small, @ViewBuilder page: @escaping (Item) -> Page) {
        self.title = title; self.groups = groups; self.items = items; self.columns = columns; self.corner = corner; _group = group; _item = item; _column = State(initialValue: folded); self.head = head; self.row = row; self.small = small; self.page = page
    }

    var body: some View {
        if columns > 2 {
            NavigationSplitView(preferredCompactColumn: $column) {
                List(groups, selection: $group) { g in NavigationLink(value: g) { head(g) } }.navigationTitle(title).toolbar { if let corner { ToolbarItem(placement: .topBarLeading) { corner } } }
            } content: {
                if let group { List(items(group), selection: $item) { i in NavigationLink(value: i) { row(i) } }.navigationTitle(Text(verbatim: "")).toolbarTitleDisplayMode(.inline) } else { ContentUnavailableView("Choose a group", systemImage: "sidebar.left") }
            } detail: { detail }
            .navigationSplitViewStyle(.balanced)
        } else {
            NavigationSplitView(preferredCompactColumn: $column) {
                List(selection: $item) { ForEach(groups) { g in Section { ForEach(items(g)) { i in NavigationLink(value: i) { row(i) } } } header: { head(g) } } }.navigationTitle(title).toolbar { if let corner { ToolbarItem(placement: .topBarLeading) { corner } } }
            } detail: { detail }
            .navigationSplitViewStyle(.balanced)
        }
    }

    @ViewBuilder private var detail: some View {
        if let item {
            page(item).id(item.id).transition(.opacity)
                .safeAreaBar(edge: .bottom) { if width == .compact { strip(item) } }
        } else { ContentUnavailableView("Nothing chosen yet", systemImage: "sidebar.left") }
    }

    /// The other things of the same group. The one that is open stands a little taller.
    private func strip(_ now: Item) -> some View {
        let near = groups.first { items($0).contains(now) }.map(items) ?? []
        let row = HStack(spacing: 6) {
            ForEach(near) { i in
                Button { withAnimation(calm ? nil : .smooth) { item = i } } label: { small(i).frame(width: i == now ? 66 : 48, height: 48).clipShape(.rect(cornerRadius: i == now ? 16 : 12)).opacity(i == now ? 1 : 0.72).contentShape(.rect) }
                    .buttonStyle(.plain).accessibilityAddTraits(i == now ? .isSelected : [])
            }
        }
        .padding(8)
        return ViewThatFits(in: .horizontal) { row; ScrollView(.horizontal) { row }.scrollIndicators(.hidden).fixedSize(horizontal: false, vertical: true) }
            .clipShape(.rect(cornerRadius: 24)).glassEffect(.regular, in: .rect(cornerRadius: 24)).padding(.horizontal, 16).padding(.bottom, 6).sensoryFeedback(.selection, trigger: now.id)
    }
}

// MARK: In use

nonisolated private struct C8Place: Identifiable, Hashable { let id: String, picture: String, near: String, light: String, power: String, ask: String }
nonisolated private struct C8Scene: Identifiable, Hashable { let id: String, what: String, places: [C8Place] }

/// Looking for places to film in: scenes, the places that could be right for each, and one place with all one has to know.
struct C8Demo: View {
    @Environment(\.dismiss) private var leave
    @State private var columns = Ask.state == "two" ? 2 : 3
    @State private var scene: C8Scene? = C8Demo.scenes[0]
    @State private var place: C8Place? = Ask.state == "list" || Ask.state == "two" ? nil : C8Demo.scenes[0].places[1]

    private static let scenes = [
        C8Scene(id: "Scene 4", what: "They miss the ferry", places: [
            C8Place(id: "Boathouse lake", picture: "lake.webp", near: "50 min by van", light: "Until three, then the mountain is in the way", power: "In the boathouse, one socket", ask: "The boat hire, any weekday"),
            C8Place(id: "Black hills beach", picture: "place-19.webp", near: "2 h 10 by van", light: "The last half hour, looking west", power: "None, bring the quiet generator", ask: "Nobody, but tell the farm"),
            C8Place(id: "Under the arch", picture: "place-12.webp", near: "1 h 20 by van", light: "Morning, before the people", power: "None", ask: "The council, three weeks ahead"),
            C8Place(id: "The far sands", picture: "shore.webp", near: "1 h 45 by van", light: "Flat all day when it is hazy", power: "At the lifeguard hut", ask: "The lifeguards")]),
        C8Scene(id: "Scene 9", what: "A night in the hut", places: [
            C8Place(id: "Hut on the meadow", picture: "high.webp", near: "3 h, the last part on foot", light: "Pink for ten minutes at dusk", power: "None", ask: "The farmer below"),
            C8Place(id: "Barn with the red roof", picture: "barn.webp", near: "2 h by van", light: "Bright, no shade before four", power: "Cable from the house, 60 m", ask: "The family next door"),
            C8Place(id: "House in the wood", picture: "wood.webp", near: "35 min by van", light: "Dark by half past three", power: "Everything works", ask: "The owner lives upstairs")]),
        C8Scene(id: "Scene 12", what: "What she remembers", places: [
            C8Place(id: "Fern bank", picture: "fern.webp", near: "In the park", light: "Soft until noon", power: "None", ask: "Nobody"),
            C8Place(id: "Poppies by the road", picture: "poppies.webp", near: "20 min by van", light: "Low sun behind them", power: "None", ask: "The police, for the road"),
            C8Place(id: "Window upstairs", picture: "banana.webp", near: "At the studio", light: "All afternoon", power: "Everything works", ask: "Nobody")]),
    ]

    var body: some View {
        FoldingList("Places to film", groups: Self.scenes, items: { $0.places }, columns: columns, group: $scene, item: $place, folded: Ask.state == nil ? .detail : Ask.state == "list" ? .content : .sidebar, corner: AnyView(WayOut(leave))) { s in
            VStack(alignment: .leading, spacing: 2) { Text(s.what).font(.headline).foregroundStyle(.primary); Text("\(s.id), \(s.places.count) places").font(.subheadline).foregroundStyle(.secondary) }.textCase(nil).padding(.vertical, 4)
        } row: { p in
            HStack(spacing: 14) {
                Color.clear.frame(width: 84, height: 62).pictureGround(p.picture).clipShape(.rect(cornerRadius: 10))
                VStack(alignment: .leading, spacing: 2) { Text(p.id).font(.headline); Text(p.near).font(.subheadline).foregroundStyle(.secondary) }
            }
        } small: { p in Color.clear.pictureGround(p.picture).accessibilityLabel(p.id)
        } page: { p in C8Page(place: p, columns: $columns, leave: leave) }
        .id(columns).tint(Color(red: 0.82, green: 0.28, blue: 0.18))
        .toolbarVisibility(.hidden, for: .navigationBar)
    }
}

private struct C8Page: View {
    let place: C8Place
    @Binding var columns: Int
    let leave: DismissAction
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                Color.clear.frame(height: 400).pictureGround(place.picture)
                VStack(alignment: .leading, spacing: 18) {
                    VStack(alignment: .leading, spacing: 2) { Text(place.id).font(.largeTitle.bold()).tracking(-0.6).accessibilityAddTraits(.isHeader); Text(place.near).font(.title3).foregroundStyle(.secondary) }
                    fact("Best light", place.light); fact("Power", place.power); fact("Ask first", place.ask)
                }
                .fixedSize(horizontal: false, vertical: true).padding(.horizontal, 20)
            }
            .padding(.bottom, 20)
        }
        .ignoresSafeArea(edges: .top).toolbarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu("Columns", systemImage: "ellipsis") {
                    Picker("Columns", selection: $columns) { Text("Three columns").tag(3); Text("Two columns").tag(2) }
                    Button("Back to the parts", systemImage: "arrow.uturn.backward") { leave() }
                }
            }
        }
    }
    private func fact(_ name: String, _ text: String) -> some View { VStack(alignment: .leading, spacing: 1) { Text(name).font(.subheadline).foregroundStyle(.secondary); Text(text).font(.body.weight(.medium)) } }
}
