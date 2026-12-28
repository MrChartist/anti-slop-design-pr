import SwiftUI

/// A plank on a stone. It leans to whoever has paid more than their part, and lies level when nobody owes anybody.
struct Beam: View, Animatable {
    /// -1 leans fully to them, 1 fully to you.
    nonisolated var lean: Double
    let left: [Friend]
    var animatableData: Double { get { lean } set { lean = newValue } }

    var body: some View {
        Canvas { space, size in
            let w = size.width, h = size.height, foot = CGPoint(x: w / 2, y: h * 0.70), a = lean * 0.24, half = w * 0.40, thick = 15.0
            // the stone
            var stone = Path(); stone.move(to: CGPoint(x: foot.x - 42, y: h)); stone.addQuadCurve(to: CGPoint(x: foot.x, y: foot.y + 3), control: CGPoint(x: foot.x - 26, y: foot.y + 3)); stone.addQuadCurve(to: CGPoint(x: foot.x + 42, y: h), control: CGPoint(x: foot.x + 26, y: foot.y + 3)); stone.closeSubpath()
            space.fill(stone, with: .color(.primary))
            var tilted = space; tilted.translateBy(x: foot.x, y: foot.y); tilted.rotate(by: .radians(a)); tilted.translateBy(x: -foot.x, y: -foot.y)
            tilted.fill(Path(roundedRect: CGRect(x: foot.x - half, y: foot.y - thick, width: half * 2, height: thick), cornerRadius: 3), with: .color(.primary))
            // they stand on the left, you on the right
            let each = min(64.0, half * 0.92 / Double(max(1, left.count)))
            for (i, friend) in left.enumerated() {
                let r = each / 2 - 1.5, x = foot.x - half + 8 + each * (Double(i) + 0.5), at = CGPoint(x: x, y: foot.y - thick - r)
                tilted.fill(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: 2 * r, height: 2 * r)), with: .color(friend.colour))
                tilted.draw(Text(friend.id.prefix(1)).font(.system(size: r, weight: .bold)).foregroundStyle(friend.hue[1] > 0.6 ? Color.black : .white), at: at)
            }
            let r = 33.0, me = CGRect(x: foot.x + half - 8 - 2 * r, y: foot.y - thick - 2 * r, width: 2 * r, height: 2 * r)
            tilted.fill(Path(roundedRect: me, cornerRadius: 12), with: .color(.primary)); tilted.draw(Text("You").font(.system(size: 18, weight: .bold)).foregroundStyle(Color(.systemBackground)), at: CGPoint(x: me.midX, y: me.midY))
        }
        .accessibilityHidden(true)
    }

    /// Small sums already show; large ones do not tip it over.
    static func lean(_ cents: Int) -> Double { let x = Double(cents) / 6000; return x / (0.35 + abs(x)) }
}
