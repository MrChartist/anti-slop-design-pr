import SwiftUI

// MARK: The part. Copy from here.

/// A page that opens with a picture and its name in large letters. Scrolling carries the very same name up into the bar, where it becomes the title.
///
///     TravellingTitle("The arch walk", under: "Nine kilometres, four hours") { Image("arch").resizable().scaledToFill() } content: {
///         Text("Start at the upper car park …")
///     }
///
/// It must stand inside a NavigationStack. Pulling down stretches the picture. With reduced motion the name does not travel: one fades out, the other in.
struct TravellingTitle<Picture: View, Content: View>: View {
    let title: String, under: String
    var tall = 460.0
    let picture: Picture, content: Content
    @Binding var spot: ScrollPosition
    @State private var gone = 0.0
    @State private var size = CGSize(width: 200, height: 48)
    @State private var underTall = 24.0
    @ScaledMetric(relativeTo: .largeTitle) private var big = 42.0
    @ScaledMetric(relativeTo: .headline) private var small = 17.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ title: String, under: String, tall: Double = 460, spot: Binding<ScrollPosition> = .constant(ScrollPosition()), @ViewBuilder picture: () -> Picture, @ViewBuilder content: () -> Content) {
        self.title = title; self.under = under; self.tall = tall; _spot = spot; self.picture = picture(); self.content = content()
    }

    var body: some View {
        GeometryReader { room in
            let bar: Double = room.safeAreaInsets.top - 27, wide: Double = room.size.width + room.safeAreaInsets.leading + room.safeAreaInsets.trailing
            let rest: Double = tall - 24 - underTall - 4 - size.height / 2, y: Double = max(bar, rest - gone), way: Double = min(1, max(0, 1 - (y - bar) / 190))
            ScrollView {
                VStack(alignment: .leading, spacing: 0) { head; content.frame(maxWidth: .infinity, alignment: .leading) }
            }
            .scrollPosition($spot)
            .onScrollGeometryChange(for: Double.self) { $0.contentOffset.y } action: { _, now in gone = now }
            .ignoresSafeArea(edges: .top)
            .overlay(alignment: .topLeading) { name(way, y: y, wide: wide).ignoresSafeArea(edges: .top) }
            .toolbar { ToolbarItem(placement: .principal) { Text(title).font(.headline).lineLimit(1).opacity(way > 0.97 ? 1 : 0).accessibilityHidden(way <= 0.97) } }
            .navigationTitle(title).toolbarTitleDisplayMode(.inline)
            .animation(.smooth(duration: 0.2), value: way > 0.97)
        }
    }

    private var head: some View {
        let tall = tall
        return Color.clear.frame(height: tall)
            .background { picture.frame(minWidth: 0, maxWidth: .infinity, minHeight: 0, maxHeight: .infinity).clipped().overlay { LinearGradient(colors: [.black.opacity(0.25), .clear, .black.opacity(0.70)], startPoint: .top, endPoint: .bottom) } }
            .visualEffect { view, box in let pull: Double = max(0, box.frame(in: .scrollView).minY); return view.scaleEffect((tall + pull) / tall, anchor: .bottom) }
            .overlay(alignment: .bottomLeading) { Text(under).font(.title3).foregroundStyle(.white).fixedSize(horizontal: false, vertical: true).onGeometryChange(for: Double.self) { $0.size.height } action: { underTall = $0 }.padding(.horizontal, 24).padding(.bottom, 24) }
    }

    /// The name lies above the page and is placed by hand: low and large at first, in the middle of the bar at the end.
    private func name(_ way: Double, y: Double, wide: Double) -> some View {
        let ease: Double = calm ? 0 : way * way * (3 - 2 * way), k: Double = 1 + (small / big - 1) * ease, start: Double = 24 + size.width / 2
        return Text(title).font(.system(size: big, weight: .bold)).tracking(-0.8).lineLimit(1).minimumScaleFactor(0.5)
            .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
            .foregroundStyle(.white).scaleEffect(k).frame(width: max(0, wide - 48), alignment: .leading)
            .position(x: wide / 2 + (wide / 2 - start) * ease, y: y).opacity(calm ? 1 - way * 1.6 : way > 0.97 ? 0 : 1)
            .allowsHitTesting(false).accessibilityAddTraits(.isHeader)
    }
}

