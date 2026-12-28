import SwiftUI

// MARK: The part. Copy from here.

/// One long page and a bar of its sections. The marker does not jump from word to word: it slides exactly as far as the page has moved, and the letters change colour where it passes over them.
///
///     JumpScroll(["Bread", "Buns", "Soup"], tint: .orange) { i in SectionView(i) }
///
/// Pressing a word scrolls there. VoiceOver reads the words as buttons and says which section is on the screen. With reduced motion the page is simply there.
struct JumpScroll<Block: View>: View {
    let names: [String], tint: Color
    let section: (Int) -> Block
    var start = 0
    @State private var tops: [Int: Double] = [:]
    @State private var words: [Int: CGRect] = [:]
    @State private var at = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ names: [String], tint: Color, start: Int = 0, @ViewBuilder section: @escaping (Int) -> Block) { self.names = names; self.tint = tint; self.start = start; self.section = section }

    var body: some View {
        let tops = tops, count = names.count
        ScrollViewReader { page in
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(names.indices, id: \.self) { i in
                        section(i).id("section \(i)").onGeometryChange(for: Double.self) { $0.frame(in: .named("jump")).minY } action: { self.tops[i] = $0 }
                    }
                }
                .coordinateSpace(.named("jump"))
            }
            .onScrollGeometryChange(for: Double.self) { g in jumpPlace(y: g.contentOffset.y + g.contentInsets.top, left: g.contentSize.height + g.contentInsets.bottom - g.contentOffset.y - g.containerSize.height, tops: tops, count: count) } action: { _, now in at = now }
            .safeAreaBar(edge: .top) { bar { i in withAnimation(calm ? nil : .smooth(duration: 0.55)) { page.scrollTo("section \(i)", anchor: .top) } } }
            .task { if start > 0 { try? await Task.sleep(for: .milliseconds(300)); page.scrollTo("section \(start)", anchor: .top) } }
        }
        .sensoryFeedback(.selection, trigger: Int(at.rounded()))
    }

    private func bar(_ go: @escaping (Int) -> Void) -> some View {
        ScrollViewReader { row in
            ScrollView(.horizontal) {
                ZStack(alignment: .topLeading) {
                    HStack(spacing: 0) {
                        ForEach(names.indices, id: \.self) { i in
                            Button { go(i) } label: { word(i).contentShape(.capsule) }.buttonStyle(.plain).id(i)
                                .onGeometryChange(for: CGRect.self) { $0.frame(in: .named("words")) } action: { words[i] = $0 }
                                .accessibilityAddTraits(Int(at.rounded()) == i ? .isSelected : [])
                        }
                    }
                    Capsule().fill(tint).frame(width: mark.width, height: mark.height).offset(x: mark.minX, y: mark.minY).allowsHitTesting(false).accessibilityHidden(true)
                    HStack(spacing: 0) { ForEach(names.indices, id: \.self) { i in word(i) } }.foregroundStyle(.white)
                        .mask(alignment: .topLeading) { Capsule().frame(width: mark.width, height: mark.height).offset(x: mark.minX, y: mark.minY) }.allowsHitTesting(false).accessibilityHidden(true)
                }
                .coordinateSpace(.named("words")).padding(5)
            }
            .scrollIndicators(.hidden).scrollBounceBehavior(.basedOnSize, axes: .horizontal).fixedSize(horizontal: false, vertical: true)
            .clipShape(.capsule).glassEffect(.regular, in: .capsule).padding(.horizontal, 16).padding(.vertical, 6)
            .onChange(of: Int(at.rounded())) { _, i in withAnimation(calm ? nil : .smooth) { row.scrollTo(i, anchor: .center) } }
        }
    }
    private func word(_ i: Int) -> some View { Text(names[i]).font(.subheadline.weight(.semibold)).lineLimit(1).padding(.horizontal, 17).frame(minHeight: 44) }

    /// The marker between two words, by share.
    private var mark: CGRect {
        let i = Int(at), k: Double = at - Double(i)
        guard let a = words[i] else { return .zero }
        guard let b = words[i + 1] else { return a }
        let x: Double = a.minX + (b.minX - a.minX) * k, w: Double = a.width + (b.width - a.width) * k
        return CGRect(x: x, y: a.minY, width: w, height: a.height)
    }
}

