import SwiftUI

/// A photograph that takes light. Four small pictures say how much every part of the surface receives from the left, the right, above and below; the lamp mixes them.
struct Lit: View {
    let thing: Thing
    /// Where the lamp hangs: 0,0 is the middle of the thing, 1 its edge.
    var lamp: CGPoint
    /// 0 is a dark room.
    var power = 1.0

    var body: some View {
        let far = max(0.001, hypot(lamp.x, lamp.y)), x = lamp.x / far, y = lamp.y / far, side = min(1, 0.25 + far), front = 1 - side
        let w: [String: Double] = ["l": max(0, -x) * side + front * 0.42, "r": max(0, x) * side + front * 0.42, "t": max(0, -y) * side + front * 0.42 + 0.10, "b": max(0, y) * side + front * 0.30]
        ZStack {
            Photo("\(thing.id).webp")
                .overlay { sum(w, "", 1.15).colorMultiply(Color(red: 1, green: 0.95, blue: 0.87)).blendMode(.multiply) }
                .overlay { sum(w, "s", 0.55).colorMultiply(Color(red: 1, green: 0.95, blue: 0.86)).blendMode(.plusLighter) }
                .compositingGroup()
                .mask { Photo("\(thing.id).webp") }
                .opacity(power)
        }
        .aspectRatio(thing.shape, contentMode: .fit)
        .accessibilityElement(children: .ignore).accessibilityLabel("\(thing.name), \(thing.when)").accessibilityAddTraits(.isImage)
    }

    private func sum(_ w: [String: Double], _ kind: String, _ much: Double) -> some View {
        ZStack {
            Color.black
            ForEach(["l", "r", "t", "b"], id: \.self) { s in Photo("\(thing.id)-\(s)\(kind).webp").opacity(min(1, (w[s] ?? 0) * much)).blendMode(.plusLighter) }
        }
        .compositingGroup()
    }
}
