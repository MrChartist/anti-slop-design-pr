import SwiftUI
import UserNotifications

@Observable final class Night {
    var trouble = false
    var ride: Ride?
    var wake = true
    var arrived = false
    var ticketUntil: Date?
    var tab = 0

    /// Buses from Mill Street in the next hour and a half, worked out from the timetable.
    func departures(_ now: Date) -> [Departure] {
        let hour = Calendar.current.dateInterval(of: .hour, for: now)?.start ?? now
        return Line.all.flatMap { line in
            stride(from: line.first % line.every, to: 180, by: line.every).map { m in
                var d = Departure(line: line, planned: hour + Double(m) * 60)
                if trouble, line.id == "N7", d.planned.timeIntervalSince(now) < 900 { d.cancelled = true }
                if trouble, line.id == "N12", d.planned.timeIntervalSince(now) < 1500 { d.late = 4 }
                return d
            }
        }
        .filter { $0.time > now - 20 && $0.time < now + 5400 }.sorted { $0.time < $1.time }
    }

    func board(_ line: Line, to stop: String) {
        let ride = Ride(line: line.id, to: stop, began: currentTime()); self.ride = ride; arrived = false
        guard wake else { return }
        Task {
            let centre = UNUserNotificationCenter.current()
            guard (try? await centre.requestAuthorization(options: [.alert, .sound])) == true else { return }
            let note = UNMutableNotificationContent(); note.title = "Next stop is yours"; note.body = "\(stop). Get your things."; note.sound = .default
            try? await centre.add(UNNotificationRequest(identifier: "wake", content: note, trigger: UNTimeIntervalNotificationTrigger(timeInterval: max(1, (Double(ride.last) - 1) * Ride.between), repeats: false)))
        }
    }

    func off() { ride = nil; arrived = false; UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["wake"]) }
}
