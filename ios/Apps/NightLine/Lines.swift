import SwiftUI

nonisolated struct Line: Identifiable, Hashable, Codable {
    let id: String
    let to: String
    let hue: [Double]
    let every: Int
    let first: Int
    let stops: [String]
    var colour: Color { Color(red: hue[0], green: hue[1], blue: hue[2]) }
    /// Words on top of the line's own colour.
    var ink: Color { hue[0] * 0.3 + hue[1] * 0.59 + hue[2] * 0.11 > 0.5 ? Color(red: 0.05, green: 0.09, blue: 0.08) : .white }

    static let all = [
        Line(id: "N7", to: "Harbour Gate", hue: [0.98, 0.78, 0.18], every: 15, first: 6, stops: ["Mill Street", "Old Brewery", "St Anne's", "Canal Bridge", "The Arches", "Lock Lane", "Fish Market", "Harbour Gate"]),
        Line(id: "N12", to: "Hill Top", hue: [0.80, 0.16, 0.14], every: 20, first: 11, stops: ["Mill Street", "Town Hall", "The Arches", "Library", "Station", "North Road", "Park Gate", "Hill Top"]),
        Line(id: "N3", to: "East Fields", hue: [0.07, 0.36, 0.72], every: 30, first: 24, stops: ["Mill Street", "Hospital", "Baker's Row", "Ring Road", "Brick Lane", "East Fields"]),
    ]
    static func named(_ id: String) -> Line { all.first { $0.id == id } ?? all[0] }
}

nonisolated struct Departure: Identifiable, Hashable {
    var id: String { line.id + "\(time.timeIntervalSince1970)" }
    let line: Line
    let planned: Date
    var late = 0
    var cancelled = false
    var time: Date { planned + Double(late) * 60 }
    func minutes(_ now: Date) -> Double { time.timeIntervalSince(now) / 60 }
}

nonisolated struct Place: Identifiable, Hashable, Codable {
    var id: String { name }
    let name: String
    let symbol: String
    let line: String
    let stop: String
    let walk: Int
    static let sample = [Place(name: "Home", symbol: "house", line: "N7", stop: "Lock Lane", walk: 4), Place(name: "Work", symbol: "building.2", line: "N12", stop: "Station", walk: 2), Place(name: "Nan", symbol: "heart", line: "N3", stop: "Brick Lane", walk: 6)]
}

/// Counts stops, because at night that is what one looks out of the window for.
nonisolated struct Ride: Codable, Hashable {
    let line: String
    let to: String
    let began: Date
    static let between = 110.0
    var route: Line { .named(line) }
    var last: Int { route.stops.firstIndex(of: to) ?? route.stops.count - 1 }
    /// 2.4 means two stops passed and nearly half way to the next.
    func at(_ now: Date) -> Double { min(Double(last), max(0, now.timeIntervalSince(began) / Ride.between)) }
    func left(_ now: Date) -> Int { last - Int(at(now)) }
    var arrives: Date { began + Double(last) * Ride.between }
}
