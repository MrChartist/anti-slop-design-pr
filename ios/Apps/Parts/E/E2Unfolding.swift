import SwiftUI

// MARK: The part. Copy from here.

/// Dresses the system `DisclosureGroup`: what is inside opens like a folded leaflet, two halves swinging out from a crease in the middle.
///
///     DisclosureGroup("Heating", isExpanded: $open[alone: "heating"]) { Text("Turn the tap by the stove.") }
///         .disclosureGroupStyle(.unfolding(paper: .white))
///
/// `$open` is a `Set`. `[alone:]` closes the others, `[also:]` lets several stay open.
/// VoiceOver hears a button that is open or closed. With reduced motion the inside fades in and nothing swings.
struct Unfolding: DisclosureGroupStyle {
    var paper = Color(.systemBackground)
    func makeBody(configuration: Configuration) -> some View { UnfoldingRow(configuration: configuration, paper: paper) }
}

extension DisclosureGroupStyle where Self == Unfolding {
    static func unfolding(paper: Color) -> Unfolding { Unfolding(paper: paper) }
}

extension Set {
    nonisolated subscript(alone id: Element) -> Bool { get { contains(id) } set { if newValue { self = [id] } else { remove(id) } } }
    nonisolated subscript(also id: Element) -> Bool { get { contains(id) } set { if newValue { insert(id) } else { remove(id) } } }
}

private struct UnfoldingRow: View {
    let configuration: DisclosureGroupStyleConfiguration
    let paper: Color
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let open = configuration.isExpanded
        VStack(alignment: .leading, spacing: 0) {
            Button { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.6, bounce: 0.1)) { configuration.isExpanded.toggle() } } label: {
                HStack(spacing: 12) {
                    configuration.label.frame(maxWidth: .infinity, alignment: .leading).multilineTextAlignment(.leading)
                    Image(systemName: "chevron.down").font(.footnote.weight(.bold)).foregroundStyle(.secondary).rotationEffect(.degrees(open ? -180 : 0)).accessibilityHidden(true)
                }
                .frame(minHeight: 56).contentShape(.rect)
            }
            .buttonStyle(.plain).accessibilityValue(open ? "Open" : "Closed")
            if calm { if open { configuration.content.transition(.opacity) } } else { Unfold(amount: open ? 1 : 0, paper: paper, content: configuration.content) }
        }
        .sensoryFeedback(.impact(flexibility: .soft, intensity: 0.7), trigger: open)
    }
}

/// The inside between shut (0) and flat (1).
private struct Unfold<Content: View>: View, Animatable {
    nonisolated var amount: Double
    let paper: Color
    let content: Content
    nonisolated var animatableData: Double { get { amount } set { amount = newValue } }

    var body: some View {
        let a: Double = min(1, max(0, amount)), flat = a > 0.995
        FoldRoom(amount: a) {
            content.opacity(flat ? 1 : 0).allowsHitTesting(flat).accessibilityHidden(!flat)
            if !flat, a > 0.002 { half(a, top: true); half(a, top: false) }
        }
    }
    private func half(_ a: Double, top: Bool) -> some View {
        content.background(paper).overlay { Color.black.opacity((1 - a) * (top ? 0.30 : 0.10)) }
            .clipShape(HalfSheet(top: top)).modifier(Crease(amount: a, top: top)).allowsHitTesting(false).accessibilityHidden(true)
    }
}

private nonisolated struct HalfSheet: Shape {
    let top: Bool
    func path(in box: CGRect) -> Path { Path(CGRect(x: box.minX, y: top ? box.minY : box.midY, width: box.width, height: box.height / 2)) }
}

