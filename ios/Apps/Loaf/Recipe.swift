import Foundation

struct Food: Identifiable, Hashable, Codable {
    var id: String { name }
    let name: String
    let amount: Double
    let unit: String
    let aisle: String

    func say(_ times: Double) -> String {
        let much = amount * times
        guard amount > 0 else { return unit }
        let number = much.formatted(.number.precision(.fractionLength(much < 10 && much != much.rounded() ? 1 : 0)))
        return unit.isEmpty ? number : "\(number) \(unit)"
    }
}

struct Step: Hashable {
    enum Kind { case hands, rest, heat }
    let say: String
    let more: String
    let kind: Kind
    /// Minutes it takes. A rest or a heat is timed; hands are only guessed.
    let minutes: Int
}

struct Recipe: Identifiable, Hashable {
    let id: String
    let name: String
    let picture: String
    let about: String
    let serves: Int
    let foods: [Food]
    let steps: [Step]
    var minutes: Int { steps.reduce(0) { $0 + $1.minutes } }
    var hands: Int { steps.filter { $0.kind == .hands }.reduce(0) { $0 + $1.minutes } }

    static let all = [
        Recipe(id: "loaf", name: "Long loaf", picture: "bread.webp", about: "Four things in a bowl. Most of the work is leaving it alone.", serves: 4,
               foods: [Food(name: "Strong flour", amount: 500, unit: "g", aisle: "Baking"), Food(name: "Warm water", amount: 340, unit: "ml", aisle: ""), Food(name: "Dry yeast", amount: 7, unit: "g", aisle: "Baking"), Food(name: "Salt", amount: 10, unit: "g", aisle: "Baking")],
               steps: [Step(say: "Stir it all into a rough lump", more: "One hand in, one hand clean. Two minutes, no more.", kind: .hands, minutes: 5),
                       Step(say: "Fold it over itself eight times", more: "Pull a side up, press it into the middle, turn the bowl.", kind: .hands, minutes: 6),
                       Step(say: "Leave it until it has doubled", more: "Under a cloth, away from the window.", kind: .rest, minutes: 90),
                       Step(say: "Shape two long loaves", more: "Roll from the middle out. Flour the table, not the dough.", kind: .hands, minutes: 8),
                       Step(say: "Let them rest under the cloth", more: "Turn the oven to 230 now.", kind: .rest, minutes: 40),
                       Step(say: "Cut the top, then bake", more: "Four quick cuts. A cup of water on the oven floor.", kind: .heat, minutes: 24)]),
        Recipe(id: "soup", name: "Red lentil soup", picture: "soup.webp", about: "One pan, and the bread you did not finish yesterday.", serves: 4,
               foods: [Food(name: "Red lentils", amount: 300, unit: "g", aisle: "Tins and jars"), Food(name: "Onions", amount: 2, unit: "", aisle: "Vegetables"), Food(name: "Tomatoes", amount: 400, unit: "g", aisle: "Tins and jars"), Food(name: "Stale bread", amount: 4, unit: "slices", aisle: "Bread"), Food(name: "Cumin", amount: 2, unit: "tsp", aisle: "Baking")],
               steps: [Step(say: "Cut the onions small", more: "Smaller than you think.", kind: .hands, minutes: 6), Step(say: "Soften them slowly in oil", more: "Low heat, lid on. No colour yet.", kind: .heat, minutes: 10),
                       Step(say: "In with everything else", more: "Lentils, tomatoes, cumin, and a litre of water.", kind: .hands, minutes: 3), Step(say: "Let it bubble gently", more: "Stir when you pass.", kind: .heat, minutes: 25),
                       Step(say: "Fry the bread in cubes", more: "Until it sounds hollow.", kind: .hands, minutes: 6)]),
        Recipe(id: "buns", name: "Nut buns", picture: "buns.webp", about: "They keep for three days under a glass lid. They never have.", serves: 8,
               foods: [Food(name: "Plain flour", amount: 400, unit: "g", aisle: "Baking"), Food(name: "Butter", amount: 180, unit: "g", aisle: "Cold"), Food(name: "Hazelnuts", amount: 150, unit: "g", aisle: "Baking"), Food(name: "Eggs", amount: 2, unit: "", aisle: "Cold"), Food(name: "Brown sugar", amount: 120, unit: "g", aisle: "Baking")],
               steps: [Step(say: "Crush the nuts in a cloth", more: "With the bottom of a pan.", kind: .hands, minutes: 5), Step(say: "Rub the butter in", more: "Until it looks like sand.", kind: .hands, minutes: 8), Step(say: "Chill it on a plate", more: "Cold dough holds its edge.", kind: .rest, minutes: 30),
                       Step(say: "Roll eight rough balls", more: "Wet hands.", kind: .hands, minutes: 7), Step(say: "Bake until the edges turn", more: "180, middle shelf.", kind: .heat, minutes: 18)]),
    ]
    static func named(_ id: String) -> Recipe { all.first { $0.id == id } ?? all[0] }
}
