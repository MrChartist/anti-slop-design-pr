import SwiftUI

@main struct CabinetApp: App {
    @AppStorage("seen") private var seen = false
    @State private var shelf = Shelf()
    var body: some Scene {
        WindowGroup {
            Group { if Launch.screen?.hasPrefix("dark") == true || Launch.screen == "lit" || (!seen && Launch.screen == nil) { DarkView { withAnimation(.smooth) { seen = true } } } else { Tabs() } }
                .environment(shelf).tint(Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.96, green: 0.84, blue: 0.62, alpha: 1) : UIColor(red: 0.42, green: 0.16, blue: 0.13, alpha: 1) }))
        }
    }
}

@Observable final class Shelf {
    var things: [String] { didSet { if Launch.screen == nil { UserDefaults.standard.set(things, forKey: "shelf") } } }
    init() { things = Launch.screen == "shelf" ? ["shoes", "watch", "teapot"] : Launch.screen == nil ? UserDefaults.standard.stringArray(forKey: "shelf") ?? [] : [] }
    func has(_ thing: Thing) -> Bool { things.contains(thing.id) }
    func toggle(_ thing: Thing) { if has(thing) { things.removeAll { $0 == thing.id } } else { things.append(thing.id) } }
}

struct Tabs: View {
    @State private var tab = ["shelf": 1, "empty": 1, "visit": 2, "search": 3][Launch.screen ?? ""] ?? 0
    var body: some View {
        TabView(selection: $tab) {
            Tab("Rooms", systemImage: "square.split.bottomrightquarter", value: 0) { RoomsView() }
            Tab("My shelf", systemImage: "books.vertical", value: 1) { ShelfView() }
            Tab("Visit", systemImage: "ticket", value: 2) { VisitView() }
            Tab("Search", systemImage: "magnifyingglass", value: 3, role: .search) { SearchView() }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
    }
}

/// The first thing anybody does here is bring the light.
struct DarkView: View {
    let done: () -> Void
    @State private var lamp = CGPoint(x: -0.9, y: -0.7)
    @State private var on = Launch.screen == "lit" ? 1.0 : 0
    @State private var found = Launch.screen == "lit"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 42.0

    var body: some View {
        GeometryReader { space in
            ZStack(alignment: .bottomLeading) {
                Color(red: 0.035, green: 0.032, blue: 0.03).ignoresSafeArea()
                Lit(thing: .named("watch"), lamp: lamp, power: on).padding(34).frame(width: space.size.width, height: space.size.height * 0.76).frame(maxHeight: .infinity, alignment: .top)
                VStack(alignment: .leading, spacing: 10) {
                    Text(found ? "You are\nthe lamp" : "There is something\nin the dark").font(.system(size: big, weight: .regular, design: .serif)).tracking(-0.8).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                    Text(found ? "Every thing in here can be lit like this." : "Put a finger on the screen and move it.").font(.title3).foregroundStyle(.white.opacity(0.75))
                    if found { Button(action: done) { Text("Go in").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(Color(red: 0.96, green: 0.84, blue: 0.62)).foregroundStyle(.black).controlSize(.large).padding(.top, 12).transition(.opacity) }
                }
                .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).dynamicTypeSize(...DynamicTypeSize.accessibility2)
            }
            .contentShape(.rect)
            .gesture(DragGesture(minimumDistance: 0).onChanged { move in
                lamp = CGPoint(x: (move.location.x / space.size.width - 0.5) * 2.4, y: (move.location.y / (space.size.height * 0.76) - 0.5) * 2.4)
                withAnimation(.smooth(duration: 0.5)) { on = 1 }
            }.onEnded { _ in withAnimation(.smooth) { found = true } })
            .accessibilityAction(named: "Light it") { on = 1; found = true }
        }
        .environment(\.colorScheme, .dark).statusBarHidden(!found)
        .sensoryFeedback(.success, trigger: found)
    }
}