/// 1.4 means: the second section is at the top and the third has come four tenths of the way. The last one counts as reached when the page ends.
nonisolated private func jumpPlace(y: Double, left: Double, tops: [Int: Double], count: Int) -> Double {
    let near = 150.0, i = (0..<count).last { (tops[$0] ?? .infinity) <= y + 2 } ?? 0
    var at = Double(i)
    if let next = tops[i + 1] { at += max(0, 1 - (next - y) / near) }
    if y > 1, left < near { let k: Double = 1 - max(0, left) / near; at += (Double(count - 1) - at) * k }
    return min(Double(count - 1), at)
}

// MARK: In use

nonisolated private struct C7Dish: Identifiable { let id: String, words: String, price: Double }
nonisolated private struct C7Part { let name: String, picture: String, line: String, dishes: [C7Dish] }

/// What lies on the counter today, read in the queue.
struct C7Demo: View {
    private let parts = [
        C7Part(name: "Bread", picture: "bread.webp", line: "Out of the oven at seven and at eleven", dishes: [C7Dish(id: "White stick", words: "Crust that breaks loudly", price: 2.2), C7Dish(id: "Long rye", words: "Two days old and better for it", price: 5.4), C7Dish(id: "Seed roll", words: "Sunflower, linseed, salt", price: 1.3), C7Dish(id: "Yesterday’s loaf", words: "Good for toast, half price", price: 2.6)]),
        C7Part(name: "Under glass", picture: "buns.webp", line: "When the dome is empty, that was it", dishes: [C7Dish(id: "Butter croissant", words: "Three left", price: 2.4), C7Dish(id: "Almond croissant", words: "Filled, heavy, worth it", price: 3.2), C7Dish(id: "Cinnamon knot", words: "Sticky, take a napkin", price: 2.9)]),
        C7Part(name: "Soup", picture: "soup.webp", line: "From twelve, with bread, until the pot is empty", dishes: [C7Dish(id: "Pumpkin", words: "With croutons, no milk in it", price: 6.5), C7Dish(id: "Red lentil", words: "Lemon and cumin", price: 6.5), C7Dish(id: "Barley broth", words: "Beef bones, eight hours", price: 7.2)]),
        C7Part(name: "To drink", picture: "", line: "In a cup that stays here, or in your own", dishes: [C7Dish(id: "Filter coffee", words: "Second cup is free", price: 2.6), C7Dish(id: "Flat white", words: "Cow or oat, same price", price: 3.6), C7Dish(id: "Mint tea", words: "Leaves, not a bag", price: 3.0), C7Dish(id: "Tap water", words: "Jug by the window", price: 0)]),
    ]
    var body: some View {
        JumpScroll(parts.map(\.name), tint: Color(red: 0.76, green: 0.25, blue: 0.06), start: ["glass": 1, "soup": 2, "end": 3][Ask.state ?? ""] ?? 0) { i in C7Section(part: parts[i]) }
            .navigationTitle("On the counter").toolbarTitleDisplayMode(.inline)
    }
}

private struct C7Section: View {
    let part: C7Part
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if !part.picture.isEmpty { Color.clear.frame(height: 260).pictureGround(part.picture).padding(.bottom, 18) }
            VStack(alignment: .leading, spacing: 2) { Text(part.name).font(.title.bold()).tracking(-0.4).accessibilityAddTraits(.isHeader); Text(part.line).foregroundStyle(.secondary) }.padding(.horizontal, 20).padding(.top, part.picture.isEmpty ? 20 : 0)
            ForEach(part.dishes) { d in
                HStack(alignment: .firstTextBaseline, spacing: 14) {
                    VStack(alignment: .leading, spacing: 1) { Text(d.id).font(.title3.weight(.medium)); Text(d.words).font(.subheadline).foregroundStyle(.secondary) }
                    Spacer(minLength: 0)
                    Text(d.price == 0 ? "Free" : d.price.formatted(.currency(code: "EUR"))).monospacedDigit()
                }
                .padding(.vertical, 12).accessibilityElement(children: .combine)
                .overlay(alignment: .bottom) { if d.id != part.dishes.last?.id { Divider() } }.padding(.horizontal, 20)
            }
            .padding(.top, 8)
        }
        .fixedSize(horizontal: false, vertical: true).padding(.bottom, 30)
    }
}