// MARK: In use

/// One walk along the cliffs, read on the evening before.
struct C3Demo: View {
    nonisolated enum Kind: String, CaseIterable { case picture = "Over a photograph", large = "Large", inline = "Small from the start" }
    @State private var kind: Kind = ["large": .large, "inline": .inline][Ask.state ?? ""] ?? .picture
    @State private var spot = ScrollPosition()

    var body: some View {
        Group {
            if kind == .picture {
                TravellingTitle("The arch walk", under: "Nine kilometres, four hours with a swim", spot: $spot) { Photo("place-12.webp").scaledToFill() } content: { C3Walk().padding(24) }
            } else {
                ScrollView { C3Walk().padding(.horizontal, 20).padding(.vertical, 12) }
                    .navigationTitle("The arch walk").navigationSubtitle("Nine kilometres, four hours").toolbarTitleDisplayMode(kind == .large ? .large : .inline)
            }
        }
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("Kind of title", systemImage: "textformat.size") { Picker("Kind of title", selection: $kind) { ForEach(Kind.allCases, id: \.self) { Text($0.rawValue) } } } } }
        .task { if Ask.state == "small" { try? await Task.sleep(for: .milliseconds(300)); spot.scrollTo(y: 470) } else if Ask.state == "half" { try? await Task.sleep(for: .milliseconds(300)); spot.scrollTo(y: 190) } }
    }
}

private struct C3Walk: View {
    private let steps: [(String, String)] = [
        ("Up from the car park", "The steepest part comes first. Twenty minutes, on grass, with nothing to hold on to when it is wet."),
        ("Along the edge", "Keep the fence on your right. The path has moved inland since the winter, so older maps are wrong here."),
        ("Down to the water", "A hundred and forty steps. The last ten are gone and there is a rope instead."),
        ("Through the arch", "Only at low water, which is at ten past three. Leave the beach by half past four."),
        ("Back over the hill", "Longer but gentle, with the wind behind you. The bench at the top looks west."),
    ]
    var body: some View {
        VStack(alignment: .leading, spacing: 26) {
            VStack(alignment: .leading, spacing: 8) {
                C3Hill().fill(Color(red: 0.42, green: 0.52, blue: 0.16)).frame(height: 96).accessibilityLabel("Heights along the way: up to 120 metres at the start, down to the sea in the middle, and up again")
                HStack { Text("Car park"); Spacer(); Text("Sea"); Spacer(); Text("Car park") }.font(.footnote).foregroundStyle(.secondary)
            }
            ForEach(steps, id: \.0) { step in
                VStack(alignment: .leading, spacing: 4) { Text(step.0).font(.title3.weight(.semibold)).accessibilityAddTraits(.isHeader); Text(step.1).lineHeight(.multiple(factor: 1.35)) }
            }
            Text("The gate at the upper car park closes at six in winter. If you are late, walk down to the road and ring the bell at the barrier.").lineHeight(.multiple(factor: 1.35)).foregroundStyle(.secondary)
        }
        .fixedSize(horizontal: false, vertical: true).frame(maxWidth: 620, alignment: .leading).frame(maxWidth: .infinity)
    }
}

/// The walk seen from the side.
nonisolated private struct C3Hill: Shape {
    func path(in r: CGRect) -> Path {
        let high: [Double] = [0.30, 0.62, 0.94, 0.86, 0.90, 0.70, 0.22, 0.03, 0.03, 0.40, 0.74, 0.66, 0.44, 0.30]
        let step: Double = r.width / Double(high.count - 1)
        func at(_ i: Int) -> CGPoint { CGPoint(x: r.minX + Double(i) * step, y: r.maxY - high[i] * r.height) }
        var p = Path(); p.move(to: CGPoint(x: r.minX, y: r.maxY)); p.addLine(to: at(0))
        for i in 1..<high.count { let a = at(i - 1), b = at(i), m: Double = (a.x + b.x) / 2; p.addCurve(to: b, control1: CGPoint(x: m, y: a.y), control2: CGPoint(x: m, y: b.y)) }
        p.addLine(to: CGPoint(x: r.maxX, y: r.maxY)); p.closeSubpath(); return p
    }
}
