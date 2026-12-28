import SwiftUI

@main struct LampApp: App {
    @State private var home = Home()
    var body: some SwiftUI.Scene { WindowGroup { HouseView().environment(home) } }
}
