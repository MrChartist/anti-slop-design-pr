import SwiftUI

@main struct PaceApp: App {
    @State private var runner = Runner()
    @State private var tab = ["week": 1, "noweek": 1, "ways": 2, "way": 2][Launch.screen ?? ""] ?? 0
    var body: some Scene {
        WindowGroup {
            TabView(selection: $tab) {
                Tab("Run", systemImage: "figure.run", value: 0) { ReadyView() }
                Tab("Week", systemImage: "calendar", value: 1) { WeekView() }
                Tab("Ways", systemImage: "point.bottomleft.forward.to.point.topright.scurvepath", value: 2) { WaysView(tab: $tab) }
            }
            .environment(runner)
            .fullScreenCover(isPresented: Binding { runner.going } set: { if !$0 { runner.stop() } }) { RunningView().environment(runner) }
            .sheet(item: Binding { runner.last } set: { runner.last = $0 }) { RunView(run: $0).environment(runner) }
            .tint(tab == 0 && !runner.going && runner.last == nil ? .white : .clayText)
        }
    }
}

/// Standing on the line. One way, one person to run against: yourself.
struct ReadyView: View {
    @Environment(Runner.self) private var runner
    @ScaledMetric(relativeTo: .largeTitle) private var big = 58.0

    var body: some View {
        @Bindable var runner = runner
        ZStack {
            Color.grass.ignoresSafeArea()
            Track(you: 0, rival: nil, outer: 52)
            VStack(alignment: .leading, spacing: 10) {
                Spacer(minLength: 0)
                Text(runner.way.name).font(.system(size: min(big, 68), weight: .black)).fontWidth(.compressed).tightLines(0.18).minimumScaleFactor(0.6).fixedSize(horizontal: false, vertical: true)
                Text(runner.rival.map { "\(km(runner.way.metres)). You ran it on \($0.on.formatted(.dateTime.weekday(.wide))) in \(clock($0.seconds))." } ?? "\(km(runner.way.metres)). The first time sets the time to beat.").font(.title3).fixedSize(horizontal: false, vertical: true)
                if runner.refused { Text("Pace may not see where you are, so it cannot measure. Allow it in Settings, under Location.").font(.body.weight(.semibold)).padding(.top, 6); Button("Open Settings") { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) } }.buttonStyle(.glass) } else if runner.runs.isEmpty { Text("The phone’s edge is a track, and one lap of it is 400 metres. Where you are is only used while you run, and stays on this phone.").font(.body).opacity(0.86).padding(.top, 6).fixedSize(horizontal: false, vertical: true) }
                Spacer(minLength: 0)
                Button { runner.start() } label: { Text("Start").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(.white).foregroundStyle(Color.grass).controlSize(.extraLarge)
                ViewThatFits(in: .horizontal) { HStack { others }; VStack(alignment: .leading, spacing: 0) { others }.fixedSize(horizontal: false, vertical: true) }.font(.subheadline.weight(.medium)).tint(.white)
            }
            .foregroundStyle(.white).padding(.horizontal, 84).padding(.vertical, 84).dynamicTypeSize(...DynamicTypeSize.accessibility1)
        }
        .environment(\.colorScheme, .dark).toolbarColorScheme(.dark, for: .tabBar)
        .sensoryFeedback(.selection, trigger: runner.way)
    }

    @ViewBuilder private var others: some View {
        @Bindable var runner = runner
        Menu("Another way") { Picker("Way", selection: $runner.way) { ForEach(Way.all) { Text("\($0.name), \(km($0.metres))").tag($0) } } }.fixedSize().frame(minHeight: 44)
        Spacer(minLength: 0)
        Button("Try it standing still") { runner.start(still: true) }.fixedSize().frame(minHeight: 44)
    }
}

/// While running: where you stand, and the next thing the legs will meet. Press anywhere for the one figure that can be read at arm's length.
struct RunningView: View {
    @Environment(Runner.self) private var runner
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var arm = Launch.screen == "arm"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 76.0
    @State private var ending = false

