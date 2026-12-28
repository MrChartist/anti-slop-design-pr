import Foundation

/// What a launch argument asks for, so a screen can be opened and photographed by itself: -screen week -now 2026-12-28T09:41:00Z
nonisolated enum Launch {
    static let screen = value("-screen")
    static let now = value("-now").flatMap { try? Date($0, strategy: .iso8601) }

    private static func value(_ name: String) -> String? {
        let all = ProcessInfo.processInfo.arguments
        guard let i = all.firstIndex(of: name), i + 1 < all.count else { return nil }
        return all[i + 1]
    }
}

/// The time, or the one a photograph was asked to show.
nonisolated func currentTime() -> Date { Launch.now ?? .now }
