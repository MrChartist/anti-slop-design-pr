import SwiftUI

nonisolated struct Room: Identifiable, Hashable { let id: String; let name: String; let box: CGRect; let floor: Floor; enum Floor { case planks, tiles, carpet } }

nonisolated struct Lamp: Identifiable, Hashable, Codable {
    let id: String
    var name: String
    var room: String
    var x: Double, y: Double
    var reach: Double
    var on = false
    var power = 0.8
    /// 0 candle, 1 noon.
    var cool = 0.2
    var lost = false
    var at: CGPoint { CGPoint(x: x, y: y) }
    var strength: Double { on && !lost ? power : 0 }
    var tone: [Double] { [1, 0.70 + 0.27 * cool, 0.36 + 0.62 * cool] }
}

nonisolated struct Wall: Hashable { let a: CGPoint, b: CGPoint; init(_ x: Double, _ y: Double, _ u: Double, _ v: Double) { a = CGPoint(x: x, y: y); b = CGPoint(x: u, y: v) } }

/// A small flat, in metres, seen from above.
nonisolated enum House {
    static let size = CGSize(width: 10, height: 13)
    static let rooms = [
        Room(id: "living", name: "Living room", box: CGRect(x: 0, y: 0, width: 6, height: 5.2), floor: .planks),
        Room(id: "kitchen", name: "Kitchen", box: CGRect(x: 6, y: 0, width: 4, height: 5.2), floor: .tiles),
        Room(id: "hall", name: "Hall", box: CGRect(x: 0, y: 5.2, width: 10, height: 1.6), floor: .planks),
        Room(id: "bedroom", name: "Bedroom", box: CGRect(x: 0, y: 6.8, width: 5.4, height: 6.2), floor: .carpet),
        Room(id: "bath", name: "Bath", box: CGRect(x: 7, y: 6.8, width: 3, height: 2.8), floor: .tiles),
        Room(id: "small", name: "Small room", box: CGRect(x: 5.4, y: 9.6, width: 4.6, height: 3.4), floor: .planks),
    ]
    static let walls = [
        Wall(0, 0, 10, 0), Wall(10, 0, 10, 13), Wall(10, 13, 0, 13), Wall(0, 13, 0, 0),
        Wall(6, 0, 6, 1.5), Wall(6, 3.5, 6, 5.2), Wall(0, 5.2, 2.2, 5.2), Wall(3.6, 5.2, 7.0, 5.2), Wall(8.1, 5.2, 10, 5.2),
        Wall(0, 6.8, 1.6, 6.8), Wall(2.7, 6.8, 5.4, 6.8), Wall(7, 6.8, 10, 6.8), Wall(5.4, 6.8, 5.4, 13), Wall(7, 6.8, 7, 7.5), Wall(7, 8.5, 7, 9.6), Wall(5.4, 9.6, 5.7, 9.6), Wall(6.7, 9.6, 10, 9.6),
    ]
    static let lamps = [
        Lamp(id: "floor", name: "Floor lamp", room: "living", x: 0.75, y: 0.8, reach: 6.2, on: true, power: 0.85, cool: 0.12),
        Lamp(id: "reading", name: "Reading lamp", room: "living", x: 5.3, y: 4.5, reach: 3.6, power: 0.7, cool: 0.2),
        Lamp(id: "table", name: "Over the table", room: "kitchen", x: 8.0, y: 3.0, reach: 5.6, on: true, power: 0.9, cool: 0.34),
        Lamp(id: "hall", name: "Hall light", room: "hall", x: 4.6, y: 6.0, reach: 4.6, power: 0.5, cool: 0.3),
        Lamp(id: "bed", name: "By the bed", room: "bedroom", x: 0.5, y: 8.7, reach: 4.2, on: true, power: 0.55, cool: 0.02),
        Lamp(id: "mirror", name: "Mirror", room: "bath", x: 8.6, y: 7.1, reach: 3.6, power: 0.9, cool: 0.75),
        Lamp(id: "desk", name: "Desk lamp", room: "small", x: 9.2, y: 12.2, reach: 4.0, power: 0.8, cool: 0.5),
    ]

    /// What a lamp can see. A ray goes to every corner and a hair past it, and stops at the first wall.
    static func reach(from p: CGPoint) -> [CGPoint] {
        var angles: [Double] = []
        for wall in walls { for c in [wall.a, wall.b] { let k = atan2(c.y - p.y, c.x - p.x); angles += [k - 0.0004, k, k + 0.0004] } }
        return angles.sorted().map { k in
            let dx = cos(k), dy = sin(k); var near = 40.0
            for w in walls {
                let ex = w.b.x - w.a.x, ey = w.b.y - w.a.y, d = dx * ey - dy * ex; guard abs(d) > 1e-9 else { continue }
                let t = ((w.a.x - p.x) * ey - (w.a.y - p.y) * ex) / d, u = ((w.a.x - p.x) * dy - (w.a.y - p.y) * dx) / d
                if t > 1e-6, u >= -1e-6, u <= 1.000001 { near = min(near, t) }
            }
            return CGPoint(x: p.x + dx * near, y: p.y + dy * near)
        }
    }
}

