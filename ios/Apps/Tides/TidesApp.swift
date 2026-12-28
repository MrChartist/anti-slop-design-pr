import SwiftUI

@main struct TidesApp: App {
    @State private var store = Store()
    @AppStorage("started") private var started = false

    var body: some Scene {
        WindowGroup {
            Group {
                if Launch.screen == "start" || (!started && Launch.screen == nil) { StartView { started = true } } else { Tabs() }
            }
            .environment(store)
            .tint(Color.tide)
        }
    }
}

nonisolated extension Color {
    /// The blue-green just behind the breaking wave.
    static let tide = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.45, green: 0.80, blue: 0.84, alpha: 1) : UIColor(red: 0.00, green: 0.38, blue: 0.45, alpha: 1) })
}

struct Tabs: View {
    @Environment(Store.self) private var store

    var body: some View {
        @Bindable var store = store
        TabView(selection: $store.tab) {
            Tab("Today", systemImage: "water.waves", value: Store.Tab.today) { TodayView() }
            Tab("Week", systemImage: "calendar", value: Store.Tab.week) { WeekView() }
            Tab("Beaches", systemImage: "beach.umbrella", value: Store.Tab.beaches) { BeachesView() }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
        .onAppear(perform: open)
    }

    /// The screens a photograph can ask for.
    private func open() {
        switch Launch.screen {
        case "week": store.tab = .week
        case "beaches", "beach", "settings": store.tab = .beaches
        case "nosignal": store.signal = false
        case "low": store.chosen = store.beach.turns(from: currentTime(), to: currentTime() + 86400).first { !$0.high }?.date
        case "high": store.chosen = store.beach.turns(from: currentTime(), to: currentTime() + 86400).first(where: \.high)?.date
        case "night": store.chosen = currentTime().startOfDay + 21.5 * 3600
        case "dusk": store.chosen = currentTime().startOfDay + 15.6 * 3600
        default: break
        }
    }
}
