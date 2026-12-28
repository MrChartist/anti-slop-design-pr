import SwiftUI

/// The street as you see it from the stop. The bus is as large as it is near.
struct Street: View {
    let line: Line
    /// Minutes until it stands in front of you.
    var minutes: Double
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: calm)) { moment in
            let s = calm ? 0 : moment.date.timeIntervalSinceReferenceDate
            Canvas { space, size in draw(&space, size, s) }
        }
        .background(Color.street)
        .accessibilityHidden(true)
    }

    private func near(_ distance: Double) -> Double { 1 / (1 + max(0, distance) * 0.55) }
    /// The bus itself is drawn a little larger than it would be, so that ten minutes and five can be told apart.
    private func size(_ minutes: Double) -> Double { 1 / (1 + max(0, minutes) * 0.24) }

    private func draw(_ space: inout GraphicsContext, _ size: CGSize, _ s: Double) {
        let w = size.width, h = size.height, far = CGPoint(x: w * 0.60, y: h * 0.47)
        // sky, a little lighter over the end of the street
        space.fill(Path(CGRect(origin: .zero, size: size)), with: .radialGradient(Gradient(colors: [Color(red: 0.16, green: 0.30, blue: 0.27), .street]), center: far, startRadius: 0, endRadius: w * 0.9))
        // houses on both sides, some windows still lit
        for side in [-1.0, 1.0] {
            for i in (0..<7).reversed() {
                let a = near(Double(i) * 1.5 - 1), b = near(Double(i) * 1.5 + 0.35), tall = 0.62 + 0.2 * abs(sin(Double(i) * 2.7 + side))
                func x(_ k: Double) -> Double { far.x + side * w * 1.05 * k }
                var wall = Path()
                wall.addLines([CGPoint(x: x(a), y: far.y + h * 0.10 * a), CGPoint(x: x(a), y: far.y - h * tall * a), CGPoint(x: x(b), y: far.y - h * tall * b), CGPoint(x: x(b), y: far.y + h * 0.10 * b)]); wall.closeSubpath()
                space.fill(wall, with: .color(Color(red: 0.035 + 0.05 * (1 - a), green: 0.10 + 0.08 * (1 - a), blue: 0.09 + 0.07 * (1 - a))))
                for row in 0..<4 { for col in 0..<2 where Int(abs(sin(Double(i * 31 + row * 7 + col * 13) + side) * 100)) % 5 == 0 {
                    let u = a + (b - a) * (0.25 + 0.45 * Double(col)), v = a + (b - a) * (0.42 + 0.45 * Double(col)), y = 0.1 + 0.13 * Double(row)
                    var pane = Path(); pane.addLines([CGPoint(x: x(u), y: far.y - h * y * u), CGPoint(x: x(u), y: far.y - h * (y + 0.075) * u), CGPoint(x: x(v), y: far.y - h * (y + 0.075) * v), CGPoint(x: x(v), y: far.y - h * y * v)]); pane.closeSubpath()
                    space.fill(pane, with: .color(Color(red: 1, green: 0.83, blue: 0.52).opacity(0.75)))
                } }
            }
        }
        // the wet road
        var road = Path(); road.addLines([CGPoint(x: far.x, y: far.y), CGPoint(x: far.x + w * 1.05, y: h), CGPoint(x: far.x - w * 1.35, y: h)]); road.closeSubpath()
        space.fill(road, with: .linearGradient(Gradient(colors: [Color(red: 0.12, green: 0.22, blue: 0.20), Color(red: 0.02, green: 0.06, blue: 0.055)]), startPoint: far, endPoint: CGPoint(x: far.x, y: h)))
        // street lamps
        for i in 0..<6 {
            let k = near(Double(i) * 2 + 0.8), at = CGPoint(x: far.x - w * 0.86 * k, y: far.y - h * 0.46 * k), r = 9 * k + 1
            var post = Path(); post.move(to: at); post.addLine(to: CGPoint(x: at.x, y: far.y + h * 0.18 * k)); space.stroke(post, with: .color(.black.opacity(0.55)), lineWidth: max(1, 5 * k))
            glow(&space, at, r * 9, Color(red: 1, green: 0.88, blue: 0.66), 0.34); space.fill(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r * 0.5, width: 2 * r, height: r)), with: .color(Color(red: 1, green: 0.95, blue: 0.84)))
        }
        bus(&space, size, far, s)
        // fine rain, only seen where there is light behind it
        for i in 0..<70 {
            let seed = Double(i) * 12.9898, x = (sin(seed) * 43758.5453).truncatingRemainder(dividingBy: 1), speed = 0.9 + 0.5 * abs(cos(seed)), y = (abs(sin(seed * 1.7)) + s * speed).truncatingRemainder(dividingBy: 1)
            var drop = Path(); let p = CGPoint(x: abs(x) * w, y: y * h); drop.move(to: p); drop.addLine(to: CGPoint(x: p.x - 1.5, y: p.y + 13)); space.stroke(drop, with: .color(.white.opacity(0.11)), lineWidth: 1)
        }
    }

    private func glow(_ space: inout GraphicsContext, _ at: CGPoint, _ r: Double, _ colour: Color, _ strength: Double) {
        var light = space; light.blendMode = .plusLighter
        light.fill(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: 2 * r, height: 2 * r)), with: .radialGradient(Gradient(stops: [.init(color: colour.opacity(strength), location: 0), .init(color: colour.opacity(strength * 0.28), location: 0.35), .init(color: .clear, location: 1)]), center: at, startRadius: 0, endRadius: r))
    }

    private func bus(_ space: inout GraphicsContext, _ size: CGSize, _ far: CGPoint, _ s: Double) {
        let w = size.width, k = self.size(minutes), wide = w * 0.80 * k, tall = wide * 1.12, shake = minutes > 0.1 ? sin(s * 9) * 0.6 * k : 0
        let foot = far.y + size.height * 0.46 * k, mid = far.x - w * 0.16 * k, box = CGRect(x: mid - wide / 2, y: foot - tall + shake, width: wide, height: tall)
        // light lying on the wet road
        for side in [-1.0, 1.0] {
            let x = mid + side * wide * 0.36, streak = CGRect(x: x - wide * 0.09, y: foot, width: wide * 0.18, height: size.height * 0.62 * k)
            var wet = space; wet.blendMode = .plusLighter; wet.addFilter(.blur(radius: 7 * k + 1))
            wet.fill(Path(ellipseIn: streak), with: .linearGradient(Gradient(colors: [Color(red: 1, green: 0.95, blue: 0.80).opacity(0.7), .clear]), startPoint: CGPoint(x: x, y: streak.minY), endPoint: CGPoint(x: x, y: streak.maxY)))
        }
        // body, window, number
        let body = Path(roundedRect: box, cornerRadius: wide * 0.09, style: .continuous)
        space.fill(body, with: .linearGradient(Gradient(colors: [line.colour, line.colour.mix(with: .black, by: 0.55)]), startPoint: CGPoint(x: mid, y: box.minY), endPoint: CGPoint(x: mid, y: box.maxY)))
        let glass = CGRect(x: box.minX + wide * 0.06, y: box.minY + tall * 0.24, width: wide * 0.88, height: tall * 0.38)
        space.fill(Path(roundedRect: glass, cornerRadius: wide * 0.05, style: .continuous), with: .linearGradient(Gradient(colors: [Color(red: 0.96, green: 0.90, blue: 0.70), Color(red: 0.42, green: 0.48, blue: 0.40)]), startPoint: CGPoint(x: mid, y: glass.minY), endPoint: CGPoint(x: mid, y: glass.maxY)))
        var middle = Path(); middle.move(to: CGPoint(x: mid, y: glass.minY)); middle.addLine(to: CGPoint(x: mid, y: glass.maxY)); space.stroke(middle, with: .color(.black.opacity(0.65)), lineWidth: max(0.5, wide * 0.012))
        let driver = CGRect(x: mid + wide * 0.17, y: glass.maxY - tall * 0.19, width: wide * 0.12, height: wide * 0.12)
        var inside = space; inside.clip(to: Path(glass)); inside.fill(Path(ellipseIn: driver), with: .color(.black.opacity(0.7))); inside.fill(Path(ellipseIn: driver.insetBy(dx: -wide * 0.06, dy: 0).offsetBy(dx: 0, dy: wide * 0.13)), with: .color(.black.opacity(0.7)))
        let board = CGRect(x: box.minX + wide * 0.06, y: box.minY + tall * 0.05, width: wide * 0.88, height: tall * 0.15)
        space.fill(Path(roundedRect: board, cornerRadius: wide * 0.025), with: .color(.black.opacity(0.88)))
        space.draw(Text("\(line.id)  \(line.to)").font(.system(size: max(1, wide * 0.105), weight: .bold).width(.condensed)).foregroundStyle(Color(red: 1, green: 0.86, blue: 0.45)), at: CGPoint(x: board.midX, y: board.midY))
        space.fill(Path(CGRect(x: box.minX + wide * 0.1, y: box.maxY - tall * 0.09, width: wide * 0.8, height: tall * 0.05)), with: .color(.black.opacity(0.5)))
        // headlights
        for side in [-1.0, 1.0] {
            let at = CGPoint(x: mid + side * wide * 0.36, y: box.maxY - tall * 0.2), r = wide * 0.062
            space.fill(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: 2 * r, height: 2 * r)), with: .color(Color(red: 1, green: 0.98, blue: 0.92)))
            glow(&space, at, max(16, wide * 0.55), Color(red: 1, green: 0.94, blue: 0.78), 0.75)
        }
    }
}
