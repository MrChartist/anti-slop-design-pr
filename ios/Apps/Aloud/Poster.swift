import SwiftUI

/// What you hear, as two flat colours that move. Between stations it falls apart into grain.
struct Poster: View, Animatable {
    nonisolated var needle: Double
    let noise: Double
    let playing: Bool
    /// How much of the height the picture may fill. Large words get their room by it, not by lying on the picture.
    nonisolated var room = 1.0
    nonisolated var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(needle, room) } set { needle = newValue.first; room = newValue.second } }
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let a = Station.all[min(Station.all.count - 1, max(0, Int(needle.rounded(.down))))], b = Station.all[min(Station.all.count - 1, max(0, Int(needle.rounded(.down)) + 1))], share = min(1, max(0, needle - needle.rounded(.down)))
        TimelineView(.animation(minimumInterval: 1 / 30, paused: calm || !playing)) { moment in
            let s = calm ? 40 : moment.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 10000)
            Canvas { space, size in
                space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(a.ground.mixed(b.ground, share).colour))
                for (station, much) in [(a, 1 - share), (b, share)] where much > 0.02 { var own = space; own.opacity = much * (1 - noise * 0.75); Poster.figure(&own, CGSize(width: size.width, height: size.height * room), station, s) }
                if noise > 0.02 { Poster.grain(&space, size, noise, s, a.figure.mixed(b.figure, share).colour) }
            }
        }
        .accessibilityHidden(true)
    }

    private nonisolated static func grain(_ space: inout GraphicsContext, _ size: CGSize, _ much: Double, _ s: Double, _ colour: Color) {
        var dots = Path(); let beat = (s * 14).rounded(.down)
        for i in 0..<900 { let n = Double(i) + beat * 0.731, x = abs(sin(n * 12.9898) * 43758.5453).truncatingRemainder(dividingBy: 1), y = abs(sin(n * 78.233) * 24634.6345).truncatingRemainder(dividingBy: 1); dots.addRect(CGRect(x: x * size.width, y: y * size.height, width: 3 + 26 * abs(sin(n)), height: 2.5)) }
        space.fill(dots, with: .color(colour.opacity(0.75 * much)))
    }

    private nonisolated static func figure(_ space: inout GraphicsContext, _ size: CGSize, _ station: Station, _ s: Double) {
        let w = size.width, h = size.height, colour = GraphicsContext.Shading.color(station.figure.colour)
        switch station.kind {
        case .rain: // long strokes that break on the roof line
            let roof = h * 0.56
            for i in 0..<46 {
                let n = Double(i), x = (n + 0.5) / 46 * w, speed = 0.55 + 0.5 * abs(sin(n * 4.1)), y = (s * speed + abs(sin(n * 9.7))).truncatingRemainder(dividingBy: 1), long = 60 + 120 * abs(cos(n * 2.3)), top = y * (roof + long) - long
                space.fill(Path(roundedRect: CGRect(x: x - 1.6, y: max(-10, top), width: 3.2, height: max(0, min(roof, top + long) - max(-10, top))), cornerRadius: 1.6), with: colour)
                if y > 0.86 { let k = (y - 0.86) / 0.14; var hop = Path(); hop.addArc(center: CGPoint(x: x, y: roof), radius: 3 + 11 * k, startAngle: .degrees(180), endAngle: .degrees(360), clockwise: false); space.stroke(hop, with: .color(station.figure.colour.opacity(1 - k)), lineWidth: 2) }
            }
            for i in 0..<18 { space.fill(Path(ellipseIn: CGRect(x: Double(i) * w / 17 - w / 34, y: roof + 2, width: w / 17 + 0.5, height: 12)), with: colour) }
        case .chord: // five rings, each its own speed
            for i in (0..<5).reversed() {
                let n = Double(i), r = w * (0.17 + 0.155 * n) * (1 + 0.05 * sin(s * (0.5 + 0.13 * n) + n)), at = CGPoint(x: w * 0.52 + sin(s * (0.21 + 0.05 * n) + n) * 16, y: h * 0.36 + cos(s * (0.17 + 0.04 * n) + n * 2) * 14)
                space.stroke(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: 2 * r, height: 2 * r)), with: colour, lineWidth: 15 - 2.2 * n)
            }
        case .sea: // flat bands of water, sliding against each other
            for i in 0..<9 {
                let n = Double(i), y = h * (0.12 + 0.062 * n), tall = 5 + 3.4 * n, wash = 1 - abs(sin(s * 0.37 + n * 0.28))
                var band = Path(); band.move(to: CGPoint(x: -20, y: y))
                for x in stride(from: -20.0, through: w + 20, by: 8) { band.addLine(to: CGPoint(x: x, y: y + sin(x / (34 + 9 * n) + s * (0.5 + 0.07 * n) * (i % 2 == 0 ? 1 : -1) + n) * (3 + 1.5 * n))) }
                for x in stride(from: w + 20, through: -20, by: -8) { band.addLine(to: CGPoint(x: x, y: y + tall * (0.45 + 0.55 * wash) + sin(x / (41 + 7 * n) + s * 0.4 + n * 2) * (2 + 1.2 * n))) }
                band.closeSubpath(); space.fill(band, with: colour)
            }
        case .train: // lit windows going by, and the joint in the rail
            let pass = (s * 150).truncatingRemainder(dividingBy: 190), beat = (s / 1.28).truncatingRemainder(dividingBy: 1), knock = (exp(-beat * 22) + (beat > 0.11 ? exp(-(beat - 0.11) * 22) : 0)) * 5
            for i in -1..<4 { let x = Double(i) * 190 + pass; space.fill(Path(roundedRect: CGRect(x: x, y: h * 0.21 + knock, width: 142, height: h * 0.21), cornerRadius: 24, style: .continuous), with: colour) }
            space.fill(Path(CGRect(x: 0, y: h * 0.49, width: w, height: 5)), with: colour)
            let ties = (s * 420).truncatingRemainder(dividingBy: 46); for i in -1..<14 { space.fill(Path(CGRect(x: Double(i) * 46 + ties, y: h * 0.49 + 12, width: 17, height: 9)), with: .color(station.figure.colour.opacity(0.55))) }
        case .crickets: // blades of grass, and three places that flicker
            for i in 0..<34 { let n = Double(i), x = n / 33 * w, tall = h * (0.16 + 0.2 * abs(sin(n * 5.7))), lean = 22 * sin(s * 0.6 + n * 0.4) + 14 * sin(n); var blade = Path(); blade.move(to: CGPoint(x: x - 6, y: h * 0.58)); blade.addQuadCurve(to: CGPoint(x: x + lean, y: h * 0.58 - tall), control: CGPoint(x: x - 4, y: h * 0.58 - tall * 0.6)); blade.addQuadCurve(to: CGPoint(x: x + 6, y: h * 0.58), control: CGPoint(x: x + 5, y: h * 0.58 - tall * 0.5)); space.fill(blade, with: colour) }
            space.fill(Path(CGRect(x: 0, y: h * 0.577, width: w, height: 7)), with: colour)
            for i in 0..<3 { let n = Double(i), beat = (s * (2.1 + 0.17 * n) + 0.3 * n).truncatingRemainder(dividingBy: 1), at = CGPoint(x: w * [0.24, 0.62, 0.83][i], y: h * [0.21, 0.14, 0.27][i]); for ring in 0..<3 where beat < 0.36 { let r = 9.0 + 12 * Double(ring) + 14 * beat; space.stroke(Path(ellipseIn: CGRect(x: at.x - r, y: at.y - r, width: 2 * r, height: 2 * r)), with: colour, lineWidth: 3) }; space.fill(Path(ellipseIn: CGRect(x: at.x - 5, y: at.y - 5, width: 10, height: 10)), with: colour) }
        case .wind: // a flag on a taut line
            let pole = w * 0.16, top = h * 0.16, long = w * 0.70, tall = h * 0.24, gust = 0.6 + 0.4 * sin(s * 0.23) * sin(s * 0.071 + 1)
            space.fill(Path(CGRect(x: pole - 5, y: top - 34, width: 6, height: h * 0.45)), with: .color(station.ink.colour))
            func wave(_ x: Double) -> Double { sin(x / long * 7 - s * 5.2 * gust) * 17 * (x / long) + (1 - gust) * x * 0.35 }
            var flag = Path(); flag.move(to: CGPoint(x: pole, y: top)); for x in stride(from: 0.0, through: long, by: 6) { flag.addLine(to: CGPoint(x: pole + x, y: top + wave(x))) }; for x in stride(from: long, through: 0, by: -6) { flag.addLine(to: CGPoint(x: pole + x, y: top + tall + wave(x) * 0.92)) }; flag.closeSubpath(); space.fill(flag, with: colour)
        }
    }
}
