import SwiftUI

/// The water over one day. Daylight is the bright part; the drop stands at the chosen moment.
struct DayLine: View {
    let beach: Beach
    let day: Date
    var at: Date?
    var ink: Color = .white
    var dry: Double?

    var body: some View {
        Canvas { space, size in
            let steps = 96, top = Beach.highest * beach.range
            func point(_ share: Double) -> CGPoint { CGPoint(x: share * size.width, y: size.height - 4 - beach.level(day + share * 86400) / top * (size.height - 12)) }
            var curve = Path(); curve.move(to: point(0))
            for i in 1...steps { curve.addLine(to: point(Double(i) / Double(steps))) }
            var fill = curve; fill.addLine(to: CGPoint(x: size.width, y: size.height)); fill.addLine(to: CGPoint(x: 0, y: size.height)); fill.closeSubpath()
            space.fill(fill, with: .color(ink.opacity(0.16)))
            space.stroke(curve, with: .color(ink.opacity(0.4)), style: StrokeStyle(lineWidth: 2, lineCap: .round))
            // by daylight
            let light = (0...steps).map { beach.sun(day + Double($0) / Double(steps) * 86400) > 0 }
            if let a = light.firstIndex(of: true), let b = light.lastIndex(of: true), b > a {
                let lit = CGRect(x: Double(a) / Double(steps) * size.width, y: 0, width: Double(b - a) / Double(steps) * size.width, height: size.height)
                var day = space; day.clip(to: Path(lit)); day.fill(fill, with: .color(ink.opacity(0.18))); day.stroke(curve, with: .color(ink), style: StrokeStyle(lineWidth: 3, lineCap: .round))
            }
            if let dry { let y = size.height - 4 - dry / top * (size.height - 12); var rule = Path(); rule.move(to: CGPoint(x: 0, y: y)); rule.addLine(to: CGPoint(x: size.width, y: y)); space.stroke(rule, with: .color(ink.opacity(0.5)), style: StrokeStyle(lineWidth: 1, dash: [2, 4])) }
            if let at {
                let p = point(min(1, max(0, at.timeIntervalSince(day) / 86400))), r = 9.0
                space.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r)), with: .color(ink))
            }
        }
        .accessibilityHidden(true)
    }
}
