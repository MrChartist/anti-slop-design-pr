import SwiftUI

@main struct NightLineApp: App {
    @State private var night = Night()
    var body: some Scene { WindowGroup { Tabs().environment(night).tint(.lamp) } }
}

nonisolated extension Color {
    static let lamp = Color.dayNight((0.07, 0.33, 0.27), (0.98, 0.82, 0.42))
    static let street = Color(red: 0.03, green: 0.10, blue: 0.09)
}

struct Tabs: View {
    @Environment(Night.self) private var night

    var body: some View {
        @Bindable var night = night
        TabView(selection: $night.tab) {
            Tab("Next", systemImage: "bus", value: 0) { NextView() }
            Tab("Ticket", systemImage: "ticket", value: 1) { TicketView() }
            Tab("Where to", systemImage: "magnifyingglass", value: 2, role: .search) { WhereView() }
        }
        .fullScreenCover(isPresented: Binding(get: { night.ride != nil }, set: { if !$0 { night.off() } })) { if let ride = night.ride { RideView(ride: ride) } }
        .onAppear(perform: open)
    }

    private func open() {
        let now = currentTime()
        switch Launch.screen {
        case "cancelled": night.trouble = true
        case "ride": night.ride = Ride(line: "N7", to: "Lock Lane", began: now - 2.4 * Ride.between)
        case "off": night.ride = Ride(line: "N7", to: "Lock Lane", began: now - 5 * Ride.between)
        case "ticket": night.tab = 1; night.ticketUntil = now + 47 * 60
        case "buy": night.tab = 1
        case "where", "place": night.tab = 2
        default: break
        }
    }
}