/// Turns one half about its outer edge, away from the eye.
private nonisolated struct Crease: GeometryEffect {
    var amount: Double
    let top: Bool
    static let eye = 900.0
    /// How tall both halves look together while they are still at an angle.
    static func height(_ full: Double, _ amount: Double) -> Double { let half = full / 2, away = half * sin(acos(amount)); return 2 * half * amount / (1 + away / eye) }

    func effectValue(size: CGSize) -> ProjectionTransform {
        let angle = acos(amount) * (top ? -1 : 1), axis: CGFloat = top ? 0 : size.height
        var depth = CATransform3DIdentity; depth.m34 = -1 / Crease.eye
        var t = CATransform3DMakeTranslation(-size.width / 2, -axis, 0)
        t = CATransform3DConcat(t, CATransform3DMakeRotation(angle, 1, 0, 0))
        t = CATransform3DConcat(t, depth)
        t = CATransform3DConcat(t, CATransform3DMakeTranslation(size.width / 2, axis, 0))
        return ProjectionTransform(t)
    }
}

private nonisolated struct FoldRoom: Layout {
    let amount: Double
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let full = subviews.first?.sizeThatFits(ProposedViewSize(width: proposal.width, height: nil)) ?? .zero
        return CGSize(width: full.width, height: Crease.height(full.height, amount))
    }
    func placeSubviews(in box: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let wish = ProposedViewSize(width: box.width, height: nil)
        for (i, view) in subviews.enumerated() { view.place(at: CGPoint(x: box.minX, y: i == 2 ? box.maxY : box.minY), anchor: i == 2 ? .bottomLeading : .topLeading, proposal: wish) }
    }
}

// MARK: In use

private nonisolated struct E2Note: Identifiable { let id: String, words: String; var act: String? = nil }

/// The leaflet that lies on the table of a borrowed cabin.
struct E2Demo: View {
    @State private var open: Set<String> = Ask.state == "several" ? ["Warm water", "The stove"] : ["The stove"]
    @State private var single = Ask.state != "several"
    @Environment(\.colorScheme) private var scheme
    private let notes = [
        E2Note(id: "The key", words: "It lives under the third flower pot. Lock twice, the door is old and only shuts on the second turn."),
        E2Note(id: "The stove", words: "Open the lower flap first, then light two small logs. Close the flap when they burn well. Ash goes in the iron bucket, never in the bin."),
        E2Note(id: "Warm water", words: "Turn the red tap by the stove. It takes twenty minutes, so do it before the walk and not after."),
        E2Note(id: "If the light goes out", words: "The fuses are behind the coats. Push the one that points down back up. Candles are in the bread tin."),
        E2Note(id: "Before you leave", words: "Red tap off, windows shut, bed linen in the basket. Take your rubbish down to the road."),
    ]

    var body: some View {
        let paper = scheme == .dark ? Color(red: 0.15, green: 0.18, blue: 0.17) : Color(red: 0.97, green: 0.98, blue: 0.96)
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("How the house works").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).padding(.top, 26).padding(.bottom, 12).accessibilityAddTraits(.isHeader)
                ForEach(notes) { note in
                    Divider()
                    DisclosureGroup(isExpanded: single ? $open[alone: note.id] : $open[also: note.id]) {
                        Text(note.words).font(.body).lineSpacing(3).fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 2).padding(.bottom, 20)
                    } label: { Text(note.id).font(.title3.weight(.semibold)) }
                    .disclosureGroupStyle(.unfolding(paper: paper))
                }
            }
            .padding(.horizontal, 24).padding(.bottom, 18).background(paper, in: .rect(cornerRadius: 6)).padding(.horizontal, 14).padding(.top, 190).padding(.bottom, 40)
        }
        .background { Photo("wood.webp").scaledToFill().overlay(.black.opacity(0.25)).ignoresSafeArea().accessibilityHidden(true) }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu("How notes open", systemImage: "ellipsis") {
                    Picker("How notes open", selection: $single) { Text("One at a time").tag(true); Text("Several").tag(false) }.pickerStyle(.inline)
                }
            }
        }
        .onChange(of: single) { if single, open.count > 1, let first = notes.first(where: { open.contains($0.id) }) { withAnimation(.smooth) { open = [first.id] } } }
    }
}
