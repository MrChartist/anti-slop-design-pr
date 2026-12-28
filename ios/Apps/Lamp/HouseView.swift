import SwiftUI

/// The house is the control. Press a room to switch it, draw up or down in it to dim, hold it to open it.
struct HouseView: View {
    @Environment(Home.self) private var home
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var open: Room?
    @State private var sheet: Sheet?
    @State private var dim: (room: Room, from: Double)?
    @State private var said: String?
    @ScaledMetric(relativeTo: .largeTitle) private var big = 34.0
    enum Sheet: String, Identifiable { case people, add; var id: String { rawValue } }

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 14) {
                Text(said ?? home.sentence).font(.system(size: big, weight: .bold)).tracking(-0.6).contentTransition(.numericText()).lineLimit(2).minimumScaleFactor(0.7).padding(.horizontal, 20)
                GeometryReader { space in
                    let wide = min(space.size.width, space.size.height * House.size.width / House.size.height), k = wide / House.size.width
                    ZStack(alignment: .topLeading) {
                        Plan(lamps: home.lamps, picked: open?.id).animation(calm ? nil : .easeOut(duration: 0.45), value: home.lamps)
                        ForEach(House.rooms) { room in touch(room, k) }
                    }
                    .frame(width: wide, height: wide * House.size.height / House.size.width).frame(maxWidth: .infinity, maxHeight: .infinity)
                }
                .padding(.horizontal, 16)
                scenes
            }
            .padding(.bottom, 8)
            .background(Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.055, green: 0.06, blue: 0.075, alpha: 1) : UIColor(red: 0.92, green: 0.92, blue: 0.90, alpha: 1) }))
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { Button("Who is home", systemImage: "person.2") { sheet = .people } }
                ToolbarItem(placement: .topBarTrailing) { Button("Add a lamp", systemImage: "plus") { sheet = .add } }
            }
            .toolbarTitleDisplayMode(.inline)
            .sheet(item: $open) { RoomView(room: $0) }
            .sheet(item: $sheet) { which in if which == .people { PeopleView() } else { AddView() } }
        }
        .tint(Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 1, green: 0.80, blue: 0.48, alpha: 1) : UIColor(red: 0.52, green: 0.29, blue: 0.02, alpha: 1) }))
        .sensoryFeedback(.impact(weight: .light), trigger: home.lamps.map(\.on))
        .onAppear(perform: start)
    }

    private func touch(_ room: Room, _ k: Double) -> some View {
        Color.clear.contentShape(.rect)
            .frame(width: room.box.width * k, height: room.box.height * k)
            .onTapGesture { home.toggle(room) }
            .onLongPressGesture(minimumDuration: 0.35) { open = room }
            .simultaneousGesture(DragGesture(minimumDistance: 12).onChanged { move in
                if dim == nil { dim = (room, home.level(room)) }
                guard let dim else { return }
                let power = min(1, max(0, dim.from - move.translation.height / 240)); home.set(room, power); said = power < 0.02 ? "\(room.name) off" : "\(room.name) \(Int(power * 100)) %"
            }.onEnded { _ in dim = nil; withAnimation { said = nil } })
            .accessibilityElement().accessibilityLabel(room.name).accessibilityValue(home.lit(room) ? "\(Int(home.level(room) * 100)) percent" : "off").accessibilityAddTraits(.isButton)
            .accessibilityAdjustableAction { home.set(room, min(1, max(0, home.level(room) + ($0 == .increment ? 0.1 : -0.1)))) }
            .accessibilityAction(named: "Open room") { open = room }
            .offset(x: room.box.minX * k, y: room.box.minY * k)
    }

    private var scenes: some View {
        ScrollView(.horizontal) {
            GlassEffectContainer(spacing: 10) {
                HStack(spacing: 10) { ForEach(Scene.allCases) { s in Button(s.rawValue, systemImage: s.symbol) { home.scene(s) }.buttonStyle(.glass).controlSize(.large) } }.padding(.horizontal, 20)
            }
            .padding(.vertical, 6)
        }
        .scrollIndicators(.hidden)
    }

    private func start() {
        switch Launch.screen {
        case "room": open = House.rooms[0]
        case "supper": home.scene(.supper)
        case "all": home.scene(.clean)
        case "dark": home.scene(.off)
        case "people", "add": sheet = Launch.screen.flatMap(Sheet.init)
        case "away": home.scene(.off); home.away = true
        case "lost": home.lamps[2].lost = true
        default: break
        }
    }
}
