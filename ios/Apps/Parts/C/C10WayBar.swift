import SwiftUI

// MARK: The part. Copy from here.

/// The way one came, under the thumb. The last word says where one is; any earlier word goes straight back there, two steps or four; and once the page has been scrolled the last word carries an arrow and goes to the top.
///
///     NavigationStack(path: $path) { … }
///         .safeAreaInset(edge: .bottom) { WayBar(["Shore", "Pools", "Ledge"], scrolled: down) { step in go(to: step) } top: { toTop += 1 } }
///
/// It adds to the back button and the swipe, it does not replace them. When the words do not fit, the middle ones move into a menu. VoiceOver hears "Back to Pools" and "Ledge, you are here".
struct WayBar: View {
    let steps: [String], scrolled: Bool
    let back: (Int) -> Void, top: () -> Void
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ steps: [String], scrolled: Bool, back: @escaping (Int) -> Void, top: @escaping () -> Void) { self.steps = steps; self.scrolled = scrolled; self.back = back; self.top = top }

    var body: some View {
        ViewThatFits(in: .horizontal) {
            row(Array(steps.indices))
            if steps.count > 2 { row([0, steps.count - 1]); row([steps.count - 1]) }
        }
        .font(.subheadline.weight(.medium)).padding(.horizontal, 6).glassEffect(.regular.interactive(), in: .capsule)
        .animation(calm ? nil : .snappy, value: steps).animation(calm ? nil : .snappy, value: scrolled)
    }

    private func row(_ shown: [Int]) -> some View {
        HStack(spacing: 0) {
            ForEach(shown, id: \.self) { i in
                if i == steps.count - 1 {
                    if shown.count < steps.count { more(Array(steps.indices.dropLast()).filter { !shown.contains($0) }); line }
                    here(i)
                } else {
                    Button { back(i) } label: { Text(steps[i]).padding(.horizontal, 10).frame(minHeight: 46).contentShape(.rect) }.accessibilityLabel("Back to \(steps[i])")
                    line
                }
            }
        }
        .lineLimit(1).fixedSize().buttonStyle(.plain)
    }
    private var line: some View { Image(systemName: "chevron.compact.right").opacity(0.55).accessibilityHidden(true) }

    private func here(_ i: Int) -> some View {
        Button(action: top) {
            HStack(spacing: 5) { Text(steps[i]).fontWeight(.bold); if scrolled { Image(systemName: "arrow.up").font(.footnote.weight(.bold)).transition(calm ? .opacity : .scale(scale: 0.3).combined(with: .opacity)) } }
                .padding(.horizontal, 10).frame(minHeight: 46).contentShape(.rect)
        }
        .allowsHitTesting(scrolled).accessibilityLabel(scrolled ? "Back to the top of \(steps[i])" : "\(steps[i]), you are here")
    }
    private func more(_ hidden: [Int]) -> some View {
        Menu { ForEach(hidden, id: \.self) { i in Button(steps[i]) { back(i) } } } label: { Image(systemName: "ellipsis").frame(minWidth: 40, minHeight: 46).contentShape(.rect) }.accessibilityLabel("Steps between")
    }
}

// MARK: In use

nonisolated private struct C10Depth: Hashable, Identifiable { let id: Int, name: String, short: String, words: String, living: [String] }

/// The shore, read downwards. Every step leads deeper, and the water behind the words is the water at that depth.
struct C10Demo: View {
    @Environment(\.dismiss) private var leave
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var path: [C10Depth] = Array(C10Demo.all.prefix((["shore": 0, "deep": 3][Ask.state ?? ""] ?? 2) + 1).dropFirst())
    @State private var gone: [Int: Bool] = [:]
    @State private var up = 0

    private static let all = [
        C10Depth(id: 0, name: "The shore", short: "Shore", words: "Everything here is wet twice a day and dry twice a day. The further down one goes, the shorter it is dry.", living: ["Rough periwinkle", "Channelled wrack", "Sea slater"]),
        C10Depth(id: 1, name: "Rock pools", short: "Pools", words: "Water that stayed behind. In summer it gets as warm as a bath, and in rain almost sweet.", living: ["Common prawn", "Shanny", "Hermit crab", "Coral weed", "Limpet"]),
        C10Depth(id: 2, name: "Under the ledge", short: "Ledge", words: "Lift the weed and look, then lay it back. What lives here dies in an hour of sun.", living: ["Beadlet anemone", "Breadcrumb sponge", "Star ascidian", "Cushion star", "Dog whelk", "Edible crab, small", "Butterfish", "Sea lemon", "Keel worm", "Painted topshell", "Porcelain crab", "Bootlace worm"]),
        C10Depth(id: 3, name: "Where it never dries", short: "Kelp", words: "One sees this only on a few mornings in spring. Put on boots, and turn round when the water does.", living: ["Oarweed", "Common sea urchin", "Blue-rayed limpet", "Ballan wrasse", "Lumpsucker", "Spider crab", "Dead man’s fingers", "Sea lettuce", "Pipefish"]),
    ]

