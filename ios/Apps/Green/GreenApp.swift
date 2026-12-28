import SwiftUI

@main struct GreenApp: App {
    @State private var garden = Garden()
    @State private var tab = ["all": 1, "plant": 1, "year": 1, "ill": 1, "answer": 1, "away": 2][Launch.screen ?? ""] ?? 0
    var body: some Scene {
        WindowGroup {
            TabView(selection: $tab) {
                Tab("Today", systemImage: "drop", value: 0) { TodayView() }
                Tab("Plants", systemImage: "leaf", value: 1) { PlantsView() }
                Tab("Away", systemImage: "suitcase", value: 2) { AwayView() }
            }
            // over a dark photograph the chosen tab needs a light green
            .environment(garden).tint(tab == 0 && Launch.screen != "done" && garden.today(currentTime()) != nil ? Color(red: 0.74, green: 0.93, blue: 0.58) : .leaf)
        }
    }
}

/// One plant, one thing to do. Hold to pour; let go when it has had enough.
struct TodayView: View {
    @Environment(Garden.self) private var garden
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var poured = Launch.screen == "pour" ? 0.46 : 0
    @State private var pouring = false
    @State private var thanked: Plant?
    @State private var add = false
    @ScaledMetric(relativeTo: .largeTitle) private var big = 42.0

    var body: some View {
        let now = currentTime(), plant = Launch.screen == "done" ? nil : thanked ?? garden.today(now)
        NavigationStack {
            Group {
                if garden.plants.isEmpty { empty } else if let plant { one(plant, now) } else { rest(now) }
            }
            .animation(calm ? nil : .smooth(duration: 0.6), value: plant)
        }
        .sheet(isPresented: $add) { AddView() }
        .sensoryFeedback(.impact(weight: .light, intensity: 0.6), trigger: Int(poured * 14)).sensoryFeedback(.success, trigger: thanked) { $1 != nil }
    }

    private func one(_ plant: Plant, _ now: Date) -> some View {
        let late = -plant.days(now), done = thanked != nil
        return ZStack(alignment: .bottomLeading) {
            Color.clear.background { Portrait(plant: plant).scaledToFill() }.clipped().ignoresSafeArea()
            TimelineView(.animation(minimumInterval: 1 / 60, paused: calm && !pouring)) { moment in
                Water(level: poured, time: calm ? 0 : moment.date.timeIntervalSinceReferenceDate).ignoresSafeArea()
            }
            .allowsHitTesting(false)
            LinearGradient(colors: [.clear, .black.opacity(0.72)], startPoint: UnitPoint(x: 0.5, y: 0.35), endPoint: .bottom).ignoresSafeArea().allowsHitTesting(false)
            VStack(alignment: .leading, spacing: 8) {
                Text(done ? "Thank you" : "\(plant.name) is thirsty").font(.system(size: big, weight: .bold)).tracking(-0.8).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true)
                Text(done ? "Next time in \(plant.pause(now)) days." : late == 0 ? "\(plant.water)." : "\(plant.water). It has waited \(late) \(late == 1 ? "day" : "days") longer than it likes.").font(.title3).fixedSize(horizontal: false, vertical: true)
                Text(done ? " " : pouring ? "Let go when it is enough" : "Hold to pour").font(.headline).frame(maxWidth: .infinity, minHeight: 58).glassEffect(.regular.interactive(), in: .capsule).opacity(done ? 0 : 1).padding(.top, 12)
                    .contentShape(.capsule).gesture(DragGesture(minimumDistance: 0).onChanged { _ in if !pouring { pouring = true; pour() } }.onEnded { _ in pouring = false; if poured > 0.12 { finish(plant) } else { withAnimation(.smooth) { poured = 0 } } })
                    .accessibilityElement().accessibilityLabel("Water \(plant.name)").accessibilityAddTraits(.isButton).accessibilityAction { finish(plant) }
            }
            .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).dynamicTypeSize(...DynamicTypeSize.accessibility2).environment(\.colorScheme, .dark)
        }
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("Not now", systemImage: "ellipsis") { Button("The soil is still damp", systemImage: "hand.point.down") { postpone(plant) }; Button("Somebody already did", systemImage: "checkmark") { finish(plant) } } } }
        .id(plant.id).transition(.opacity).toolbarColorScheme(.dark, for: .navigationBar)
    }

    private func pour() { Task { while pouring, poured < 0.9 { poured += 0.0085; try? await Task.sleep(for: .milliseconds(16)) } } }
    private func finish(_ plant: Plant) {
        guard thanked == nil else { return }
        thanked = plant; garden.water(plant); withAnimation(calm ? nil : .easeInOut(duration: 1.6)) { poured = 0 }
        Task { try? await Task.sleep(for: .seconds(2.4)); thanked = nil }
    }
    /// Damp soil means tomorrow, whatever the calendar says.
    private func postpone(_ plant: Plant) { if let i = garden.plants.firstIndex(of: plant) { let now = currentTime(); garden.plants[i].given.append(now - Double(plant.pause(now) - 1) * 86400) } }

    private func rest(_ now: Date) -> some View {
        let next = garden.plants.min { $0.due(now) < $1.due(now) }
        return ZStack(alignment: .bottomLeading) {
            Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.07, green: 0.11, blue: 0.07, alpha: 1) : UIColor(red: 0.86, green: 0.91, blue: 0.78, alpha: 1) }).ignoresSafeArea()
            Vine(given: garden.plants.flatMap(\.given), now: now).padding(.bottom, 190)
            VStack(alignment: .leading, spacing: 8) {
                Text("Nobody needs\nanything today").font(.system(size: big, weight: .bold)).tracking(-0.8).tightLines().fixedSize(horizontal: false, vertical: true)
                if let next { Text("\(next.name) is next, \(max(1, next.days(now)) == 1 ? "tomorrow" : "in \(max(1, next.days(now))) days").").font(.title3) }
            }
            .padding(24)
        }
    }

    private var empty: some View {
        ContentUnavailableView { Label("No plants yet", systemImage: "leaf") } description: { Text("Take a picture of the first one. Green tells you the one day it needs you, and is quiet on all the others.") } actions: { Button("Add a plant") { add = true }.mainButton().controlSize(.large); Button("Use six sample plants") { garden.plants = Plant.sample(currentTime()) } }
    }
}

