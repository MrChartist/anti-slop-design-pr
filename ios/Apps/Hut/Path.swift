import SwiftUI

nonisolated struct Hut: Identifiable, Hashable {
    let id: String
    let name: String
    /// Kilometres from the road, and metres above the sea.
    let km: Double, high: Double
    let beds: Int, price: Double
    let keeper: String
    let about: String
    let has: [String]

    static let all = [
        Hut(id: "wood", name: "Keeper's House", km: 3.1, high: 1120, beds: 6, price: 28, keeper: "Somebody is there from May to October", about: "The first roof after the road. Most people only stop for soup, so the nights are quiet.", has: ["Soup until eight", "Stove", "Water from the well"]),
        Hut(id: "lake", name: "Lake House", km: 7.4, high: 1740, beds: 4, price: 34, keeper: "Nobody there. The door has a code", about: "It stands in the water on wooden legs. At night you hear it under the floor.", has: ["Boat", "Stove and wood", "No signal"]),
        Hut(id: "barn", name: "Old Barn", km: 11.8, high: 2050, beds: 8, price: 18, keeper: "Nobody there. The door has a code", about: "Hay below, beds above. The door faces the snow on the other side of the valley.", has: ["Gas ring", "Blankets", "Water 200 m below"]),
        Hut(id: "high", name: "High Meadow", km: 15.2, high: 2310, beds: 4, price: 26, keeper: "Somebody is there from June to September", about: "One room in the middle of a very large field. The sun arrives here first.", has: ["Breakfast", "Stove", "Lamp until ten"]),
    ]
    static func named(_ id: String) -> Hut { all.first { $0.id == id } ?? all[0] }
    var picture: String { id + ".webp" }

    /// Which beds are taken on a night. Made up, but always the same for the same night.
    func taken(_ night: Date) -> Set<Int> {
        let n = Int(night.timeIntervalSince1970 / 86400), weekend = [6, 7].contains(Calendar.current.component(.weekday, from: night)), much = weekend ? 0.85 : 0.38
        return Set((0..<beds).filter { bed in let x = sin(Double(n) * 12.9898 + Double(bed) * 78.233 + km) * 43758.5453; return x - x.rounded(.down) < much })
    }
    func free(_ night: Date) -> Int { beds - taken(night).count }
}

/// The path as it climbs. Height and time are both read from it.
nonisolated enum Trail {
    static let long = 17.6
    private static let marks: [(Double, Double)] = [(0, 860), (1.4, 930), (3.1, 1120), (4.6, 1410), (6.0, 1790), (7.4, 1740), (9.0, 1905), (10.4, 2240), (11.8, 2050), (13.4, 2120), (15.2, 2310), (16.4, 2520), (17.6, 2470)]

    static func high(_ km: Double) -> Double {
        let i = max(1, marks.firstIndex { $0.0 >= km } ?? marks.count - 1), a = marks[i - 1], b = marks[i], t = min(1, max(0, (km - a.0) / (b.0 - a.0))), s = t * t * (3 - 2 * t)
        return a.1 + (b.1 - a.1) * s + 16 * sin(km * 7.3) + 9 * sin(km * 17.1)
    }
    /// An hour for four kilometres, and nine minutes more for each hundred metres up.
    static func minutes(to km: Double) -> Double { var up = 0.0, x = 0.0; while x < km { up += max(0, high(min(km, x + 0.2)) - high(x)); x += 0.2 }; return km / 4 * 60 + up / 400 * 60 * 0.6 }
}

nonisolated struct Stay: Identifiable, Hashable, Codable {
    var id = UUID()
    let hut: String
    let from: Date
    let nights: Int
    let beds: [Int]
    let code: String
    var note = ""
    var place: Hut { .named(hut) }
    var to: Date { Calendar.current.date(byAdding: .day, value: nights, to: from)! }
    var price: Double { place.price * Double(nights * beds.count) }
}

@Observable final class Trips {
    var stays: [Stay] = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(stays), forKey: "stays") } } }
    init() {
        if Launch.screen == nil { stays = UserDefaults.standard.data(forKey: "stays").flatMap { try? JSONDecoder().decode([Stay].self, from: $0) } ?? []; return }
        guard Launch.screen != "none" else { return }
        let day = Calendar.current.startOfDay(for: currentTime())
        stays = [Stay(hut: "lake", from: day, nights: 2, beds: [1, 2], code: "4071"), Stay(hut: "high", from: day - 172 * 86400, nights: 1, beds: [0], code: "8816", note: "Left the lamp on. Sorry. The keeper laughed."), Stay(hut: "wood", from: day - 173 * 86400, nights: 1, beds: [3], code: "2205", note: "Three bowls of soup.")]
    }
}

nonisolated func walk(_ minutes: Double) -> String { let m = Int((minutes / 5).rounded()) * 5; return m < 60 ? "\(m) minutes" : m % 60 == 0 ? "\(m / 60) \(m == 60 ? "hour" : "hours")" : "\(m / 60) h \(m % 60) min" }

extension Color { nonisolated static let pine = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.60, green: 0.83, blue: 0.68, alpha: 1) : UIColor(red: 0.08, green: 0.30, blue: 0.21, alpha: 1) }) }
