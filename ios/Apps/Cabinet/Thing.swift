import Foundation

nonisolated struct Thing: Identifiable, Hashable {
    let id: String
    let name: String
    let when: String
    let by: String
    let of: String
    let size: String
    let room: String
    /// Width against height of the picture.
    let shape: Double
    let look: String
    let tell: String

    static let all = [
        Thing(id: "watch", name: "Pocket watch", when: "1820–21", by: "Robert Roskell", of: "Gold, steel, brass and a diamond", size: "7.3 cm tall", room: "Small and gold", shape: 1072 / 1500, look: "Bring the lamp low from the left. The flowers around the dial stand up.",
              tell: "This watch is a little over seven centimetres tall. The case is gold, and so is the dial. The hands are gold and steel. Look at the small dial at the bottom: it counts only seconds. Inside, where nobody would see it, there is a diamond."),
        Thing(id: "violin", name: "Violin", when: "1669", by: "Nicolò Amati, Cremona", of: "Spruce and maple", size: "60.3 cm tall", room: "Made for hands", shape: 586 / 1700, look: "Slide the lamp down one side. The front is not flat, and that is what makes it sing.",
              tell: "Nicolò Amati made this violin in Cremona in 1669. The front is spruce and the back is maple. Move the lamp slowly from one side to the other. You will see that the wood is carved into an arch, and that the arch is highest just under the strings."),
        Thing(id: "shoes", name: "Shoes", when: "1690–1710", by: "Europe, maker unknown", of: "Leather and silk", size: "A pair", room: "Made for hands", shape: 1500 / 707, look: "Hold the lamp above the toe. The leaves are thread, laid over the leather.",
              tell: "Somebody wore these around the year 1700. They are leather, and the leaves and flowers are silk thread. Look at the edges, where they are worn. Nobody wrote down who made them, or for whom."),
        Thing(id: "fan", name: "Folding fan", when: "19th century", by: "Maker unknown", of: "Silver, brass, paper and silk", size: "38.7 cm wide", room: "Made for hands", shape: 1500 / 817, look: "Light it from below. The folds show, and so does how often it was opened.",
              tell: "A fan is a picture that can be put away in a sleeve. This one is paper and silk on ribs of silver and brass. Count the people in the garden. Then bring the lamp up from below and count the folds."),
        Thing(id: "teapot", name: "Teapot", when: "About 1752–55", by: "Chelsea Porcelain Manufactory", of: "Soft-paste porcelain with enamel", size: "12.7 cm tall", room: "Things that pour", shape: 1500 / 1208, look: "Bring the lamp to the right. The flat sides are easier to see in the dark.",
              tell: "This teapot is not quite thirteen centimetres tall. Its sides are flat, and every second one is red. The red is painted on by hand, around the white, not the other way about."),
        Thing(id: "harbour", name: "Teapot with a harbour", when: "About 1790–1800", by: "Royal Porcelain Manufactory, Naples", of: "Soft-paste porcelain", size: "26.7 cm wide", room: "Things that pour", shape: 1500 / 1026, look: "Light it from the left, where the painter's sun is too.",
              tell: "On the side of this teapot is a whole bay, with boats and people on the shore. On the lid lies a small animal. It is the handle. It was made in Naples, where the bay is."),
    ]
    static let rooms = ["Small and gold", "Made for hands", "Things that pour"]
    static func named(_ id: String) -> Thing { all.first { $0.id == id } ?? all[0] }
}
