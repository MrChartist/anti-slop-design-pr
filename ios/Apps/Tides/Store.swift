import SwiftUI
import UserNotifications

/// What the whole app knows: which beach, and which moment of the day is on the screen.
@Observable final class Store {
    var beach: Beach { didSet { UserDefaults.standard.set(beach.id, forKey: "beach") } }
    /// The moment looked at. Nil while it follows the real time.
    var chosen: Date?
    var tab = Tab.today
    var signal = true
    enum Tab: Hashable { case today, week, beaches }

    init() { beach = Beach.named(UserDefaults.standard.string(forKey: "beach") ?? "north") }
}

/// Metres or feet, as the person chose.
enum Unit: String, CaseIterable, Identifiable {
    case metres, feet
    var id: String { rawValue }
    func say(_ metres: Double) -> String {
        self == .metres ? "\(metres.formatted(.number.precision(.fractionLength(1)))) m" : "\((metres * 3.28084).formatted(.number.precision(.fractionLength(0)))) ft"
    }
}

nonisolated extension Date {
    var clock: String { formatted(date: .omitted, time: .shortened) }
    var startOfDay: Date { Calendar.current.startOfDay(for: self) }
}

/// A warning before a mark goes under, worked out on the phone and handed to the system for a week ahead.
struct Warning: Codable, Equatable {
    var beach: String
    var mark: Mark
    var minutes: Int

    static func ask() async -> Bool { (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false }

    static func refused() async -> Bool { await UNUserNotificationCenter.current().notificationSettings().authorizationStatus == .denied }

    func times(from now: Date) -> [Date] {
        let place = Beach.named(beach)
        var found: [Date] = [], t = now
        while let next = place.crossing(mark.height, after: t), next < now + 7 * 86400, found.count < 16 {
            if place.level(next + 120) >= mark.height, next - Double(minutes) * 60 > now { found.append(next) }
            t = next + 300
        }
        return found
    }

    func set() async {
        let centre = UNUserNotificationCenter.current()
        centre.removeAllPendingNotificationRequests()
        for (n, under) in times(from: .now).enumerated() {
            let note = UNMutableNotificationContent()
            note.title = "\(mark.name) goes under at \(under.clock)"
            note.body = "\(minutes) minutes. Start back now."
            note.sound = .default
            let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: under - Double(minutes) * 60)
            try? await centre.add(UNNotificationRequest(identifier: "under-\(n)", content: note, trigger: UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)))
        }
    }

    static func stop() { UNUserNotificationCenter.current().removeAllPendingNotificationRequests() }
}
