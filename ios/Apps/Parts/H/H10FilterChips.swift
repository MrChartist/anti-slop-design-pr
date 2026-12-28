import SwiftUI

// MARK: The part. Copy from here.

/// One thing to filter by, and the question it asks of every item.
nonisolated struct FilterChoice<Item>: Identifiable, Sendable { let id: String, name: String, symbol: String; let keeps: @Sendable (Item) -> Bool }

/// All choices and the ones that are on. It can say how many would be left before anybody presses.
nonisolated struct FilterSet<Item> {
    let choices: [FilterChoice<Item>]
    var on: Set<String> = []
    func keeps(_ item: Item) -> Bool { choices.allSatisfy { !on.contains($0.id) || $0.keeps(item) } }
    func left(_ items: [Item], with id: String) -> Int { var next = self; next.on.insert(id); return items.filter { next.keeps($0) }.count }
}

/// Chips that say how many are left if you press them. One that would leave nothing is off, so there is no way to an empty page.
///
///     FilterChips(filter: $filter, items: walks) { sheet = true }                        // over the picture or the map
///     .sheet(isPresented: $sheet) { FilterSheet(filter: $filter, items: walks, noun: "walks") }
///
/// Chips are real switches. VoiceOver hears "Dogs allowed, 6 left". The sheet leaves the page behind it in sight and answers while one chooses.
struct FilterChips<Item>: View {
    @Binding var filter: FilterSet<Item>
    let items: [Item]
    let more: () -> Void
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ScrollView(.horizontal) {
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    Button("All filters", systemImage: "line.3.horizontal.decrease", action: more).labelStyle(.iconOnly).buttonStyle(.glass).buttonBorderShape(.circle).tint(.primary)
                    ForEach(filter.choices.sorted { filter.on.contains($0.id) && !filter.on.contains($1.id) }) { chip($0) }
                }
            }
            .controlSize(.large).padding(.horizontal, 24).padding(.vertical, 6)
        }
        .scrollIndicators(.hidden).scrollClipDisabled().animation(calm ? nil : .smooth(duration: 0.35), value: filter.on).sensoryFeedback(.selection, trigger: filter.on)
    }

    @ViewBuilder private func chip(_ c: FilterChoice<Item>) -> some View {
        let on = filter.on.contains(c.id), left = filter.left(items, with: c.id)
        let key = Button { if on { filter.on.remove(c.id) } else { filter.on.insert(c.id) } } label: {
            HStack(spacing: 6) { Image(systemName: on ? "checkmark" : c.symbol).contentTransition(.symbolEffect(.replace)); Text(c.name).fontWeight(.semibold); if !on { Text(left.formatted()).monospacedDigit().opacity(0.75).contentTransition(.numericText(value: Double(left))) } }.font(.subheadline)
        }
        .disabled(!on && left == 0).accessibilityLabel(c.name).accessibilityValue("\(left) left").accessibilityAddTraits(on ? .isSelected : [])
        if on { key.buttonStyle(.glassProminent) } else { key.buttonStyle(.glass).tint(.primary) }
    }
}

struct FilterSheet<Item>: View {
    @Binding var filter: FilterSet<Item>
    let items: [Item]
    let noun: String
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let many = items.filter { filter.keeps($0) }.count
        NavigationStack {
            List(filter.choices) { c in
                let id = c.id, on = filter.on.contains(id), left = filter.left(items, with: id)
                Toggle(isOn: Binding { on } set: { turn(id, $0) }) {
                    Label { VStack(alignment: .leading, spacing: 0) { Text(c.name); if !on { Text(left == 0 ? "None of these \(many)" : left == many ? "All of these \(many)" : "Leaves \(left) of \(many)").font(.subheadline).monospacedDigit().foregroundStyle(.secondary) } } } icon: { Image(systemName: c.symbol).foregroundStyle(.tint) }
                }
                .disabled(!on && left == 0)
            }
            .navigationTitle("Which \(noun)?").toolbarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Clear") { filter.on = [] }.disabled(filter.on.isEmpty) }
                ToolbarItem(placement: .confirmationAction) { Button("Show \(many)") { dismiss() }.monospacedDigit().contentTransition(calm ? .opacity : .numericText(value: Double(many))) }
            }
            .animation(calm ? nil : .snappy, value: filter.on)
        }
        .sensoryFeedback(.selection, trigger: filter.on).presentationDetents([.medium, .large]).presentationBackground(.thickMaterial).presentationBackgroundInteraction(.enabled(upThrough: .medium))
    }
    private func turn(_ id: String, _ on: Bool) { if on { filter.on.insert(id) } else { filter.on.remove(id) } }
}

// MARK: In use