/// Water rising in front of the picture: what is behind it turns a little greener and its edge catches light.
struct Water: View {
    let level: Double
    let time: Double
    var body: some View {
        Canvas { space, size in
            guard level > 0.001 else { return }
            for (n, much) in [(0.0, 0.22), (1.0, 0.36)] {
                func y(_ x: Double) -> Double { size.height * (1 - level) + sin(x / 58 + time * 2.6 + n * 2) * 7 * min(1, level * 6) + sin(x / 27 - time * 3.4 + n) * 3 - n * -9 }
                var body = Path(); body.move(to: CGPoint(x: 0, y: y(0))); for x in stride(from: 0.0, through: size.width + 6, by: 6) { body.addLine(to: CGPoint(x: x, y: y(x))) }
                let edge = body; body.addLine(to: CGPoint(x: size.width, y: size.height)); body.addLine(to: CGPoint(x: 0, y: size.height)); body.closeSubpath()
                space.fill(body, with: .color(Color(red: 0.45, green: 0.78, blue: 0.80).opacity(much))); space.stroke(edge, with: .color(.white.opacity(0.35 + 0.35 * n)), lineWidth: 1.5)
            }
        }
        .accessibilityHidden(true)
    }
}

/// A year on one stem: a leaf for every time somebody watered. Where nobody did, the stem is bare.
struct Vine: View {
    let given: [Date]
    let now: Date
    var body: some View {
        Canvas { space, size in
            func stem(_ t: Double) -> CGPoint { CGPoint(x: size.width * (0.5 + 0.30 * sin(t * 8.6 + 0.6) * (0.45 + 0.55 * t)), y: size.height * (1.02 - 0.96 * t)) }
            var line = Path(); line.move(to: stem(0)); for i in 1...160 { line.addLine(to: stem(Double(i) / 160)) }
            space.stroke(line, with: .color(.leaf), style: StrokeStyle(lineWidth: 3, lineCap: .round))
            for (i, day) in given.sorted().enumerated() {
                let t = 1 - now.timeIntervalSince(day) / (365 * 86400); guard t > 0, t <= 1 else { continue }
                let a = stem(t), b = stem(min(1.01, t + 0.006)), way = atan2(b.y - a.y, b.x - a.x), side = i % 2 == 0 ? 1.0 : -1.0, long = 15 + 9 * abs(sin(Double(i) * 3.3)), turn = way + side * (0.95 + 0.25 * sin(Double(i) * 1.7))
                let tip = CGPoint(x: a.x + cos(turn) * long, y: a.y + sin(turn) * long), wide = long * 0.36, nx = -sin(turn) * wide, ny = cos(turn) * wide, mid = CGPoint(x: (a.x + tip.x) / 2, y: (a.y + tip.y) / 2)
                var leaf = Path(); leaf.move(to: a); leaf.addQuadCurve(to: tip, control: CGPoint(x: mid.x + nx, y: mid.y + ny)); leaf.addQuadCurve(to: a, control: CGPoint(x: mid.x - nx, y: mid.y - ny))
                space.fill(leaf, with: .color(.leaf.opacity(0.62 + 0.38 * abs(sin(Double(i) * 2.1)))))
            }
        }
        .accessibilityLabel("Your year: \(given.filter { now.timeIntervalSince($0) < 365 * 86400 }.count) waterings")
    }
}
