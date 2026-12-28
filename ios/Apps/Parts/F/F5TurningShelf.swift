import SwiftUI

// MARK: The part. Copy from here.

/// Things on a shelf that turn to face you as they reach the middle, and turn away as they leave it. It always stops with one thing in the middle and its neighbours looking in from both sides.
///
///     TurningShelf(packets, chosen: $chosen) { SeedPacket($0) }
///
/// `chosen` is the id of the one in the middle; set it to move the shelf. Every stop can be felt.
/// The system scrolls, so VoiceOver and a keyboard work as they do in any scroll view. With reduced motion nothing turns.
struct TurningShelf<Item: Identifiable, Thing: View>: View {
    let items: [Item]
    @Binding var chosen: Item.ID?
    let share: Double, gap: Double
    let thing: (Item) -> Thing
    @State private var wide = 393.0
    @Environment(\.accessibilityReduceMotion) private var calm

    /// `share` is how much of the width one thing takes.
    init(_ items: [Item], chosen: Binding<Item.ID?>, share: Double = 0.62, gap: Double = 18, @ViewBuilder thing: @escaping (Item) -> Thing) { self.items = items; _chosen = chosen; self.share = share; self.gap = gap; self.thing = thing }

    var body: some View {
        let one = wide * share, step = one + gap, middle = wide / 2, still = calm
        ScrollView(.horizontal) {
            LazyHStack(spacing: gap) {
                ForEach(items) { item in
                    thing(item).frame(width: one)
                        .visualEffect { view, place in
                            let far: Double = min(1.6, max(-1.6, (Double(place.frame(in: .named("turning shelf")).midX) - middle) / step)), turn: Double = still ? 0 : far * -34
                            return view.rotation3DEffect(.degrees(turn), axis: (x: 0, y: 1, z: 0), anchor: far > 0 ? .leading : .trailing, perspective: 0.45).scaleEffect(1 - abs(far) * 0.07, anchor: .bottom).brightness(-abs(far) * 0.10)
                        }
                }
            }
            .scrollTargetLayout()
        }
        .contentMargins(.horizontal, max(0, (wide - one) / 2), for: .scrollContent)
        .scrollTargetBehavior(.viewAligned).scrollPosition(id: $chosen, anchor: .center).scrollIndicators(.hidden).scrollClipDisabled()
        .coordinateSpace(.named("turning shelf"))
        .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 }
        .sensoryFeedback(.selection, trigger: chosen)
    }
}

// MARK: In use

private nonisolated struct F5Seed: Identifiable { let id: String, file: String, latin: String, paper: Color, ink: Color, when: String, how: String }

/// Seeds that may be sown while there is still snow.
struct F5Demo: View {
    @State private var chosen: String? = Ask.state == "last" ? "Agave" : "Fern"
    @State private var basket: Set<String> = []
    @Environment(\.colorScheme) private var scheme
    private let seeds = [
        F5Seed(id: "Field poppy", file: "poppies.webp", latin: "Papaver rhoeas", paper: Color(red: 0.90, green: 0.24, blue: 0.14), ink: .white, when: "January, on the snow", how: "Throw them on top and do not cover them. They sink in with the thaw."),
        F5Seed(id: "Fern", file: "fern.webp", latin: "Dryopteris filix-mas", paper: Color(red: 0.12, green: 0.33, blue: 0.24), ink: .white, when: "Any month, indoors", how: "Dust the spores on wet peat under glass. Then nothing happens for six weeks."),
        F5Seed(id: "Banana", file: "banana.webp", latin: "Musa basjoo", paper: Color(red: 0.98, green: 0.80, blue: 0.22), ink: .black, when: "January, by the heater", how: "Lay the seeds in warm water for two days before they go into the pot."),
        F5Seed(id: "Brown lentil", file: "soup.webp", latin: "Lens culinaris", paper: Color(red: 0.78, green: 0.44, blue: 0.22), ink: .black, when: "From late March", how: "Two centimetres deep, next to something they can lean on."),
        F5Seed(id: "Agave", file: "agave.webp", latin: "Agave americana", paper: Color(red: 0.70, green: 0.80, blue: 0.76), ink: .black, when: "February, on the sill", how: "Sand on top, water from below. After that, patience."),
    ]

    var body: some View {
        let now = seeds.first { $0.id == chosen } ?? seeds[0], taken = basket.contains(now.id)
        ScrollView {
            VStack(spacing: 30) {
                TurningShelf(seeds, chosen: $chosen) { packet($0) }.frame(height: 372).padding(.top, 12)
                VStack(alignment: .leading, spacing: 6) {
                    Text(now.when).font(.title2.bold()).tracking(-0.3)
                    Text(now.how).font(.body)
                    Button(taken ? "In the basket" : "Put in the basket", systemImage: taken ? "checkmark" : "basket") { withAnimation(.snappy) { basket.formSymmetricDifference([now.id]) } }
                        .buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.large).contentTransition(.symbolEffect(.replace)).padding(.top, 14)
                }
                .fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 24).id(now.id).transition(.opacity)
            }
            .animation(.easeInOut(duration: 0.25), value: chosen)
        }
        .background { (scheme == .dark ? Color(red: 0.10, green: 0.12, blue: 0.11) : Color(red: 0.90, green: 0.93, blue: 0.88)).ignoresSafeArea() }
        .navigationTitle("Sow in winter").toolbarTitleDisplayMode(.inline).tint(Color(red: 0.13, green: 0.38, blue: 0.27))
        .toolbar { if !basket.isEmpty { ToolbarItem(placement: .topBarTrailing) { Text("\(basket.count) in the basket").font(.subheadline).monospacedDigit().fixedSize().padding(.horizontal, 6) } } }
        .sensoryFeedback(.success, trigger: basket.count) { $1 > $0 }
    }

    private func packet(_ s: F5Seed) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Rectangle().fill(s.ink.opacity(0.10)).frame(height: 26).overlay(alignment: .bottom) { Rectangle().fill(.black.opacity(0.22)).frame(height: 1) }
            VStack(alignment: .leading, spacing: 0) {
                Text(s.id).font(.title.weight(.heavy)).fontWidth(.condensed).lineLimit(1).minimumScaleFactor(0.6)
                Text(s.latin).font(.callout.italic()).lineLimit(1).minimumScaleFactor(0.7)
            }
            .foregroundStyle(s.ink).padding(.horizontal, 16).padding(.vertical, 12)
            Color.clear.overlay { Photo(s.file).scaledToFill() }.clipped().accessibilityHidden(true)
            Rectangle().fill(.black.opacity(0.10)).frame(height: 14)
        }
        .background(s.paper).clipShape(.rect(cornerRadius: 3)).dynamicTypeSize(...DynamicTypeSize.accessibility1).accessibilityElement(children: .combine)
    }
}
