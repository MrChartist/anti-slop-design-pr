import SwiftUI

/// The whole screen is the dial, so nobody has to look for a button: drag up or down anywhere, press anywhere to play or stop.
struct DialView: View {
    @Environment(Radio.self) private var radio
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.dynamicTypeSize) private var type
    @State private var from: Double?
    @State private var sheet: Sheet? = Launch.screen.flatMap(Sheet.init)
    @State private var car = Launch.screen == "car"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 54.0
    enum Sheet: String, Identifiable { case stations, sleep, about; var id: String { rawValue } }

    var body: some View {
        @Bindable var radio = radio
        let station = radio.station, ink = station.ink.colour
        NavigationStack {
            ZStack(alignment: .bottomLeading) {
                Poster(needle: radio.needle, noise: radio.noise, playing: radio.playing || Launch.screen != nil, room: car ? 0.66 : type.isAccessibilitySize ? 0.76 : 1).ignoresSafeArea()
                Scale(needle: radio.needle, ink: ink).ignoresSafeArea(edges: .top)
                VStack(alignment: .leading, spacing: 10) {
                    Text(station.at.formatted(.number.precision(.fractionLength(1)))).font(.title3.weight(.semibold)).monospacedDigit()
                    Text(station.name).font(.system(size: car ? big * 1.45 : big, weight: .bold).width(.expanded)).tracking(-1.5).tightLines().minimumScaleFactor(0.6).fixedSize(horizontal: false, vertical: true)
                    Text(radio.trouble ?? line).font(.body.weight(.medium)).monospacedDigit()
                }
                .foregroundStyle(ink).opacity(1 - radio.noise).padding(.leading, 24).padding(.trailing, 60).padding(.bottom, 18)
                .dynamicTypeSize(...DynamicTypeSize.accessibility2)
            }
            .contentShape(.rect)
            .onTapGesture { radio.toggle() }
            .gesture(tune)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Dial").accessibilityValue("\(station.name.flat), \(radio.playing ? "playing" : "stopped")")
            .accessibilityAdjustableAction { radio.step($0 == .increment ? 1 : -1) }
            .accessibilityAction { radio.toggle() }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) { Button("Driving", systemImage: car ? "car.fill" : "car") { withAnimation(calm ? nil : .smooth) { car.toggle() } } }
                ToolbarItemGroup(placement: .bottomBar) {
                    Button(radio.playing ? "Stop" : "Play", systemImage: radio.playing ? "pause.fill" : "play.fill") { radio.toggle() }.contentTransition(.symbolEffect(.replace))
                    Button(radio.saved.contains(station.id) ? "Forget" : "Keep", systemImage: radio.saved.contains(station.id) ? "heart.fill" : "heart") { if !radio.saved.insert(station.id).inserted { radio.saved.remove(station.id) } }
                }
                ToolbarSpacer(.flexible, placement: .bottomBar)
                ToolbarItemGroup(placement: .bottomBar) {
                    Button("Sleep", systemImage: radio.sleepAt == nil ? "moon" : "moon.fill") { sheet = .sleep }
                    Button("About this station", systemImage: "info") { sheet = .about }
                    Button("Stations", systemImage: "list.bullet") { sheet = .stations }
                }
            }
            .tint(ink)
        }
        .sheet(item: $sheet) { which in switch which { case .stations: StationsView(); case .sleep: SleepView(); case .about: AboutView(station: station) } }
        .sensoryFeedback(.impact(weight: .medium), trigger: radio.index)
        .sensoryFeedback(.impact(weight: .light), trigger: radio.playing)
        .environment(\.colorScheme, station.ink[0] > 0.6 ? .dark : .light)
    }

    private var line: String {
        if let end = radio.sleepAt { return "Goes quiet at \(end.formatted(date: .omitted, time: .shortened))" }
        return radio.playing ? "Drag up or down to look for another" : "Press anywhere to listen"
    }

    private var tune: some Gesture {
        DragGesture(minimumDistance: 10).onChanged { move in
            if from == nil { from = radio.needle }
            let want = (from ?? 0) - move.translation.height / 210, near = want.rounded(), off = want - near
            // the needle leans towards a station, as a good old dial does
            radio.needle = min(Double(Station.all.count - 1) + 0.15, max(-0.15, near + off * min(1, 0.35 + abs(off) * 1.3)))
        }
        .onEnded { move in
            let goal = ((from ?? 0) - move.predictedEndTranslation.height / 210).rounded(); from = nil
            withAnimation(calm ? nil : .spring(duration: 0.55, bounce: 0.18)) { radio.needle = min(Double(Station.all.count - 1), max(0, goal)) }
            radio.info()
        }
    }
}

/// The printed scale at the edge. It runs past a needle that stands still.
struct Scale: View, Animatable {
    nonisolated var needle: Double
    nonisolated var animatableData: Double { get { needle } set { needle = newValue } }
    let ink: Color

    var body: some View {
        Canvas { space, size in
            let all = Station.all, a = min(all.count - 1, max(0, Int(needle.rounded(.down)))), b = min(all.count - 1, a + 1), now = all[a].at + (all[b].at - all[a].at) * min(1, max(0, needle - Double(a))), step = 58.0, mid = size.height * 0.47
            for tenth in stride(from: Int(Station.low * 5), through: Int(Station.high * 5), by: 1) {
                let at = Double(tenth) / 5, y = mid + (at - now) * step; guard y > -20, y < size.height + 20 else { continue }
                let whole = tenth % 5 == 0, long = whole ? 22.0 : 10.0
                space.fill(Path(CGRect(x: size.width - long, y: y - 1, width: long, height: 2)), with: .color(ink.opacity(whole ? 0.9 : 0.45)))
                if whole, abs(y - mid) > 16 { space.draw(Text("\(Int(at))").font(.footnote.weight(.semibold).width(.condensed)).foregroundStyle(ink), at: CGPoint(x: size.width - 38, y: y)) }
            }
            for s in all { let y = mid + (s.at - now) * step; space.fill(Path(ellipseIn: CGRect(x: size.width - 36, y: y - 5, width: 10, height: 10)), with: .color(ink)) }
            space.fill(Path(CGRect(x: size.width - 58, y: mid - 1.5, width: 58, height: 3)), with: .color(ink))
        }
        .accessibilityHidden(true)
    }
}
