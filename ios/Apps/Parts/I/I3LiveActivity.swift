import ActivityKit
import SwiftUI

// The banner is in ios/Shared/Parts/BusLive.swift, the activity in ios/Widgets/Parts/PartsWidgets.swift.

/// Starts, changes and ends the real thing. Lock the phone, or go to another app, to see it.
@Observable final class I3Ride {
    private(set) var state = BusRide.ContentState(left: currentTime() - 240, comes: currentTime() + 540, late: 0, here: false)
    private(set) var going = false
    private(set) var refused = false
    private var ride: Activity<BusRide>?

    func start() {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { refused = true; return }
        state = BusRide.ContentState(left: .now - 240, comes: .now + 540, late: 0, here: false)
        ride = try? Activity.request(attributes: BusRide(line: "N12", stop: "Mill Bridge"), content: ActivityContent(state: state, staleDate: state.comes + 120)); going = ride != nil; refused = ride == nil
    }
    func late() { state.late += 4; state.comes += 240; send() }
    func arrive() { state.here = true; send() }
    func end() { let r = ride, s = state; ride = nil; going = false; Task { await r?.end(ActivityContent(state: s, staleDate: nil), dismissalPolicy: .after(.now + 60)) } }
    private func send() { let r = ride, s = state; Task { await r?.update(ActivityContent(state: s, staleDate: s.comes + 120)) } }
}

struct I3Demo: View {
    @State private var ride = I3Ride()
    private let night = Color(red: 0.07, green: 0.09, blue: 0.16)
    var body: some View {
        let t = Date.now
        List {
            Section { plate(BusRide.ContentState(left: t - 240, comes: t + 540, late: 0, here: false)) } header: { Text("Coming") }
            Section { plate(BusRide.ContentState(left: t - 240, comes: t + 960, late: 7, here: false)) } header: { Text("Late") }
            Section { plate(BusRide.ContentState(left: t - 600, comes: t, late: 7, here: true)) } header: { Text("Here") }
            Section {
                if ride.going { Button("It is four minutes later") { ride.late() }; Button("It is here") { ride.arrive() }; Button("End it", role: .destructive) { ride.end() } } else { Button("Start it for real") { ride.start() } }
            } footer: { Text(ride.refused ? "Live Activities are off for this app. They can be allowed in Settings." : "Then lock the phone or open another app. The clock and the road move by themselves, without waking this app.") }
        }
        .navigationTitle("Bus on its way").toolbarTitleDisplayMode(.inline)
        .task { if Ask.state == "real" { ride.start() } }
    }
    private func plate(_ s: BusRide.ContentState) -> some View { BusBanner(line: "N12", stop: "Mill Bridge", state: s).listRowInsets(EdgeInsets()).listRowBackground(night) }
}
