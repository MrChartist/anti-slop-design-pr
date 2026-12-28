import SwiftUI

nonisolated enum Paper: String, CaseIterable, Identifiable, Codable {
    case plain = "Plain", lined = "Lined", squared = "Squared", blue = "Airmail", rose = "Rose"
    var id: String { rawValue }
    var colour: [Double] { switch self { case .plain: [0.985, 0.975, 0.95]; case .lined: [0.99, 0.985, 0.96]; case .squared: [0.97, 0.98, 0.98]; case .blue: [0.80, 0.88, 0.95]; case .rose: [0.96, 0.82, 0.79] } }
    var ink: [Double] { self == .rose ? [0.36, 0.08, 0.12] : [0.09, 0.14, 0.32] }
    var ground: Color { Color(red: colour[0], green: colour[1], blue: colour[2]) }
    var pen: Color { Color(red: ink[0], green: ink[1], blue: ink[2]) }
}

nonisolated struct Letter: Identifiable, Hashable, Codable {
    var id = UUID()
    let from: String
    let to: String
    let text: String
    let paper: Paper
    let stamp: String
    let posted: Date
    var opened = false
    static let me = "You"
    /// A day, and then until the morning round.
    var arrives: Date { let next = posted + 86400, day = Calendar.current.startOfDay(for: next), round = day + 8.5 * 3600; return next <= round ? round : round + 86400 }
    func way(_ now: Date) -> Double { min(1, max(0, now.timeIntervalSince(posted) / arrives.timeIntervalSince(posted))) }
}

nonisolated struct Pal: Identifiable, Hashable { let id: String; let place: String; static let all = [Pal(id: "Ines", place: "Porto"), Pal(id: "Tomas", place: "Brno"), Pal(id: "Grandad", place: "the end of the road")] }

@Observable final class Desk {
    var letters: [Letter] = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(letters), forKey: "letters") } } }
    static let stamps = ["poppies", "shore", "saturn", "jelly", "bread"]

    init() {
        if Launch.screen == nil { letters = UserDefaults.standard.data(forKey: "letters").flatMap { try? JSONDecoder().decode([Letter].self, from: $0) } ?? [] } else if !["start", "empty"].contains(Launch.screen) { sample() }
    }

    /// Letters to look at until somebody writes a real one.
    func sample() {
        let now = currentTime()
        letters = [Letter(from: "Ines", to: Letter.me, text: "I found your scarf. It was in the car the whole time, under the maps, being perfectly quiet about it.\n\nIt rained for six days and on the seventh everybody walked along the river as if they had been let out of school. I bought bread and ate half of it on the bridge.\n\nCome in March, when the light is back.", paper: .blue, stamp: "shore", posted: now - 2.1 * 86400),
                   Letter(from: Letter.me, to: "Tomas", text: "Did the chair ever get its fourth leg?", paper: .lined, stamp: "saturn", posted: now - 0.62 * 86400),
                   Letter(from: "Grandad", to: Letter.me, text: "The hens say hello. One of them has started to walk me to the gate.", paper: .plain, stamp: "poppies", posted: now - 9 * 86400, opened: true),
                   Letter(from: Letter.me, to: "Grandad", text: "Give the hens my best.", paper: .plain, stamp: "bread", posted: now - 12 * 86400, opened: true)]
    }
    func open(_ letter: Letter) { if let i = letters.firstIndex(where: { $0.id == letter.id }) { letters[i].opened = true } }
}

nonisolated extension Color {
    static let desk = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.085, green: 0.125, blue: 0.11, alpha: 1) : UIColor(red: 0.72, green: 0.78, blue: 0.71, alpha: 1) })
    static let seal = Color(red: 0.70, green: 0.15, blue: 0.12)
}
