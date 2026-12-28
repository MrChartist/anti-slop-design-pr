import SwiftUI

// MARK: The part. Copy from here.

/// The toolbar of a page one can choose things on. At rest it holds what you give it; while choosing, the same glass turns into a way out, a count, all or none, and the actions below under the thumb.
///
///     .toolbar { PickBar(picking: $picking, count: chosen.count, of: slides.count, all: { chosen = $0 ? everything : [] }) {
///         ToolbarItem(placement: .topBarTrailing) { Button("Choose") { picking = true } }
///     } acts: { ToolbarItem(placement: .bottomBar) { Button("Remove", systemImage: "trash", action: remove) } } }
///
/// The count is announced to VoiceOver as it changes. Hide the back button while choosing, so that two ways out never stand side by side.
struct PickBar<Rest: ToolbarContent, Acts: ToolbarContent>: ToolbarContent {
    @Binding var picking: Bool
    let count: Int, total: Int
    let all: (Bool) -> Void
    let rest: Rest, acts: Acts

    init(picking: Binding<Bool>, count: Int, of total: Int, all: @escaping (Bool) -> Void, @ToolbarContentBuilder rest: () -> Rest, @ToolbarContentBuilder acts: () -> Acts) {
        _picking = picking; self.count = count; self.total = total; self.all = all; self.rest = rest(); self.acts = acts()
    }

    var body: some ToolbarContent {
        if picking {
            ToolbarItem(placement: .topBarLeading) { Button("Stop choosing", systemImage: "xmark") { withAnimation(.snappy) { all(false); picking = false } }.labelStyle(.iconOnly) }
            ToolbarItem(placement: .principal) {
                Text(count == 0 ? "Choose some" : "\(count) chosen").font(.headline).monospacedDigit().contentTransition(.numericText(value: Double(count))).animation(.snappy, value: count)
                    .onChange(of: count) { _, now in AccessibilityNotification.Announcement("\(now) chosen").post() }
            }
            ToolbarItem(placement: .topBarTrailing) { Button(count == total ? "None" : "All") { withAnimation(.snappy) { all(count < total) } } }
            acts
        } else {
            rest
        }
    }
}

// MARK: In use

nonisolated private struct C4Slide: Identifiable {
    let id: Int, file: String, x: Double, y: Double, zoom: Double, words: String
    var turned = false
    static let all: [C4Slide] = [
        C4Slide(id: 1, file: "place-12.webp", x: 0.6, y: 0.4, zoom: 1, words: "The arch from the path"), C4Slide(id: 2, file: "place-12.webp", x: 0.9, y: 0.9, zoom: 2.1, words: "People on the shingle"), C4Slide(id: 3, file: "shore.webp", x: 0.5, y: 0.8, zoom: 1, words: "The far sands"),
        C4Slide(id: 4, file: "place-19.webp", x: 0.5, y: 0.2, zoom: 1, words: "Violet evening"), C4Slide(id: 5, file: "place-19.webp", x: 0.8, y: 0.9, zoom: 1.9, words: "Stones at low water"), C4Slide(id: 6, file: "lake.webp", x: 0.4, y: 0.7, zoom: 1.3, words: "The boathouse"),
        C4Slide(id: 7, file: "high.webp", x: 0.5, y: 0.6, zoom: 1, words: "First snow above the hut"), C4Slide(id: 8, file: "barn.webp", x: 0.4, y: 0.6, zoom: 1.2, words: "The red roof"), C4Slide(id: 9, file: "wood.webp", x: 0.6, y: 0.5, zoom: 1.1, words: "Light on in the kitchen"),
        C4Slide(id: 10, file: "poppies.webp", x: 0.5, y: 0.6, zoom: 1.2, words: "Poppies by the road"), C4Slide(id: 11, file: "fern.webp", x: 0.5, y: 0.4, zoom: 1.1, words: "Fern, morning"), C4Slide(id: 12, file: "agave.webp", x: 0.5, y: 0.5, zoom: 1, words: "Agave in the yard"),
        C4Slide(id: 13, file: "bread.webp", x: 0.6, y: 0.5, zoom: 1, words: "Breakfast"), C4Slide(id: 14, file: "soup.webp", x: 0.6, y: 0.4, zoom: 1, words: "After the rain"), C4Slide(id: 15, file: "banana.webp", x: 0.3, y: 0.4, zoom: 1.2, words: "The window upstairs"),
    ]
}

