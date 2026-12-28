import SwiftUI

nonisolated struct Plant: Identifiable, Hashable, Codable {
    let id: String
    var name: String
    let kind: String
    var room: String
    /// Days between two waterings in summer. In winter nearly everything drinks less.
    let every: Int
    let water: String
    let light: String
    var given: [Date]
    var photo: Data? = nil
    var picture: String { "\(id).webp" }

    func pause(_ day: Date) -> Int { let month = Calendar.current.component(.month, from: day); return [11, 12, 1, 2].contains(month) ? Int((Double(every) * 1.6).rounded()) : every }
    func due(_ now: Date) -> Date { Calendar.current.startOfDay(for: (given.max() ?? now - 400 * 86400) + Double(pause(now)) * 86400) }
    /// Days until it is thirsty. Below zero it has been waiting.
    func days(_ now: Date) -> Int { Calendar.current.dateComponents([.day], from: Calendar.current.startOfDay(for: now), to: due(now)).day ?? 0 }

    static func sample(_ now: Date) -> [Plant] {
        func made(_ id: String, _ name: String, _ kind: String, _ room: String, _ every: Int, _ water: String, _ light: String, last: Int) -> Plant {
            var p = Plant(id: id, name: name, kind: kind, room: room, every: every, water: water, light: light, given: []), day = Double(last), i = 0
            // a believable year: now and then a watering was late, once it was forgotten
            while day < 365 { p.given.append(now - day * 86400); let when = now - day * 86400; day += Double(p.pause(when)) + [0, 0, 1, 0, 2, 0, 0, 3][i % 8] + (i == 9 ? Double(every) : 0); i += 1 }
            return p
        }
        return [made("fern", "Fern", "Dryopteris", "Bathroom", 3, "Half a glass, all round the pot", "Away from the window", last: 5), made("haworthia", "Zebra", "Haworthia", "Kitchen", 16, "Three spoons, not on the leaves", "Beside the window", last: 9), made("rosette", "Rose", "Echeveria", "Kitchen", 14, "Three spoons, not on the leaves", "In the window", last: 14),
                made("agave", "Blue", "Agave", "Balcony door", 21, "A small glass", "In the window", last: 20), made("cactus", "Uncle", "Mammillaria", "Desk", 28, "Two spoons, then nothing for a month", "In the window", last: 11), made("banana", "Big one", "Banana", "Living room", 5, "A full glass, and wipe the leaves", "Beside the window", last: 6)]
    }
}

@Observable final class Garden {
    var plants: [Plant] = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(plants), forKey: "plants") } } }
    init() {
        if Launch.screen == nil { plants = UserDefaults.standard.data(forKey: "plants").flatMap { try? JSONDecoder().decode([Plant].self, from: $0) } ?? [] } else if Launch.screen != "empty" { plants = Plant.sample(currentTime()) }
    }
    /// The one that has waited longest against what it can stand. Only one is ever asked for at a time.
    func today(_ now: Date) -> Plant? { plants.filter { $0.days(now) <= 0 }.max { Double(-$0.days(now)) / Double($0.every) < Double(-$1.days(now)) / Double($1.every) } }
    func water(_ p: Plant) { if let i = plants.firstIndex(where: { $0.id == p.id }) { plants[i].given.append(currentTime()) } }
}

extension Color { nonisolated static let leaf = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.66, green: 0.86, blue: 0.50, alpha: 1) : UIColor(red: 0.13, green: 0.35, blue: 0.14, alpha: 1) }) }

/// The plant's picture, its own or one that was taken.
struct Portrait: View {
    let plant: Plant
    var body: some View { if let data = plant.photo, let image = UIImage(data: data) { Image(uiImage: image).resizable() } else { Photo(plant.picture) } }
}
