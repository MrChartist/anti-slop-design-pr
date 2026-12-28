import SwiftUI

/// One place on the dial. It never ends and never repeats, because the phone makes it as it goes.
nonisolated struct Station: Identifiable, Hashable {
    enum Kind: Int { case rain, sea, chord, train, crickets, wind }
    let id: String
    let name: String
    let at: Double
    let about: String
    let kind: Kind
    let ground: [Double]
    let figure: [Double]
    let ink: [Double]

    static let all = [
        Station(id: "rain", name: "Rain on\na tin roof", at: 88.2, about: "Heavy at first. It gives up about once a minute, then thinks again.", kind: .rain, ground: [0.13, 0.33, 0.41], figure: [0.78, 0.91, 0.90], ink: [1, 1, 1]),
        Station(id: "chord", name: "One long\nchord", at: 91.7, about: "Five notes that drift apart by a hair and find each other again.", kind: .chord, ground: [0.95, 0.42, 0.24], figure: [0.99, 0.80, 0.62], ink: [0.20, 0.05, 0.02]),
        Station(id: "sea", name: "Low tide\nat night", at: 94.4, about: "Small waves on flat sand. Nobody is there.", kind: .sea, ground: [0.86, 0.90, 0.84], figure: [0.06, 0.36, 0.42], ink: [0.03, 0.18, 0.22]),
        Station(id: "train", name: "Sleeper\nto the coast", at: 98.9, about: "The middle berth. A bridge comes every few minutes.", kind: .train, ground: [0.10, 0.12, 0.11], figure: [0.97, 0.79, 0.27], ink: [0.99, 0.95, 0.84]),
        Station(id: "crickets", name: "A field\nin August", at: 102.6, about: "They get faster when the evening is warm.", kind: .crickets, ground: [0.98, 0.80, 0.22], figure: [0.19, 0.29, 0.10], ink: [0.14, 0.20, 0.06]),
        Station(id: "wind", name: "Wind in\nthe rigging", at: 106.1, about: "A harbour in February. The boats knock.", kind: .wind, ground: [0.80, 0.86, 0.93], figure: [0.72, 0.17, 0.15], ink: [0.10, 0.13, 0.22]),
    ]
    static let low = 86.5, high = 107.8
}

nonisolated extension Array where Element == Double {
    var colour: Color { Color(red: self[0], green: self[1], blue: self[2]) }
    func mixed(_ other: [Double], _ k: Double) -> [Double] { zip(self, other).map { $0 + ($1 - $0) * k } }
}