    var body: some View {
        let ahead = runner.ahead, n = Int(abs(ahead ?? 0).rounded())
        ZStack {
            Track(you: runner.metres, rival: runner.rival.map { $0.metres(at: runner.seconds) }, underClock: true).ignoresSafeArea().animation(calm ? nil : .linear(duration: 0.12), value: runner.metres)
            VStack(alignment: .leading, spacing: 0) {
                if runner.held { paused } else if arm { figure } else {
                    Text(clock(runner.seconds)).font(.title2.weight(.semibold)).monospacedDigit().accessibilityLabel("Time \(clock(runner.seconds))")
                    Text(km((runner.metres / 100).rounded(.down) * 100) + " of " + km(runner.way.metres)).font(.title3).opacity(0.8)
                    Spacer()
                    if ahead != nil { Text("\(n)").font(.system(size: big * 2, weight: .black)).fontWidth(.compressed).monospacedDigit().contentTransition(.numericText()).tightLines(0.22).minimumScaleFactor(0.5).lineLimit(1) }
                    Text(ahead == nil ? "First time here" : (n == 1 ? "second " : "seconds ") + ((ahead ?? 0) >= 0 ? "ahead" : "behind")).font(.system(size: big * 0.5, weight: .black)).fontWidth(.compressed).minimumScaleFactor(0.5).lineLimit(1)
                    if let r = runner.rival { Text("\((ahead ?? 0) >= 0 ? "of " : "")the you who ran here on \(r.on.formatted(.dateTime.weekday(.wide)))").font(.title3).fixedSize(horizontal: false, vertical: true) }
                    Spacer()
                    feel.animation(calm ? nil : .smooth, value: runner.next)
                    controls.padding(.top, 26)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).foregroundStyle(.white).padding(.horizontal, 84).padding(.top, 34).padding(.bottom, 44).dynamicTypeSize(...DynamicTypeSize.accessibility1)
        }
        .contentShape(.rect).onTapGesture { if !runner.held { withAnimation(calm ? nil : .smooth) { arm.toggle() } } }
        .accessibilityAction(named: arm ? "Show everything" : "Only the pace") { arm.toggle() }
        .environment(\.colorScheme, .dark).background(Color.clay.ignoresSafeArea()).persistentSystemOverlays(.hidden)
        .sensoryFeedback(.impact(weight: .heavy), trigger: runner.held).sensoryFeedback(.success, trigger: Int(runner.metres / 1000))
        .onAppear { UIApplication.shared.isIdleTimerDisabled = true }.onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
    }

    /// Not a table of figures: the next thing, and how to take it.
    @ViewBuilder private var feel: some View {
        if let u = runner.under { VStack(alignment: .leading, spacing: 3) { Text(u.what).font(.title2.bold()); Text(u.how).font(.title3).opacity(0.86) }.fixedSize(horizontal: false, vertical: true) } else if let m = runner.next { VStack(alignment: .leading, spacing: 3) { Text("\(m.what) in \(Int(((m.at - runner.metres) / 50).rounded(.up)) * 50) metres").font(.title2.bold()).monospacedDigit(); Text(m.how).font(.title3).opacity(0.86) }.fixedSize(horizontal: false, vertical: true) } else { Text("Home is \(km(max(0, runner.way.metres - runner.metres))) away").font(.title2.bold()) }
    }

    private var controls: some View { Button { withAnimation(calm ? nil : .smooth) { runner.hold() } } label: { Label("Stop for a moment", systemImage: "pause.fill").labelStyle(.iconOnly).font(.title).frame(maxWidth: .infinity, minHeight: 64) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .capsule) }

    private var figure: some View {
        VStack(alignment: .leading, spacing: 0) {
            Spacer()
            VStack(alignment: .leading, spacing: 8) { ForEach(Array(clock(runner.pace).split(separator: ":").enumerated()), id: \.offset) { Text($0.element).font(.system(size: 270, weight: .black)).fontWidth(.compressed).monospacedDigit().minimumScaleFactor(0.3).lineLimit(1).fixedSize(horizontal: false, vertical: true).frame(height: 206).frame(maxWidth: .infinity, alignment: .leading) } }
            Text("minutes for a kilometre").font(.title3.weight(.semibold)).padding(.top, 10)
            Spacer()
        }
        .accessibilityElement(children: .ignore).accessibilityLabel("Pace \(clock(runner.pace)) for a kilometre")
    }

    private var paused: some View {
        VStack(alignment: .leading, spacing: 14) {
            Spacer()
            Text("Breathe").font(.system(size: big * 1.15, weight: .black)).fontWidth(.compressed).minimumScaleFactor(0.5).lineLimit(1)
            Text("\(km((runner.metres / 100).rounded(.down) * 100)) in \(clock(runner.seconds)). The clock is standing still, and so is \(runner.rival?.on.formatted(.dateTime.weekday(.wide)) ?? "everything else").").font(.title3).fixedSize(horizontal: false, vertical: true)
            Spacer()
            Button { withAnimation(calm ? nil : .smooth) { runner.goOn() } } label: { Text("Go on").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(.white).foregroundStyle(Color.grass)
            Button { ending = true } label: { Text("End here").frame(maxWidth: .infinity) }.buttonStyle(.glass)
                .confirmationDialog("End the run?", isPresented: $ending) { Button("End and keep it") { runner.finish() }; Button("Throw it away", role: .destructive) { runner.stop() } }
        }
        .controlSize(.extraLarge)
    }
}