    var body: some View {
        let now = path.count
        NavigationStack(path: $path) {
            page(C10Demo.all[0]).toolbar { ToolbarItem(placement: .topBarLeading) { WayOut(leave) } }
                .navigationDestination(for: C10Depth.self) { page($0) }
        }
        .safeAreaInset(edge: .bottom) {
            WayBar(C10Demo.all.prefix(now + 1).map(\.short), scrolled: gone[now] == true) { step in path.removeLast(now - step) } top: { up += 1 }.padding(.horizontal, 16).padding(.bottom, 6)
        }
        .tint(.white).environment(\.colorScheme, .dark).preferredColorScheme(.dark).toolbarVisibility(.hidden, for: .navigationBar)
        .sensoryFeedback(.impact(weight: .light), trigger: now)
    }

    private func page(_ d: C10Depth) -> some View {
        C10Page(depth: d, deeper: d.id < 3 ? C10Demo.all[d.id + 1] : nil, up: up, scrolled: Binding { gone[d.id] ?? false } set: { gone[d.id] = $0 })
    }
}

private struct C10Page: View {
    let depth: C10Depth, deeper: C10Depth?
    let up: Int
    @Binding var scrolled: Bool
    @State private var spot = ScrollPosition()
    @State private var gone = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text(depth.name).font(.system(.largeTitle).weight(.bold)).tracking(-0.7).accessibilityAddTraits(.isHeader).padding(.top, depth.id == 0 ? 390 : 24)
                Text(depth.words).font(.title3).padding(.top, 8)
                if let deeper {
                    NavigationLink(value: deeper) { HStack { VStack(alignment: .leading, spacing: 1) { Text("Further down").font(.subheadline); Text(deeper.name).font(.title3.weight(.semibold)) }; Spacer(); Image(systemName: "arrow.down").font(.title3.weight(.semibold)) }.padding(.vertical, 14).contentShape(.rect) }
                        .buttonStyle(.plain).overlay(alignment: .top) { rule }.overlay(alignment: .bottom) { rule }.padding(.top, 26)
                }
                Text("Who lives here").font(.headline).accessibilityAddTraits(.isHeader).padding(.top, 30).padding(.bottom, 4)
                ForEach(depth.living, id: \.self) { name in Text(name).font(.body).padding(.vertical, 13).frame(maxWidth: .infinity, alignment: .leading).overlay(alignment: .bottom) { rule } }
            }
            .fixedSize(horizontal: false, vertical: true).foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 24)
        }
        .scrollPosition($spot).onScrollGeometryChange(for: Double.self) { $0.contentOffset.y + $0.contentInsets.top } action: { _, now in gone = now; if scrolled != (now > 160) { scrolled = now > 160 } }
        .onChange(of: up) { if scrolled { withAnimation(calm ? nil : .smooth(duration: 0.6)) { spot.scrollTo(edge: .top) } } }
        .background { C10Water(depth: depth.id, gone: max(0, gone)) }
        // The name is already in the page, so the bar keeps it only for the list of steps behind the back button.
        .navigationTitle(depth.name).toolbarTitleDisplayMode(.inline).toolbar { ToolbarItem(placement: .principal) { Text(verbatim: "").accessibilityHidden(true) } }
        .task { if Ask.state == "top", depth.id == 2 { try? await Task.sleep(for: .milliseconds(400)); spot.scrollTo(y: 320) } }
    }
    private var rule: some View { Rectangle().fill(.white.opacity(0.28)).frame(height: 0.7) }
}

/// One tall picture of the sea; each depth shows a lower part of it, and less light. Reading on at the shore moves down with the page, so the words stay on dark water.
private struct C10Water: View {
    let depth: Int, gone: Double
    var body: some View {
        GeometryReader { room in
            let wide: Double = max(room.size.width * 1.6, room.size.height * 0.62), tall: Double = wide * 1300 / 539, spare: Double = tall - room.size.height
            let start: Double = [0.20, 0.65, 0.83, 0.97][depth] * spare, lift: Double = min(spare, start + gone * (depth == 0 ? 1 : 0.15))
            Color(red: 0.80, green: 0.70, blue: 0.54)
            Photo("sea.webp").frame(width: wide, height: tall).offset(x: (room.size.width - wide) / 2, y: -lift)
            LinearGradient(colors: [.black.opacity(depth == 0 ? 0 : 0.14 * Double(depth)), .black.opacity(depth == 0 ? 0.34 : 0.10 + 0.17 * Double(depth))], startPoint: .top, endPoint: .center)
        }
        .clipped().ignoresSafeArea().accessibilityHidden(true)
    }
}
