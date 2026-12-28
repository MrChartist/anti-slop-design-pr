import Foundation

/// A place on the beach at a known height. Below that height of water it is dry.
nonisolated struct Mark: Identifiable, Hashable, Codable {
    var id: String { name }
    let name: String
    let height: Double
}

nonisolated struct Beach: Identifiable, Hashable {
    let id: String
    let name: String
    let picture: String
    let about: String
    /// Hours this beach is behind the sample harbour, and how much of its range it has.
    let late: Double
    let range: Double
    let latitude: Double
    let longitude: Double
    let marks: [Mark]

    static let all = [
        Beach(id: "north", name: "North Beach", picture: "sea-2.webp", about: "Two miles of flat sand. The sea comes in behind you before it comes in front of you.", late: 0, range: 1, latitude: 54.5, longitude: -0.6,
              marks: [Mark(name: "The steps", height: 4.4), Mark(name: "The causeway", height: 3.1), Mark(name: "The wreck", height: 1.4)]),
        Beach(id: "arch", name: "Arch Bay", picture: "place-12.webp", about: "At low water you can walk through the arch. The path up is at the west end only.", late: 1.6, range: 0.62, latitude: 50.6, longitude: -2.3,
              marks: [Mark(name: "The path up", height: 2.9), Mark(name: "Round the point", height: 1.8), Mark(name: "Through the arch", height: 0.9)]),
        Beach(id: "cove", name: "Fall Cove", picture: "place-24.webp", about: "The waterfall lands on the sand, or in the sea, depending on when you come.", late: 3.1, range: 0.45, latitude: 36.2, longitude: -121.7,
              marks: [Mark(name: "Under the fall", height: 1.9), Mark(name: "The far sand", height: 1.1)]),
        Beach(id: "stones", name: "Black Stones", picture: "place-19.webp", about: "Pools between the stones for two hours each side of low water. Slippery all year.", late: 5.2, range: 0.9, latitude: 57.2, longitude: -6.2,
              marks: [Mark(name: "The boat ring", height: 3.8), Mark(name: "The upper pools", height: 2.3), Mark(name: "The lower pools", height: 1.0)]),
    ]
    static func named(_ id: String) -> Beach { all.first { $0.id == id } ?? all[0] }
}

/// The sea as a sum of the moon's pull and the sun's. A sample: it moves like a real tide, but it is nobody's tide table.
nonisolated extension Beach {
    static let highest = 5.2

    func level(_ date: Date) -> Double {
        let h = date.timeIntervalSince1970 / 3600 - late
        let moon = 1.85 * cos(2 * .pi * (h - 4.1) / 12.4206), sun = 0.6 * cos(2 * .pi * (h - 2.4) / 12), slant = 0.18 * cos(2 * .pi * (h - 9) / 24.84)
        return max(0.05, (2.6 + moon + sun + slant) * range)
    }

    func rising(_ date: Date) -> Bool { level(date + 60) > level(date) }

    struct Turn: Identifiable, Hashable { var id: Date { date }; let date: Date; let level: Double; let high: Bool }

    /// Every high and low water between two times.
    func turns(from: Date, to: Date) -> [Turn] {
        var found: [Turn] = [], t = from
        while t < to {
            let next = t + 360, a = rising(t), b = rising(next)
            if a != b {
                var low = t, high = next
                for _ in 0..<10 { let mid = low + high.timeIntervalSince(low) / 2; if rising(mid) == a { low = mid } else { high = mid } }
                found.append(Turn(date: low, level: level(low), high: a))
            }
            t = next
        }
        return found
    }

    /// When the water next passes this height.
    func crossing(_ height: Double, after: Date, within: TimeInterval = 26 * 3600) -> Date? {
        let wet = level(after) >= height
        var t = after
        while t < after + within {
            let next = t + 360
            if (level(next) >= height) != wet {
                var a = t, b = next
                for _ in 0..<9 { let mid = a + b.timeIntervalSince(a) / 2; if (level(mid) >= height) == wet { a = mid } else { b = mid } }
                return b
            }
            t = next
        }
        return nil
    }

    /// How high the sun stands, in degrees. Below nought it is night.
    func sun(_ date: Date) -> Double {
        let days = date.timeIntervalSince1970 / 86400 - 10957.5, rad = Double.pi / 180
        let mean = (357.529 + 0.98560028 * days) * rad, long = (280.459 + 0.98564736 * days + 1.915 * sin(mean) + 0.02 * sin(2 * mean)) * rad, tilt = 23.439 * rad
        let up = asin(sin(tilt) * sin(long)), across = atan2(cos(tilt) * sin(long), cos(long)), star = (280.46062 + 360.98564737 * days + longitude) * rad
        return asin(sin(latitude * rad) * sin(up) + cos(latitude * rad) * cos(up) * cos(star - across)) / rad
    }
}
