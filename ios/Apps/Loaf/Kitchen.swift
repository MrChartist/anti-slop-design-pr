import SwiftUI
import UserNotifications

struct Running: Identifiable, Codable, Hashable {
    var id = UUID()
    let recipe: String
    let step: Int
    let name: String
    let from: Date
    let until: Date
    func share(_ now: Date) -> Double { min(1, max(0, now.timeIntervalSince(from) / until.timeIntervalSince(from))) }
}

/// What is on the stove, what is on the list, and what was learned last time.
@Observable final class Kitchen {
    var timers: [Running] = [] { didSet { keep(timers, "timers") } }
    var list: [Food] = [] { didSet { keep(list, "list") } }
    var got: Set<String> = [] { didSet { keep(got, "got") } }
    /// Minutes to add or take away in the oven next time, for each recipe.
    var learned: [String: Int] = [:] { didSet { keep(learned, "learned") } }
    var cooking: Recipe?
    var step = 0

    init() {
        timers = read("timers") ?? []; list = read("list") ?? []; got = read("got") ?? []; learned = read("learned") ?? [:]
        timers.removeAll { $0.until < .now - 3600 }
    }

    func start(_ recipe: Recipe, _ n: Int) {
        let s = recipe.steps[n], now = currentTime(), run = Running(recipe: recipe.id, step: n, name: s.say, from: now, until: now + Double(minutes(recipe, n)) * 60)
        timers.append(run)
        Task {
            let centre = UNUserNotificationCenter.current()
            guard (try? await centre.requestAuthorization(options: [.alert, .sound])) == true else { return }
            let note = UNMutableNotificationContent(); note.title = "\(recipe.name): time is up"; note.body = recipe.steps.indices.contains(n + 1) ? "Next: \(recipe.steps[n + 1].say.lowercased())." : "Take it out."; note.sound = .default
            try? await centre.add(UNNotificationRequest(identifier: run.id.uuidString, content: note, trigger: UNTimeIntervalNotificationTrigger(timeInterval: max(1, run.until.timeIntervalSinceNow), repeats: false)))
        }
    }

    func stop(_ run: Running) { timers.removeAll { $0.id == run.id }; UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [run.id.uuidString]) }

    func timer(_ recipe: Recipe, _ n: Int) -> Running? { timers.first { $0.recipe == recipe.id && $0.step == n } }

    /// The last heat of a recipe is the one the crust teaches about.
    func minutes(_ recipe: Recipe, _ n: Int) -> Int { recipe.steps[n].minutes + (n == recipe.steps.lastIndex { $0.kind == .heat } ? learned[recipe.id] ?? 0 : 0) }

    func add(_ recipe: Recipe, _ times: Double) {
        for food in recipe.foods where !food.aisle.isEmpty {
            let more = Food(name: food.name, amount: food.amount * times + (list.first { $0.name == food.name }?.amount ?? 0), unit: food.unit, aisle: food.aisle)
            list.removeAll { $0.name == food.name }; list.append(more); got.remove(food.name)
        }
    }

    private func keep(_ value: some Encodable, _ key: String) { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(value), forKey: key) } }
    private func read<T: Decodable>(_ key: String) -> T? { Launch.screen == nil ? UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) } : nil }
}
