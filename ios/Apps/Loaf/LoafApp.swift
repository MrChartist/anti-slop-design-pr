import SwiftUI

@main struct LoafApp: App {
    @State private var kitchen = Kitchen()

    var body: some Scene { WindowGroup { Tabs().environment(kitchen).tint(.crust) } }
}

nonisolated extension Color {
    static let crust = Color.dayNight((0.60, 0.29, 0.06), (0.95, 0.68, 0.38))
    static let dough = Color(red: 0.96, green: 0.90, blue: 0.79)
    static let oven = Color(red: 0.17, green: 0.07, blue: 0.03)
}

struct Tabs: View {
    @Environment(Kitchen.self) private var kitchen
    @State private var tab = Launch.screen?.hasPrefix("shop") == true ? 1 : 0
    @State private var timers = Launch.screen == "timers"

    var body: some View {
        @Bindable var kitchen = kitchen
        TabView(selection: $tab) {
            Tab("Recipes", systemImage: "book.closed", value: 0) { RecipesView() }
            Tab("Shopping", systemImage: "basket", value: 1) { ShoppingView() }.badge(kitchen.list.count { !kitchen.got.contains($0.name) })
        }
        .tabBarMinimizeBehavior(.onScrollDown)
        .modifier(OnTheStove(open: $timers))
        .sheet(isPresented: $timers) { TimersView() }
        .fullScreenCover(item: $kitchen.cooking) { CookView(recipe: $0) }
        .onAppear(perform: open)
    }

    private func open() {
        let now = currentTime(), loaf = Recipe.all[0], soup = Recipe.all[1]
        func run(_ r: Recipe, _ n: Int, _ gone: Double) { kitchen.timers.append(Running(recipe: r.id, step: n, name: r.steps[n].say, from: now - gone * 60, until: now + (Double(r.steps[n].minutes) - gone) * 60)) }
        switch Launch.screen {
        case "timers", "recipes": run(loaf, 2, 57); run(soup, 3, 6)
        case "cook": kitchen.cooking = loaf; kitchen.step = 1
        case "rise": run(loaf, 2, 57); kitchen.cooking = loaf; kitchen.step = 2
        case "bake": run(loaf, 5, 9); kitchen.cooking = loaf; kitchen.step = 5
        case "after": kitchen.cooking = loaf; kitchen.step = 6
        case "shopping": kitchen.add(loaf, 1); kitchen.add(soup, 1); kitchen.got = ["Salt", "Onions"]
        default: break
        }
    }
}

/// The nearest timer stands above the tab bar for as long as one runs.
struct OnTheStove: ViewModifier {
    @Binding var open: Bool
    @Environment(Kitchen.self) private var kitchen

    func body(content: Content) -> some View {
        if let next = kitchen.timers.min(by: { $0.until < $1.until }) {
            content.tabViewBottomAccessory {
                Button { open = true } label: {
                    HStack(spacing: 10) {
                        Left(run: next).font(.headline).monospacedDigit()
                        Text(kitchen.timers.count > 1 ? "\(Recipe.named(next.recipe).name), and \(kitchen.timers.count - 1) more" : Recipe.named(next.recipe).name).font(.subheadline).lineLimit(1).minimumScaleFactor(0.75)
                        Spacer(minLength: 0)
                        Image(systemName: "chevron.up").font(.footnote.weight(.semibold)).accessibilityHidden(true)
                    }
                    .padding(.horizontal, 18).frame(maxWidth: .infinity, maxHeight: .infinity).contentShape(.rect)
                    // over a photograph the glass alone leaves the words unreadable
                    .background(Color(.systemBackground).opacity(0.7), in: .capsule)
                }
                .buttonStyle(.plain).accessibilityHint("Shows all timers")
            }
        } else { content }
    }
}

/// Time left, counted by the system, or that it is over.
struct Left: View {
    let run: Running
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let now = Launch.now ?? moment.date, left = max(0, run.until.timeIntervalSince(now))
            Text(left == 0 ? "Ready" : Duration.seconds(left).formatted(.time(pattern: left >= 3600 ? .hourMinuteSecond : .minuteSecond))).contentTransition(.numericText(countsDown: true))
        }
    }
}
