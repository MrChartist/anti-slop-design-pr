import SwiftUI

// MARK: The part. Copy from here.

/// The bar for a `List` in which several rows are being chosen. What is chosen gathers in it as a small pile, so the choice stays in sight while the list scrolls.
///
///     List(photos, selection: $chosen) { … }
///         .safeAreaInset(edge: .bottom) { if choosing { ChosenBar($chosen, words: { "\($0) pictures" }, thumb: { Image($0) }) { Button("Print") { … } } } }
///
/// The list, the ticks and dragging with two fingers are the system's own. VoiceOver reads the count when it changes; the pile is only for the eye.
struct ChosenBar<ID: Hashable, Thumb: View, Acts: View>: View {
    @Binding var chosen: Set<ID>
    let words: (Int) -> String
    let thumb: (ID) -> Thumb
    let acts: Acts
    @State private var pile: [ID] = []
    @ScaledMetric(relativeTo: .headline) private var side = 38.0
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.dynamicTypeSize) private var type

    init(_ chosen: Binding<Set<ID>>, words: @escaping (Int) -> String, @ViewBuilder thumb: @escaping (ID) -> Thumb, @ViewBuilder acts: () -> Acts) {
        _chosen = chosen; self.words = words; self.thumb = thumb; self.acts = acts()
    }

    var body: some View {
        let line = type.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: .leading, spacing: 12)) : AnyLayout(HStackLayout(spacing: 14))
        line {
            HStack(spacing: 16) {
                stack
                Text(words(chosen.count)).font(.headline).monospacedDigit().contentTransition(.numericText(value: Double(chosen.count))).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.updatesFrequently)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            HStack(spacing: 10) { acts }.disabled(chosen.isEmpty)
        }
        .padding(.vertical, 11).padding(.leading, 18).padding(.trailing, 12)
        .glassEffect(.regular, in: .rect(cornerRadius: 32))
        .onChange(of: chosen, initial: true) { old, new in
            withAnimation(calm ? .easeInOut(duration: 0.15) : .spring(duration: 0.38, bounce: 0.28)) { pile = pile.filter { new.contains($0) } + new.filter { !pile.contains($0) } }
            if old != new { AccessibilityNotification.Announcement(words(new.count)).post() }
        }
        .sensoryFeedback(.selection, trigger: chosen.count)
    }

    /// Drops in from the list above, shrinks away when it is let go.
    private var arrive: AnyTransition {
        if calm { return AnyTransition.opacity }
        let fall = AnyTransition.offset(y: -46).combined(with: .scale(scale: 1.5)).combined(with: .opacity)
        return AnyTransition.asymmetric(insertion: fall, removal: AnyTransition.scale(scale: 0.6).combined(with: .opacity))
    }

    private var stack: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 9).strokeBorder(.secondary, style: StrokeStyle(lineWidth: 1.5, dash: [4, 4])).opacity(pile.isEmpty ? 0.8 : 0)
            ForEach(Array(pile.suffix(4)), id: \.self) { id in
                let deep = (pile.lastIndex(of: id) ?? 0) - pile.count + 1
                Color.clear.overlay { thumb(id) }.clipShape(.rect(cornerRadius: 9)).overlay { RoundedRectangle(cornerRadius: 9).strokeBorder(.background, lineWidth: 1.5) }
                    .rotationEffect(.degrees(Double(deep) * -9)).offset(x: Double(deep) * 3).zIndex(Double(deep))
                    .transition(arrive)
            }
        }
        .frame(width: min(side, 60), height: min(side, 60)).padding(.leading, 6).accessibilityHidden(true)
    }
}

// MARK: In use

private nonisolated struct E5Picture: Identifiable { let id: String, name: String, place: String; var ordered = false }

/// Pictures from seven days on foot. Some of them should end up on paper.
struct E5Demo: View {
    @State private var pictures = [
        E5Picture(id: "lake.webp", name: "Before the rain", place: "Day one, the green lake", ordered: Ask.state == "sent"), E5Picture(id: "wood.webp", name: "Light in the kitchen", place: "Day one, evening"),
        E5Picture(id: "high.webp", name: "The upper hut", place: "Day two, 2,140 metres", ordered: Ask.state == "sent"), E5Picture(id: "barn.webp", name: "Hay barn, no hay", place: "Day three"),
        E5Picture(id: "fern.webp", name: "Fern by the spring", place: "Day four, in the shade", ordered: Ask.state == "sent"), E5Picture(id: "place-19.webp", name: "Low water", place: "Day six, first sea"),
        E5Picture(id: "place-12.webp", name: "The arch", place: "Day seven, from above"), E5Picture(id: "soup.webp", name: "What we ate every day", place: "All seven days"),
    ]
    @State private var chosen: Set<String> = Ask.state == "chosen" ? ["lake.webp", "high.webp", "fern.webp"] : []
    @State private var edit = Ask.state == "chosen" ? EditMode.active : .inactive
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let on = edit.isEditing
        List(pictures, selection: $chosen) { p in
            HStack(spacing: 14) {
                Color.clear.frame(width: 76, height: 58).overlay { Photo(p.id).scaledToFill() }.clipShape(.rect(cornerRadius: 10)).accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(p.name).font(.headline)
                    Text(p.place).font(.subheadline).foregroundStyle(.secondary)
                    if p.ordered { HStack(spacing: 5) { Image(systemName: "printer").accessibilityHidden(true); Text("At the printer") }.font(.subheadline).foregroundStyle(scheme == .dark ? Color(red: 0.45, green: 0.83, blue: 0.76) : Color(red: 0.02, green: 0.42, blue: 0.38)) }
                }
                .fixedSize(horizontal: false, vertical: true).alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
            }
            .padding(.vertical, 2).accessibilityElement(children: .combine)
        }
        .listStyle(.plain).environment(\.editMode, $edit)
        .navigationTitle(on ? "Choose pictures" : "Seven days on foot").navigationBarBackButtonHidden(on)
        .toolbar {
            if on { ToolbarItem(placement: .topBarLeading) { Button(chosen.count == pictures.count ? "None" : "All") { chosen = chosen.count == pictures.count ? [] : Set(pictures.map(\.id)) }.tint(.primary) } }
            ToolbarItem(placement: .topBarTrailing) { Button(on ? "Cancel" : "Choose") { flip(!on) }.tint(.primary) }
        }
        .safeAreaInset(edge: .bottom) {
            if on {
                ChosenBar($chosen, words: { $0 == 0 ? "None yet" : $0 == 1 ? "1 picture" : "\($0) pictures" }, thumb: { Photo($0).scaledToFill() }) {
                    Button("Delete", systemImage: "trash", role: .destructive) { withAnimation { pictures.removeAll { chosen.contains($0.id) } }; flip(false) }.labelStyle(.iconOnly).buttonStyle(.borderless).frame(minWidth: 44, minHeight: 44)
                    Button("Print") { withAnimation { for i in pictures.indices where chosen.contains(pictures[i].id) { pictures[i].ordered = true } }; flip(false) }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.large)
                }
                .padding(.horizontal, 14).padding(.bottom, 4).transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .tint(Color(red: 0.02, green: 0.44, blue: 0.40))
        .sensoryFeedback(.success, trigger: pictures.filter(\.ordered).count) { $1 > $0 }
    }
    private func flip(_ on: Bool) { withAnimation(.smooth) { edit = on ? .active : .inactive; chosen = [] } }
}