/// A light table with a box of slides on it. The good ones get a ring in red wax pencil.
struct C4Demo: View {
    @State private var slides = C4Slide.all
    @State private var picking = ["picking", "none"].contains(Ask.state)
    @State private var chosen: Set<Int> = Ask.state == "picking" ? [4, 6, 7] : []
    @State private var close = false
    @State private var backwards = false
    @State private var dim = false
    @State private var look: Int?
    @ScaledMetric(relativeTo: .caption) private var step = 104.0
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let shown = backwards ? Array(slides.reversed()) : slides
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: close ? step * 1.6 : step), spacing: 12)], spacing: 14) {
                ForEach(shown) { s in
                    Button { press(s) } label: { mount(s) }.buttonStyle(.plain)
                        .accessibilityLabel("Slide \(s.id), \(s.words)").accessibilityAddTraits(chosen.contains(s.id) ? .isSelected : [])
                }
            }
            .padding(.horizontal, 16).padding(.vertical, 10)
            .animation(calm ? nil : .smooth, value: close).animation(calm ? nil : .smooth, value: backwards)
        }
        .background { C4Table(dim: dim).ignoresSafeArea() }
        .overlay { if slides.isEmpty { ContentUnavailableView { Label("The table is clear", systemImage: "square.dashed") } actions: { Button("Lay them out again") { withAnimation { slides = C4Slide.all } }.buttonStyle(.glass) } } }
        .navigationTitle(picking ? "" : "Box 3, the coast").toolbarTitleDisplayMode(.inline).navigationBarBackButtonHidden(picking)
        .toolbar { PickBar(picking: $picking, count: chosen.count, of: slides.count, all: { chosen = $0 ? Set(slides.map(\.id)) : [] }) { rest } acts: { acts } }
        .navigationDestination(item: $look) { id in if let s = slides.first(where: { $0.id == id }) { Photo(s.file).scaledToFit().frame(maxWidth: .infinity, maxHeight: .infinity).background(.black).navigationTitle(s.words).toolbarTitleDisplayMode(.inline).environment(\.colorScheme, .dark) } }
        .sensoryFeedback(.selection, trigger: chosen)
    }

    /// One action by itself, two that belong together, and the rest behind one button.
    @ToolbarContentBuilder private var rest: some ToolbarContent {
        ToolbarItemGroup(placement: .topBarTrailing) {
            Button(backwards ? "First ones first" : "Last ones first", systemImage: "arrow.up.arrow.down") { backwards.toggle() }
            Button(close ? "Show more" : "Show larger", systemImage: close ? "square.grid.3x3" : "square.grid.2x2") { close.toggle() }
        }
        ToolbarSpacer(.fixed, placement: .topBarTrailing)
        ToolbarItem(placement: .topBarTrailing) {
            Menu("More", systemImage: "ellipsis") {
                Toggle("Dim the table", systemImage: "lightbulb.min", isOn: $dim)
                Button("Lay all of them out again", systemImage: "arrow.counterclockwise") { withAnimation { slides = C4Slide.all } }
            }
        }
        ToolbarSpacer(.flexible, placement: .bottomBar)
        ToolbarItem(placement: .bottomBar) { Button("Choose the good ones", systemImage: "pencil.and.outline") { withAnimation(.snappy) { picking = true } }.labelStyle(.titleAndIcon) }
    }

    @ToolbarContentBuilder private var acts: some ToolbarContent {
        ToolbarItemGroup(placement: .bottomBar) {
            ShareLink(item: slides.filter { chosen.contains($0.id) }.map(\.words).joined(separator: ", ")).disabled(chosen.isEmpty)
            Button("Turn them round", systemImage: "arrow.left.and.right.righttriangle.left.righttriangle.right") { withAnimation(calm ? nil : .smooth) { for i in slides.indices where chosen.contains(slides[i].id) { slides[i].turned.toggle() } } }.disabled(chosen.isEmpty)
        }
        ToolbarSpacer(.flexible, placement: .bottomBar)
        ToolbarItem(placement: .bottomBar) { Button("Take off the table", systemImage: "trash", role: .destructive) { withAnimation(calm ? nil : .smooth) { slides.removeAll { chosen.contains($0.id) }; chosen = []; picking = false } }.disabled(chosen.isEmpty) }
    }

    private func press(_ s: C4Slide) {
        guard picking else { look = s.id; return }
        withAnimation(calm ? nil : .easeOut(duration: 0.4)) { if chosen.contains(s.id) { chosen.remove(s.id) } else { chosen.insert(s.id) } }
    }

    /// A slide in its white frame, with its number in pencil.
    private func mount(_ s: C4Slide) -> some View {
        let on = chosen.contains(s.id)
        return VStack(spacing: 5) {
            Color.clear.aspectRatio(1.42, contentMode: .fit)
                .background { Photo(s.file).scaledToFill().scaleEffect(s.zoom, anchor: UnitPoint(x: s.x, y: s.y)).scaleEffect(x: s.turned ? -1 : 1) }
                .clipShape(.rect(cornerRadius: 4)).overlay { RoundedRectangle(cornerRadius: 4).strokeBorder(.black.opacity(0.35), lineWidth: 0.5) }
            Text("\(s.id)").font(.caption.weight(.medium)).monospacedDigit().foregroundStyle(.black.opacity(0.62)).frame(maxWidth: .infinity, alignment: .trailing)
        }
        .padding(.horizontal, 9).padding(.top, 15).padding(.bottom, 7)
        .background(Color(white: dim ? 0.80 : 0.965), in: .rect(cornerRadius: 7)).overlay { RoundedRectangle(cornerRadius: 7).strokeBorder(.black.opacity(0.16), lineWidth: 0.7) }
        .overlay { WaxRing().trim(from: 0, to: on ? 1 : 0).stroke(Color(red: 0.86, green: 0.10, blue: 0.08), style: StrokeStyle(lineWidth: 4, lineCap: .round)).padding(3).opacity(on ? 0.9 : 0) }
        .contentShape(.rect)
    }
}

/// A ring drawn in a hurry: it goes round once and a bit, and does not meet itself.
nonisolated private struct WaxRing: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path()
        for i in 0...64 {
            let u: Double = Double(i) / 64, a: Double = -2.1 + u * 7.3, k: Double = 0.90 + 0.13 * u + 0.025 * sin(a * 3)
            let at = CGPoint(x: r.midX + cos(a) * r.width / 2 * k, y: r.midY + sin(a) * r.height / 2 * k)
            if i == 0 { p.move(to: at) } else { p.addLine(to: at) }
        }
        return p
    }
}

/// Milk glass with lamps below. In the dark it is the only light in the room.
private struct C4Table: View {
    let dim: Bool
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        let light: Double = scheme == .dark ? (dim ? 0.10 : 0.22) : (dim ? 0.62 : 0.88)
        Color(red: light * 0.98, green: light, blue: min(1, light * 1.03)).animation(.smooth, value: dim)
    }
}
