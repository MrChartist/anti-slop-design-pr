import SwiftUI

// MARK: The part. Copy from here.

/// Pages that lie side by side, the next one showing its edge. The dots below move with the finger, and on the last page they flow together into the button that leads on.
///
///     SidePages(steps, last: "I am here", done: arrive) { step in StepPicture(step) }
///
/// VoiceOver finds the dots as one adjustable thing ("Page 2 of 4", swipe up or down) and then the button. With reduced motion the button fades in on the last page.
struct SidePages<Item: Identifiable, Page: View>: View where Item.ID: Sendable {
    let items: [Item], last: String, tint: Color
    let done: () -> Void
    let page: (Item) -> Page
    private let edge = 22.0, start: Int
    @State private var at: Double
    @State private var spot = ScrollPosition(idType: Item.ID.self)
    @State private var opened = false
    @State private var wide = 320.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ items: [Item], start: Int = 0, last: String, tint: Color = .accentColor, done: @escaping () -> Void, @ViewBuilder page: @escaping (Item) -> Page) {
        self.items = items; self.last = last; self.tint = tint; self.done = done; self.page = page; self.start = start
        _at = State(initialValue: Double(start))
    }

    var body: some View {
        let count = items.count
        ScrollView(.horizontal) {
            HStack(spacing: 10) { ForEach(items) { item in page(item).containerRelativeFrame(.horizontal).clipShape(.rect(cornerRadius: 36)).id(item.id) } }.scrollTargetLayout()
        }
        .contentMargins(.horizontal, edge, for: .scrollContent).scrollTargetBehavior(.viewAligned(limitBehavior: .always)).scrollIndicators(.hidden).scrollPosition($spot, anchor: .center)
        .onScrollGeometryChange(for: Double.self) { g in
            let way: Double = g.contentSize.width + g.contentInsets.leading + g.contentInsets.trailing - g.containerSize.width
            let gone: Double = g.contentOffset.x + g.contentInsets.leading
            return way > 1 ? gone / way * Double(count - 1) : 0
        } action: { _, now in at = min(Double(count - 1), max(0, now)) }
        .overlay(alignment: .bottom) { foot.padding(.horizontal, edge + 18).padding(.bottom, 18) }
        .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 - (22 + 18) * 2 }
        .sensoryFeedback(.selection, trigger: Int(at.rounded()))
        .task { // a place given before the first layout is dropped by the system
            guard !opened else { return }; opened = true
            guard start > 0, items.indices.contains(start) else { return }
            try? await Task.sleep(for: .milliseconds(50)); spot.scrollTo(id: items[start].id, anchor: .center)
        }
    }

    private var foot: some View {
        let raw: Double = min(1, max(0, at - Double(items.count - 2))), k: Double = calm ? (raw > 0.5 ? 1 : 0) : raw * raw * (3 - 2 * raw)
        let few: Double = Double(items.count) * 16 + 44, full: Double = max(few, min(wide, 480)), now: Double = few + (full - few) * k
        return Button(action: done) {
            ZStack {
                HStack(spacing: 8) { ForEach(items.indices, id: \.self) { i in Capsule().frame(width: 8 + 14 * near(i), height: 8).opacity(0.5 + 0.5 * near(i)) } }.opacity(1 - k * 1.8).scaleEffect(1 - k * 0.3)
                Text(last).font(.headline).lineLimit(1).minimumScaleFactor(0.6).padding(.horizontal, 20).opacity(k * 2 - 1)
            }
            .foregroundStyle(.white).frame(width: now, height: 34 + 24 * k).contentShape(.capsule)
        }
        .buttonStyle(.plain).glassEffect(.regular.tint(tint.opacity(k)).interactive(k > 0.95), in: .capsule)
        .allowsHitTesting(k > 0.95).frame(minHeight: 58).environment(\.colorScheme, .dark)
        .accessibilityRepresentation {
            VStack {
                Slider(value: Binding { at.rounded() } set: { go(Int($0.rounded())) }, in: 0...Double(max(1, items.count - 1)), step: 1) { Text("Page") }.accessibilityValue("\(Int(at.rounded()) + 1) of \(items.count)")
                if k > 0.95 { Button(last, action: done) }
            }
        }
    }
    private func near(_ i: Int) -> Double { max(0, 1 - abs(at - Double(i))) }
    private func go(_ i: Int) { guard items.indices.contains(i) else { return }; withAnimation(calm ? nil : .smooth) { spot.scrollTo(id: items[i].id, anchor: .center) } }
}

// MARK: In use

nonisolated private struct C6Step: Identifiable { let id: Int, picture: String, x: Double, title: String, words: String }

/// The way to a hut that has no address, told in the four things one sees.
struct C6Demo: View {
    @State private var there = false
    @State private var again = 0
    private var steps: [C6Step] {
        [C6Step(id: 0, picture: "lake.webp", x: 0.5, title: "Keep the lake on your left", words: "Pass the boathouse. After it the path leaves the water and climbs."),
         C6Step(id: 1, picture: "high.webp", x: 0.5, title: "Cross the open meadow", words: "There is no path in the grass. Walk towards the small hut, then past it."),
         C6Step(id: 2, picture: "barn.webp", x: 0.35, title: "Turn right at the red roof", words: "Behind the barn is a gate. Close it again, there are sheep."),
         C6Step(id: 3, picture: "wood.webp", x: 0.62, title: there ? "Come in" : "The door is round the side", words: there ? "The kettle is left of the stove. Shoes stay on the porch." : "The lamp on the porch burns until eleven. Knock, the bell is broken.")]
    }
    var body: some View {
        SidePages(steps, start: ["last": 3, "two": 1][Ask.state ?? ""] ?? 0, last: there ? "Read it from the start" : "I am at the door", tint: Color(red: 0.10, green: 0.42, blue: 0.30)) {
            if there { again += 1; there = false } else { withAnimation(.smooth) { there = true } }
        } page: { step in
            VStack(alignment: .leading, spacing: 8) {
                Text(step.title).font(.largeTitle.bold()).tracking(-0.6).tightLines(0.07).accessibilityAddTraits(.isHeader)
                Text(step.words).font(.title3)
                Spacer(minLength: 0)
            }
            .contentTransition(.opacity).foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background { LinearGradient(colors: [.black.opacity(0.74), .black.opacity(0.46), .clear], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.62)) }
            .pictureGround(step.picture, alignment: Alignment(horizontal: step.x < 0.45 ? .leading : step.x > 0.6 ? .trailing : .center, vertical: .center))
        }
        .id(again).padding(.top, 4).padding(.bottom, 10)
        .navigationTitle("The way to the hut").toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar)
        .sensoryFeedback(.success, trigger: there) { $1 }
    }
}