nonisolated struct Person: Identifiable, Hashable { let id: String; let says: String; let room: String? }

@Observable final class Home {
    var lamps = House.lamps
    var away = false
    /// Who is in, so that light can wait for them. Sample people.
    let people = [Person(id: "Ada", says: "in the kitchen", room: "kitchen"), Person(id: "Sam", says: "home since 17:20", room: "living"), Person(id: "Noor", says: "out, 20 minutes away", room: nil)]

    func lit(_ room: Room) -> Bool { lamps.contains { $0.room == room.id && $0.strength > 0 } }
    func toggle(_ room: Room) { let want = !lit(room); for i in lamps.indices where lamps[i].room == room.id && !lamps[i].lost { lamps[i].on = want; if want, lamps[i].power < 0.1 { lamps[i].power = 0.6 } } }
    func set(_ room: Room, _ power: Double) { for i in lamps.indices where lamps[i].room == room.id && !lamps[i].lost { lamps[i].power = power; lamps[i].on = power > 0.02 } }
    func level(_ room: Room) -> Double { lamps.filter { $0.room == room.id }.map(\.strength).max() ?? 0 }

    func scene(_ name: Scene) { away = false; for i in lamps.indices { let s = name.light(lamps[i]); lamps[i].on = s.0 > 0; if s.0 > 0 { lamps[i].power = s.0; lamps[i].cool = s.1 } } }

    var sentence: String {
        if away { return "Everybody is out" }
        let on = House.rooms.filter(lit); let lost = lamps.first(where: \.lost)
        if let lost { return "\(lost.name) does not answer" }
        return switch on.count { case 0: "The house is dark"; case 1: "Light in the \(on[0].name.lowercased())"; case House.rooms.count: "Light everywhere"; default: "Light in \(on.count) rooms" }
    }
}

nonisolated enum Scene: String, CaseIterable, Identifiable {
    case supper = "Supper", film = "Film", late = "Up at night", clean = "Cleaning", off = "All off"
    var id: String { rawValue }
    var symbol: String { switch self { case .supper: "fork.knife"; case .film: "film"; case .late: "moon"; case .clean: "sparkles"; case .off: "power" } }
    func light(_ l: Lamp) -> (Double, Double) {
        switch self {
        case .supper: l.id == "table" ? (0.8, 0.1) : l.id == "floor" ? (0.4, 0.05) : (0, 0)
        case .film: l.id == "floor" ? (0.22, 0) : l.id == "hall" ? (0.12, 0) : (0, 0)
        case .late: ["hall", "mirror"].contains(l.id) ? (0.16, 0) : (0, 0)
        case .clean: (1, 0.8)
        case .off: (0, 0)
        }
    }
}
