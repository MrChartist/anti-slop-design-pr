import SwiftUI

nonisolated struct Friend: Identifiable, Hashable, Codable { let id: String; let hue: [Double]; var colour: Color { Color(red: hue[0], green: hue[1], blue: hue[2]) }
    /// The same colour for words: deeper by day, paler by night, until it can be read.
    var ink: Color {
        func light(_ c: [Double]) -> Double { let l = c.map { $0 <= 0.04 ? $0 / 12.92 : pow(($0 + 0.055) / 1.055, 2.4) }; return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] }
        var day = hue, night = hue
        while light(day) > 0.15 { day = day.map { $0 * 0.96 } }
        while light(night) < 0.30 { night = night.map { $0 + (1 - $0) * 0.05 } }
        return .dayNight((day[0], day[1], day[2]), (night[0], night[1], night[2]))
    }
}

/// One thing paid for. Everybody in `for` had an equal part of it.
nonisolated struct Paid: Identifiable, Hashable, Codable {
    var id = UUID()
    let what: String
    let cents: Int
    let by: String
    let with: [String]
    let on: Date
    var trip: String? = nil
    var settles = false
    /// The parts in cents. The odd cent goes to whoever paid, so the sum is always right.
    func part(_ name: String) -> Int { guard with.contains(name) else { return 0 }; let each = cents / with.count; return name == by ? cents - each * (with.count - 1) : each }
}

@Observable final class Book {
    static let me = "You"
    static let all = [Friend(id: "Sam", hue: [0.90, 0.36, 0.22]), Friend(id: "Noor", hue: [0.10, 0.45, 0.40]), Friend(id: "Ada", hue: [0.93, 0.68, 0.14]), Friend(id: "Leo", hue: [0.25, 0.37, 0.72])]
    var paid: [Paid] = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(paid), forKey: "paid") } } }

    init() {
        if Launch.screen == nil { paid = UserDefaults.standard.data(forKey: "paid").flatMap { try? JSONDecoder().decode([Paid].self, from: $0) } ?? [] } else if !["empty", "start"].contains(Launch.screen) { sample() }
    }

    func sample() {
        let now = currentTime(); func ago(_ d: Double) -> Date { now - d * 86400 }
        paid = [Paid(what: "Dinner at the harbour", cents: 9640, by: Book.me, with: [Book.me, "Sam", "Noor"], on: ago(2), trip: "Lisbon"), Paid(what: "Night train", cents: 13800, by: "Noor", with: [Book.me, "Sam", "Noor"], on: ago(4), trip: "Lisbon"), Paid(what: "The flat", cents: 28200, by: Book.me, with: [Book.me, "Sam", "Noor"], on: ago(5), trip: "Lisbon"),
                Paid(what: "Cinema", cents: 2300, by: "Ada", with: [Book.me, "Ada"], on: ago(9)), Paid(what: "Birthday cake", cents: 3150, by: Book.me, with: [Book.me, "Ada", "Leo"], on: ago(16)), Paid(what: "Taxi", cents: 1840, by: "Leo", with: [Book.me, "Leo"], on: ago(20))]
    }

    /// What this friend owes me. Below zero, I owe them.
    func owes(_ friend: String, only trip: String? = nil) -> Int {
        paid.filter { trip == nil || $0.trip == trip }.reduce(0) { $0 + ($1.by == Book.me ? $1.part(friend) : $1.by == friend ? -$1.part(Book.me) : 0) }
    }
    var total: Int { Book.all.reduce(0) { $0 + owes($1.id) } }
    func settle(_ friend: String) { let sum = owes(friend); guard sum != 0 else { return }; paid.insert(Paid(what: sum > 0 ? "\(friend) paid you back" : "You paid \(friend) back", cents: abs(sum), by: sum > 0 ? friend : Book.me, with: [sum > 0 ? Book.me : friend], on: currentTime(), settles: true), at: 0) }

    /// Few payments that make a whole trip even: the one who is owed most is paid by the one who owes most, again and again.
    func fewest(_ trip: String) -> [(from: String, to: String, cents: Int)] {
        var left: [String: Int] = [:]
        for p in paid where p.trip == trip { left[p.by, default: 0] += p.cents; for w in p.with { left[w, default: 0] -= p.part(w) } }
        var out: [(from: String, to: String, cents: Int)] = []
        while let low = left.min(by: { ($0.value, $0.key) < ($1.value, $1.key) }), let high = left.max(by: { ($0.value, $0.key) < ($1.value, $1.key) }), low.value < 0, high.value > 0 { let much = min(-low.value, high.value); out.append((low.key, high.key, much)); left[low.key]! += much; left[high.key]! -= much }
        return out
    }
}

/// Understands "Dinner 48 with Sam and Noor", "Leo paid 12.50 for taxi with me".
nonisolated struct Heard: Equatable {
    var what = "", cents = 0, by = "You", with: [String] = []
    init(_ text: String, names: [String]) {
        var rest = text
        if let hit = text.firstMatch(of: /(\d+)(?:[.,](\d{1,2}))?/) { let small = String(hit.2 ?? "0"); cents = (Int(hit.1) ?? 0) * 100 + (Int(small.count == 1 ? small + "0" : small) ?? 0); rest = text.replacingCharacters(in: hit.range, with: " ") }
        let low = text.lowercased()
        for name in names where low.contains(name.lowercased()) {
            if low.contains(name.lowercased() + " paid") { by = name } else { with.append(name) }
            rest = rest.replacing(try! Regex("(?i)\\b\(name)\\b"), with: " ")
        }
        what = rest.replacing(/(?i)\b(paid|with|and|for|me|i|euros?|by|eur)\b|[€$£,&]/, with: " ").split(separator: " ").joined(separator: " ")
        what = what.prefix(1).uppercased() + what.dropFirst()
        if by == "You" || with.isEmpty || low.contains(" me") { with.insert("You", at: 0) }
        if by != "You", !with.contains(by) { with.append(by) }
    }
    var ready: Bool { cents > 0 && with.count > 1 }
}

nonisolated func money(_ cents: Int) -> String { (Double(abs(cents)) / 100).formatted(.currency(code: "EUR")) }
nonisolated func listed(_ names: [String]) -> String { names.formatted(.list(type: .and)) }
