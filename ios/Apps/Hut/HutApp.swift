import SwiftUI

@main struct HutApp: App {
    @State private var trips = Trips()
    @State private var tab = ["stay": 1, "code": 1, "none": 1, "past": 1][Launch.screen ?? ""] ?? 0
    var body: some Scene {
        WindowGroup {
            TabView(selection: $tab) {
                Tab("The path", systemImage: "point.topleft.down.to.point.bottomright.curvepath", value: 0) { PathView(done: { tab = 1 }) }
                Tab("My nights", systemImage: "moon.stars", value: 1) { NightsView(find: { tab = 0 }) }
            }
            .environment(trips).tint(tab == 0 ? Color(red: 0.72, green: 0.93, blue: 0.82) : .pine)
        }
    }
}

/// Drag to walk. The hut you come to fills the sky.
struct PathView: View {
    let done: () -> Void
    @State private var at: Double = ["path": 7.4, "between": 9.6, "top": 15.2][Launch.screen ?? ""] ?? 7.4
    @State private var from: Double?
    @State private var open: Hut? = ["hut", "nights", "beds", "pay"].contains(Launch.screen) ? Hut.named("lake") : nil
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var big = 38.0
    @Namespace private var space

    private var near: Hut { Hut.all.min { abs($0.km - at) < abs($1.km - at) }! }

    var body: some View {
        let hut = near, there = abs(hut.km - at) < 0.5
        NavigationStack {
            GeometryReader { room in
                ZStack(alignment: .bottom) {
                    ForEach(Hut.all) { h in
                        let off = (h.km - at) / 4.4
                        Color.clear.pictureGround(h.picture).frame(width: room.size.width, height: room.size.height * 0.74).scaleEffect(1.06).offset(x: calm ? 0 : off * 46).opacity(max(0, 1 - max(0, abs(h.km - at) - 0.5) / 1.8)).frame(maxHeight: .infinity, alignment: .top)
                    }
                    Ridge(at: at).frame(height: room.size.height * 0.56)
                    VStack(alignment: .leading, spacing: 8) {
                        Text(there ? hut.name : "\(walk(Trail.minutes(to: at)))\nfrom the road").font(.system(size: big, weight: .bold)).tracking(-0.8).tightLines().contentTransition(.opacity).fixedSize(horizontal: false, vertical: true)
                        Text(there ? "\(walk(Trail.minutes(to: hut.km))) on foot, and \(Int((hut.high - 860) / 10) * 10) m higher than the road." : at < hut.km ? "\(hut.name) comes in \(walk(Trail.minutes(to: hut.km) - Trail.minutes(to: at)))." : "\(hut.name) lies \((at - hut.km).formatted(.number.precision(.fractionLength(1)))) km behind you.").monospacedDigit().fixedSize(horizontal: false, vertical: true)
                        Button { open = there ? hut : nil; if !there { withAnimation(calm ? nil : .smooth(duration: 0.8)) { at = hut.km } } } label: { Text(there ? "Sleep here from \(hut.price.formatted(.currency(code: "EUR").precision(.fractionLength(0))))" : "Walk to it").frame(maxWidth: .infinity) }
                            .buttonStyle(.glassProminent).tint(.white).foregroundStyle(Color(red: 0.05, green: 0.20, blue: 0.14)).controlSize(.large).padding(.top, 8).matchedTransitionSource(id: "hut", in: space)
                    }
                    .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 14).dynamicTypeSize(...DynamicTypeSize.accessibility1)
                }
                .contentShape(.rect)
                .gesture(DragGesture(minimumDistance: 6).onChanged { move in
                    if from == nil { from = at }
                    at = min(Trail.long, max(0, (from ?? at) - move.translation.width / room.size.width * 7))
                }.onEnded { move in
                    let goal = min(Trail.long, max(0, (from ?? at) - move.predictedEndTranslation.width / room.size.width * 7)); from = nil
                    let stop = Hut.all.first { abs($0.km - goal) < 1.1 }?.km ?? goal
                    withAnimation(calm ? nil : .smooth(duration: 0.7)) { at = stop }
                })
                .accessibilityElement(children: .contain).accessibilityAdjustableAction { way in let i = Hut.all.firstIndex(of: near)!; at = Hut.all[min(3, max(0, i + (way == .increment ? 1 : -1)))].km }
            }
            .ignoresSafeArea(edges: .top)
            .background(Color(red: 0.05, green: 0.13, blue: 0.10))
            .environment(\.colorScheme, .dark)
            .fullScreenCover(item: $open) { h in HutView(hut: h, done: { open = nil; done() }).navigationTransition(.zoom(sourceID: "hut", in: space)) }
        }
        .sensoryFeedback(.impact(weight: .light), trigger: near.id + (there ? "!" : ""))
    }
}

