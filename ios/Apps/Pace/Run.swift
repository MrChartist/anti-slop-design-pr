import SwiftUI

/// A way one runs often: its shape, and what the legs meet along it.
nonisolated struct Way: Identifiable, Hashable {
    let id: String, name: String, metres: Double
    let marks: [Mark]
    let shape: [Double]
    nonisolated struct Mark: Hashable { let at: Double, what: String, how: String; var climb = false }

    static let all = [
        Way(id: "canal", name: "Canal and back", metres: 5000, marks: [Mark(at: 600, what: "The canal", how: "Flat from here. Find your breath."), Mark(at: 1700, what: "The lock", how: "Nine steps up, then easy."), Mark(at: 2700, what: "The hill", how: "Short steps. It is over in two minutes.", climb: true), Mark(at: 3150, what: "The top", how: "Let your arms hang."), Mark(at: 4600, what: "Your street", how: "Now you may go.")], shape: [1, 0.30, 0.2, 0.18, 1.1, 0.10, 2.4]),
        Way(id: "park", name: "Twice round the park", metres: 3200, marks: [Mark(at: 500, what: "The pond", how: "Keep to the left, the ground is soft."), Mark(at: 1600, what: "The gate again", how: "Half of it is done."), Mark(at: 2800, what: "The last bend", how: "Now you may go.")], shape: [1, 0.12, 0.8, 0.09, 2.2, 0.05, 0.4]),
        Way(id: "ridge", name: "Up to the water tower", metres: 8400, marks: [Mark(at: 1500, what: "The long hill", how: "Walk it if you like. It still counts.", climb: true), Mark(at: 4100, what: "The tower", how: "Turn round, look once."), Mark(at: 6900, what: "The road", how: "Mind the cars.")], shape: [1, 0.42, 1.9, 0.22, 0.3, 0.12, 1.2]),
    ]
    static func named(_ id: String) -> Way { all.first { $0.id == id } ?? all[0] }

    /// The way as a closed line, from 0 to 1.
    func point(_ t: Double, in box: CGSize) -> CGPoint {
        let a = t * 2 * .pi - .pi / 2, r = 1 + shape[1] * sin(2 * a + shape[2]) + shape[3] * sin(3 * a + shape[4]) + shape[5] * cos(5 * a + shape[6]), top = 1 + shape[1] + shape[3] + shape[5], s = min(box.width, box.height) / 2 / top
        return CGPoint(x: box.width / 2 + cos(a) * r * s * 1.12, y: box.height / 2 + sin(a) * r * s)
    }
}

nonisolated struct Run: Identifiable, Hashable, Codable {
    var id = UUID()
    let way: String
    let on: Date
    let metres: Double
    /// Seconds for every kilometre; the last one may be a part.
    let splits: [Double]
    var seconds: Double { splits.reduce(0, +) }
    var pace: Double { metres > 0 ? seconds / metres * 1000 : 0 }

    /// How far this run had come after so many seconds.
    func metres(at second: Double) -> Double {
        var left = second
        for (i, s) in splits.enumerated() { let part = min(1000, metres - Double(i) * 1000); if left < s { return Double(i) * 1000 + part * left / s }; left -= s }
        return metres
    }
    /// When this run passed a point.
    func second(at metre: Double) -> Double {
        var sum = 0.0
        for (i, s) in splits.enumerated() { let from = Double(i) * 1000, part = min(1000, metres - from); if metre < from + part { return sum + s * max(0, metre - from) / part }; sum += s }
        return sum
    }

    static func sample(_ now: Date) -> [Run] {
        let day = 86400.0
        return [Run(way: "park", on: now - 1 * day, metres: 3200, splits: [352, 347, 339, 66]), Run(way: "canal", on: now - 3 * day, metres: 5000, splits: [344, 338, 371, 349, 331]), Run(way: "canal", on: now - 6 * day, metres: 5000, splits: [349, 346, 382, 351, 338]), Run(way: "ridge", on: now - 8 * day, metres: 8400, splits: [355, 398, 421, 402, 361, 340, 338, 342, 136]), Run(way: "park", on: now - 10 * day, metres: 3200, splits: [361, 355, 348, 70]), Run(way: "canal", on: now - 13 * day, metres: 5000, splits: [358, 352, 391, 360, 349])]
    }
}

nonisolated func clock(_ s: Double) -> String { let n = Int(max(0, s).rounded()); return n >= 3600 ? "\(n / 3600):\(two(n / 60 % 60)):\(two(n % 60))" : "\(n / 60):\(two(n % 60))" }
private nonisolated func two(_ n: Int) -> String { n < 10 ? "0\(n)" : "\(n)" }
nonisolated func km(_ m: Double) -> String { (m / 1000).formatted(.number.precision(.fractionLength(m.truncatingRemainder(dividingBy: 1000) == 0 ? 0 : 1))) + " km" }

nonisolated extension Color {
    static let clay = Color(red: 0.70, green: 0.24, blue: 0.16), grass = Color(red: 0.055, green: 0.20, blue: 0.155)
    static let clayText = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 1, green: 0.56, blue: 0.44, alpha: 1) : UIColor(red: 0.66, green: 0.21, blue: 0.13, alpha: 1) })
}