/// Twelve walks along one piece of coast. Each is a dot where it begins.
struct H10Demo: View {
    @State private var filter = FilterSet(choices: H10Walk.choices, on: Ask.state == "some" ? ["dogs", "round"] : Ask.state == "sheet" ? ["dogs"] : [])
    @State private var sheet = Ask.state == "sheet"
    @State private var picked: String?
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let left = H10Walk.all.filter { filter.keeps($0) }
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                coast.overlay(alignment: .bottom) { FilterChips(filter: $filter, items: H10Walk.all) { sheet = true }.padding(.bottom, 12).tint(Color(red: 0.02, green: 0.34, blue: 0.40)).environment(\.colorScheme, .dark) }
                Text(left.count == H10Walk.all.count ? "Twelve walks from the beach" : left.count == 1 ? "One walk is left" : "\(left.count) walks are left").font(.title.bold()).monospacedDigit().contentTransition(calm ? .opacity : .numericText(value: Double(left.count))).fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.top, 20).padding(.bottom, 6)
                ForEach(left) { walk in
                    VStack(alignment: .leading, spacing: 2) { Text(walk.id).font(.title3.weight(.semibold)); Text(walk.says).font(.body).foregroundStyle(.secondary) }.frame(maxWidth: .infinity, minHeight: 64, alignment: .leading).padding(.horizontal, 24).background(picked == walk.id ? Color.primary.opacity(0.07) : .clear).transition(calm ? .opacity : .opacity.combined(with: .move(edge: .leading)))
                    if walk.id != left.last?.id { Divider().padding(.leading, 24) }
                }
            }
            .padding(.bottom, 24).animation(calm ? nil : .smooth(duration: 0.35), value: filter.on)
        }
        .ignoresSafeArea(edges: .top).background(Color(.systemBackground)).toolbarVisibility(.hidden, for: .tabBar)
        .sheet(isPresented: $sheet) { FilterSheet(filter: $filter, items: H10Walk.all, noun: "walks").tint(Color(red: 0.05, green: 0.50, blue: 0.56)) }
    }

    private var coast: some View {
        Color.clear.frame(height: 410).overlay { Photo("place-12.webp").scaledToFill() }.overlay { LinearGradient(colors: [.black.opacity(0.28), .clear, .clear, .black.opacity(0.42)], startPoint: .top, endPoint: .bottom) }.clipped().accessibilityHidden(true)
            .overlay {
                GeometryReader { room in
                    ForEach(H10Walk.all) { walk in
                        let on = filter.keeps(walk)
                        Button { withAnimation(.snappy) { picked = picked == walk.id ? nil : walk.id } } label: { Circle().fill(on ? .white : .clear).overlay { Circle().stroke(.white, lineWidth: on ? 0 : 1.5) }.frame(width: on ? (picked == walk.id ? 26 : 17) : 8, height: on ? (picked == walk.id ? 26 : 17) : 8).opacity(on ? 1 : 0.7).frame(width: 44, height: 44).contentShape(.circle) }
                            .buttonStyle(.plain).disabled(!on).accessibilityLabel(walk.id).position(x: room.size.width * walk.x, y: room.size.height * walk.y)
                    }
                }
                .animation(calm ? nil : .spring(duration: 0.4, bounce: 0.3), value: filter.on)
            }
    }
}

nonisolated struct H10Walk: Identifiable, Sendable {
    let id: String, minutes: Int, x: Double, y: Double, has: Set<String>
    var says: String { "\(minutes) minutes" + (has.contains("round") ? ", round" : ", there and back") + (has.contains("tea") ? ", tea on the way" : "") }
    static let choices: [FilterChoice<H10Walk>] = [
        FilterChoice(id: "dogs", name: "Dogs allowed", symbol: "dog") { $0.has.contains("dogs") }, FilterChoice(id: "short", name: "Under an hour", symbol: "clock") { $0.minutes < 60 },
        FilterChoice(id: "round", name: "Goes round", symbol: "arrow.trianglehead.clockwise") { $0.has.contains("round") }, FilterChoice(id: "pram", name: "Fine with a pram", symbol: "stroller") { $0.has.contains("pram") },
        FilterChoice(id: "tea", name: "Tea on the way", symbol: "cup.and.saucer") { $0.has.contains("tea") }, FilterChoice(id: "swim", name: "A place to swim", symbol: "figure.pool.swim") { $0.has.contains("swim") }
    ]
    static let all = [
        H10Walk(id: "The arch and back", minutes: 45, x: 0.60, y: 0.39, has: ["dogs", "swim"]), H10Walk(id: "Upper cliff path", minutes: 110, x: 0.24, y: 0.42, has: ["dogs", "round"]), H10Walk(id: "Steps to the shingle", minutes: 25, x: 0.43, y: 0.52, has: ["swim"]),
        H10Walk(id: "Sheep field round", minutes: 50, x: 0.14, y: 0.55, has: ["round", "pram"]), H10Walk(id: "To the old kiln", minutes: 75, x: 0.33, y: 0.60, has: ["dogs", "round", "tea"]), H10Walk(id: "Long beach", minutes: 95, x: 0.55, y: 0.68, has: ["dogs", "swim", "tea"]),
        H10Walk(id: "The headland", minutes: 65, x: 0.10, y: 0.29, has: ["round"]), H10Walk(id: "Farm track", minutes: 40, x: 0.10, y: 0.70, has: ["dogs", "pram", "tea"]), H10Walk(id: "Coastguard’s row", minutes: 35, x: 0.42, y: 0.77, has: ["round", "pram", "tea"]),
        H10Walk(id: "The far cove", minutes: 150, x: 0.72, y: 0.77, has: ["swim"]), H10Walk(id: "Ridge at sunset", minutes: 80, x: 0.22, y: 0.30, has: ["dogs"]), H10Walk(id: "Meadow loop", minutes: 55, x: 0.30, y: 0.74, has: ["dogs", "round", "pram"])
    ]
}