/// The mountain cut open: the path is its edge.
struct Ridge: View, Animatable {
    nonisolated var at: Double
    nonisolated var animatableData: Double { get { at } set { at = newValue } }

    var body: some View {
        Canvas { space, size in
            let seen = 7.0, k = size.width / seen, mid = size.width * 0.5
            func x(_ km: Double) -> Double { mid + (km - at) * k }
            // the camera climbs too, so that you always stand at the same height on the screen
            let eye = (0...20).reduce(0.0) { $0 + Trail.high(at - 1.6 + 3.2 * Double($1) / 20) } / 21
            func y(_ high: Double) -> Double { size.height * 0.23 - (high - eye) * 0.15 }
            var land = Path(); land.move(to: CGPoint(x: -4, y: size.height + 60))
            for px in stride(from: -4.0, through: size.width + 4, by: 3) { land.addLine(to: CGPoint(x: px, y: y(Trail.high(at + (px - mid) / k)))) }
            land.addLine(to: CGPoint(x: size.width + 4, y: size.height + 60)); land.closeSubpath()
            space.fill(land, with: .linearGradient(Gradient(colors: [Color(red: 0.10, green: 0.25, blue: 0.19), Color(red: 0.05, green: 0.13, blue: 0.10)]), startPoint: CGPoint(x: 0, y: size.height * 0.15), endPoint: CGPoint(x: 0, y: size.height * 0.55)))
            // firs that stand where they stand
            for i in 0..<130 {
                let km = Double(i) * 0.14 + 0.05 * sin(Double(i) * 9.1), px = x(km); guard px > -20, px < size.width + 20 else { continue }
                let high = Trail.high(km), tall = (24 + 18 * abs(sin(Double(i) * 5.3))) * max(0, 1 - (high - 900) / 1250); guard tall > 5, !Hut.all.contains(where: { abs($0.km - km) < 0.24 }) else { continue }
                let foot = y(high) + 3; var fir = Path(); fir.addLines([CGPoint(x: px - tall * 0.22, y: foot), CGPoint(x: px, y: foot - tall), CGPoint(x: px + tall * 0.22, y: foot)]); fir.closeSubpath(); space.fill(fir, with: .color(Color(red: 0.07, green: 0.19, blue: 0.145)))
            }
            for h in Hut.all {
                let px = x(h.km), foot = y(Trail.high(h.km)) + 2; guard px > -40, px < size.width + 40 else { continue }
                space.fill(Path(CGRect(x: px - 13, y: foot - 15, width: 26, height: 16)), with: .color(Color(red: 0.42, green: 0.26, blue: 0.15)))
                var roof = Path(); roof.addLines([CGPoint(x: px - 19, y: foot - 13), CGPoint(x: px, y: foot - 30), CGPoint(x: px + 19, y: foot - 13)]); roof.closeSubpath(); space.fill(roof, with: .color(Color(red: 0.93, green: 0.91, blue: 0.86)))
                space.fill(Path(CGRect(x: px - 4, y: foot - 10, width: 8, height: 7)), with: .color(Color(red: 1, green: 0.82, blue: 0.42)))
            }
            // you
            let foot = y(Trail.high(at)); if !Hut.all.contains(where: { abs($0.km - at) < 0.12 }) { space.fill(Path(ellipseIn: CGRect(x: mid - 4.5, y: foot - 27, width: 9, height: 9)), with: .color(.white)); space.fill(Path(roundedRect: CGRect(x: mid - 4.5, y: foot - 17, width: 9, height: 18), cornerRadius: 4), with: .color(.white)) }
        }
        .accessibilityHidden(true)
    }
}
