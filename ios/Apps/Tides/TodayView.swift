import SwiftUI

/// One screen, one beach. Drag along the day: the sea comes in or goes out, and the light follows the sun.
struct TodayView: View {
    @Environment(Store.self) private var store
    @AppStorage("unit") private var unit = Unit.metres
    @State private var held: Date?
    @State private var warn = Launch.screen == "warn" || Launch.screen == "refused"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 40.0
    @Environment(\.accessibilityReduceMotion) private var calm
    /// Very large words need the sand to themselves: the headline names the mark that counts.
    @Environment(\.dynamicTypeSize) private var type

    var body: some View {
        NavigationStack {
            TimelineView(.everyMinute) { moment in
                let now = Launch.now ?? moment.date, at = store.chosen ?? now, level = store.beach.level(at)
                ZStack(alignment: .bottom) {
                    Shore(level: level, sun: store.beach.sun(at), marks: type.isAccessibilitySize ? [] : store.beach.marks, range: store.beach.range)
                    LinearGradient(colors: [.clear, Color(red: 0.01, green: 0.10, blue: 0.20).opacity(type.isAccessibilitySize ? 0.86 : 0.66)], startPoint: .top, endPoint: .bottom).frame(height: type.isAccessibilitySize ? 760 : 510).frame(maxHeight: .infinity, alignment: .bottom).ignoresSafeArea().allowsHitTesting(false)
                    words(at, now, level)
                }
                .contentShape(.rect)
                .gesture(drag(now))
                .sensoryFeedback(.impact(weight: .light), trigger: dryMarks(level))
                .sensoryFeedback(.selection, trigger: store.beach.rising(at))
            }
            .toolbar { bar }
            // The sand is pale by day, so the clock is black on it; after dark it has to turn.
            .preferredColorScheme(store.beach.sun(store.chosen ?? Launch.now ?? .now) < 0 ? .dark : nil)
            .toolbarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .tabBar)
            .sheet(isPresented: $warn) { WarnView(beach: store.beach) }
        }
        .tint(.tide)
    }

    private func words(_ at: Date, _ now: Date, _ level: Double) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            if !store.signal {
                Label("No signal. The tides still hold.", systemImage: "wifi.slash").font(.subheadline.weight(.medium)).padding(.horizontal, 14).padding(.vertical, 9).glassEffect(.clear.tint(.black.opacity(0.35)), in: .capsule)
            }
            Text(headline(at, level)).font(.system(size: min(big, 52), weight: .bold)).tracking(-0.8).tightLines().fixedSize(horizontal: false, vertical: true)
            Text(detail(at, level)).font(.body.weight(.medium)).monospacedDigit().contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
            DayLine(beach: store.beach, day: at.startOfDay, at: at).frame(height: 72).padding(.top, 10)
            HStack {
                Text(store.chosen == nil ? "Now, \(at.clock)" : said(at, now)).font(.subheadline.weight(.semibold)).monospacedDigit()
                Spacer()
                if store.chosen != nil { Button("Back to now") { withAnimation(calm ? nil : .smooth(duration: 0.9)) { store.chosen = nil } }.buttonStyle(.glass).font(.subheadline.weight(.semibold)) } else if type < .xxLarge { Text("Drag along the day").font(.subheadline) }
            }
            .frame(minHeight: 44)
        }
        .foregroundStyle(.white)
        .dynamicTypeSize(...DynamicTypeSize.accessibility2)
        .padding(.horizontal, 24).padding(.bottom, type.isAccessibilitySize ? 48 : type >= .xxLarge ? 34 : 14)
        .environment(\.colorScheme, .dark)
        .accessibilityElement(children: .combine)
        .accessibilityAdjustableAction { way in store.chosen = at + (way == .increment ? 1800 : -1800) }
        .accessibilityHint("Swipe up or down to move half an hour")
    }

    @ToolbarContentBuilder private var bar: some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Menu {
                Picker("Beach", selection: Bindable(store).beach) { ForEach(Beach.all) { Text($0.name).tag($0) } }
            } label: { HStack(spacing: 5) { Text(store.beach.name).font(.headline); Image(systemName: "chevron.down").font(.caption.weight(.bold)) }.padding(.horizontal, 6) }
        }
        ToolbarItem(placement: .topBarTrailing) { Button("Warn me", systemImage: "bell") { warn = true } }
    }

    private func drag(_ now: Date) -> some Gesture {
        DragGesture(minimumDistance: 8).onChanged { move in
            if held == nil { held = store.chosen ?? now }
            guard let held else { return }
            let day = held.startOfDay
            // a slow hand moves minutes, a full sweep moves most of a day
            store.chosen = min(day + 86340, max(day, held + move.translation.width * 150))
        }
        .onEnded { _ in held = nil }
    }

    private func dryMarks(_ level: Double) -> Int { store.beach.marks.count { $0.height > level } }

    /// The one thing people come to find out: is it dry, and until when.
    private func headline(_ at: Date, _ level: Double) -> String {
        let marks = store.beach.marks, mark = marks.count > 2 ? marks[1] : marks[0]
        guard let next = store.beach.crossing(mark.height, after: at) else { return "\(mark.name) stays dry" }
        return level < mark.height ? "\(mark.name) is dry until\u{00a0}\(next.clock)" : "\(mark.name) is under water until\u{00a0}\(next.clock)"
    }

    private func detail(_ at: Date, _ level: Double) -> String {
        guard let turn = store.beach.turns(from: at, to: at + 14 * 3600).first else { return unit.say(level) }
        return "\(unit.say(level)) and \(turn.high ? "coming in" : "going out"). \(turn.high ? "High" : "Low") water \(turn.date.clock)."
    }

    private func said(_ at: Date, _ now: Date) -> String { Calendar.current.isDate(at, inSameDayAs: now) ? at.clock : "\(at.formatted(.dateTime.weekday(.wide))), \(at.clock)" }
}
