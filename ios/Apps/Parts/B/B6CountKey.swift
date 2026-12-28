import SwiftUI

// MARK: The part. Copy from here.

/// Add, and the count grows inside the same button. Nothing chosen: only a plus. One or more: it opens to a minus, the number and a plus. At the last one the number says so and the plus is spent.
///
///     CountKey("Rye loaf", count: $loaves, most: 4)
///
/// VoiceOver gets one control: press to add, swipe up or down to change. With reduced motion it opens without a spring.
struct CountKey: View {
    let name: String, most: Int
    @Binding var count: Int
    @ScaledMetric(relativeTo: .headline) private var grown = 46.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, count: Binding<Int>, most: Int) { self.name = name; _count = count; self.most = most }

    var body: some View {
        let size = min(max(44, grown), 76), some = count > 0
        HStack(spacing: 0) {
            if some {
                key("One less", "minus", size) { count -= 1 }.transition(.opacity.combined(with: .offset(x: size * 0.6)))
                Text(words).font(.headline).monospacedDigit().lineLimit(1).contentTransition(.numericText(value: Double(count))).frame(minWidth: size * 0.5).fixedSize().transition(.opacity)
            }
            key("One more", "plus", size) { count += 1 }.disabled(count >= most).opacity(count >= most ? 0.35 : 1)
        }
        .foregroundStyle(some ? AnyShapeStyle(.background) : AnyShapeStyle(.tint))
        .background { Capsule().fill(.tint).opacity(some ? 1 : 0.15) }.clipShape(.capsule)
        .animation(calm ? nil : .spring(duration: 0.38, bounce: 0.2), value: count)
        .sensoryFeedback(trigger: count) { old, new in touch(old, new) }
        .accessibilityElement().accessibilityLabel(name).accessibilityValue(some ? words : "None").accessibilityHint("Adds one").accessibilityAddTraits(.isButton)
        .accessibilityAction { count = min(most, count + 1) }
        .accessibilityAdjustableAction { way in count = min(most, max(0, count + (way == .increment ? 1 : -1))) }
    }

    private func touch(_ old: Int, _ new: Int) -> SensoryFeedback { if new < old { return .decrease }; return new == most ? .impact(weight: .heavy) : .increase }
    private var words: String { count < most ? "\(count)" : most == 1 ? "the last" : "all \(most)" }
    private func key(_ words: String, _ symbol: String, _ size: Double, act: @escaping () -> Void) -> some View {
        Button(action: act) { Label(words, systemImage: symbol).labelStyle(.iconOnly).font(.headline).frame(width: size, height: size).contentShape(.rect) }.buttonStyle(.plain)
    }
}

// MARK: In use

/// What a bakery has left at the end of the day. Take a few things, or the last one.
struct B6Demo: View {
    @State private var left = [B6Bake(id: "Butter croissant", price: 0.70, most: 1, count: 1), B6Bake(id: "Rye loaf", price: 2.10, most: 4, count: 0), B6Bake(id: "Baguette", price: 0.90, most: 6, count: 3), B6Bake(id: "Plum cake, a slice", price: 1.30, most: 2, count: 2), B6Bake(id: "Seeded roll", price: 0.40, most: 9, count: Ask.state == "one" ? 1 : 0)]
    @State private var asking = false
    private let brown = B6Ink.brown

    var body: some View {
        let things = left.reduce(0) { $0 + $1.count }, sum = left.reduce(0.0) { $0 + Double($1.count) * $1.price }
        List {
            Color.clear.frame(height: 330).overlay { Photo("buns.webp").scaledToFill() }.overlay { LinearGradient(colors: [.clear, .black.opacity(0.84)], startPoint: UnitPoint(x: 0.5, y: 0.35), endPoint: .bottom) }.clipped()
                .overlay(alignment: .bottomLeading) { VStack(alignment: .leading, spacing: 4) { Text("Left over today").font(.largeTitle.bold()).tracking(-0.6); Text("Half price until we close at six").font(.title3) }.foregroundStyle(.white).padding(24) }
                .listRowInsets(EdgeInsets()).listRowSeparator(.hidden).accessibilityElement(children: .combine)
            ForEach($left) { $bake in
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: 16) { about(bake); Spacer(minLength: 8); CountKey(bake.id, count: $bake.count, most: bake.most) }
                    VStack(alignment: .leading, spacing: 12) { about(bake); CountKey(bake.id, count: $bake.count, most: bake.most) }
                }
                .padding(.vertical, 6).listRowInsets(EdgeInsets(top: 6, leading: 24, bottom: 6, trailing: 24))
            }
        }
        .listStyle(.plain).ignoresSafeArea(edges: .top).tint(brown)
        .safeAreaInset(edge: .bottom) {
            if things > 0 {
                Button { asking = true } label: { Text("Put \(things) aside for \(sum.formatted(.currency(code: "EUR")))").font(.headline).monospacedDigit().contentTransition(.numericText(value: sum)).foregroundStyle(.background).frame(maxWidth: .infinity) }
                    .buttonStyle(.glassProminent).controlSize(.extraLarge).tint(brown).padding(.horizontal, 24).padding(.bottom, 8).transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(.smooth, value: things)
        .alert("This is a sample. Nothing is put aside.", isPresented: $asking) {}
    }

    private func about(_ bake: B6Bake) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(bake.id).font(.headline)
            Text("\(bake.price.formatted(.currency(code: "EUR"))), \(bake.most == 1 ? "one left" : "\(bake.most) left")").font(.subheadline).foregroundStyle(.secondary).monospacedDigit()
        }
    }
}

nonisolated private enum B6Ink { static let brown = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.97, green: 0.68, blue: 0.36, alpha: 1) : UIColor(red: 0.55, green: 0.24, blue: 0.05, alpha: 1) }) }
nonisolated private struct B6Bake: Identifiable { let id: String, price: Double, most: Int; var count: Int }
