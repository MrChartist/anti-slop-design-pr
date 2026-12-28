import SwiftUI

@main struct AloudApp: App {
    @State private var radio = Radio()
    var body: some Scene { WindowGroup { DialView().environment(radio).onAppear(perform: open) } }

    private func open() {
        switch Launch.screen {
        case "tune": radio.needle = 1
        case "between": radio.needle = 1.46
        case "sea": radio.needle = 2
        case "train": radio.needle = 3
        case "crickets", "about": radio.needle = 4
        case "wind", "car": radio.needle = 5
        case "sleep": radio.needle = 3; radio.sleepAt = currentTime() + 25 * 60
        case "stations": radio.saved = ["sea", "train"]
        default: break
        }
    }
}
