import SwiftUI

/// A running track laid round the edge of the screen. One lap is 400 metres. You are in the inner lane, the you of last week in the next.
struct Track: View, Animatable {
    nonisolated var you: Double
    nonisolated var rival: Double?
    var outer = 58.0
    /// Under the clock and the battery the lane that would run through them is left out.
    var underClock = false
    nonisolated var animatableData: Double { get { you } set { you = newValue } }
    static let lane = 15.0

    var body: some View {
        Canvas { space, size in
            let n = 4, w = Track.lane
            space.fill(Track.ring(size, 0, outer), with: .color(.clay)); let inside = Track.ring(size, Double(n) * w + 2, outer); space.fill(inside, with: .color(.grass))
            // mown stripes in the grass
            var field = space; field.clip(to: inside); for i in stride(from: 0, to: 24, by: 2) { field.fill(Path(CGRect(x: 0, y: size.height * Double(i) / 24, width: size.width, height: size.height / 24)), with: .color(.white.opacity(0.022))) }
            var lines = space; if underClock { lines.clip(to: Path(CGRect(x: 48, y: 19, width: size.width - 80, height: 26)), options: .inverse) }
            for i in 0...n { lines.stroke(Track.ring(size, Double(i) * w + 1, outer), with: .color(.white.opacity(i == 0 || i == n ? 0.95 : 0.62)), lineWidth: i == n ? 2.4 : 1.4) }
            // the start and finish line across all lanes
            let y = size.height * 0.5; space.stroke(Path { $0.move(to: CGPoint(x: size.width - Double(n) * w - 1, y: y)); $0.addLine(to: CGPoint(x: size.width - 1, y: y)) }, with: .color(.white), lineWidth: 4)
            if let rival { Track.mark(space, Track.ring(size, 2.5 * w + 1, outer), rival, .white.opacity(0.50), w * 0.62, 46) }
            Track.mark(space, Track.ring(size, 3.5 * w + 1, outer), you, .white, w * 0.86, 92)
        }
        .accessibilityHidden(true)
    }

    /// The trail and the head of a runner on one lane.
    private nonisolated static func mark(_ space: GraphicsContext, _ way: Path, _ metres: Double, _ colour: Color, _ wide: Double, _ trail: Double) {
        let head = (metres / 400).truncatingRemainder(dividingBy: 1), steps = 16, long = min(metres, trail) / 400
        for i in 0..<steps { let a = head - long * Double(steps - i) / Double(steps), b = head - long * Double(steps - i - 1) / Double(steps); for turn in [0.0, 1.0] where b + turn > 0 && a + turn < 1 { space.stroke(way.trimmedPath(from: max(0, a + turn), to: min(1, b + turn)), with: .color(colour.opacity(Double(i + 1) / Double(steps) * 0.75)), style: StrokeStyle(lineWidth: wide * (0.35 + 0.65 * Double(i) / Double(steps)), lineCap: .butt)) } }
        if let p = way.trimmedPath(from: 0, to: max(0.0005, head)).currentPoint { space.fill(Path(ellipseIn: CGRect(x: p.x - wide * 0.72, y: p.y - wide * 0.72, width: wide * 1.44, height: wide * 1.44)), with: .color(colour)) }
    }

    /// The edge of a lane, starting at the finish line on the right and going up, the way one runs.
    nonisolated static func ring(_ size: CGSize, _ inset: Double, _ outer: Double) -> Path {
        let l = inset, t = inset, r = size.width - inset, b = size.height - inset, c = max(6, outer - inset), m = size.height * 0.5
        var p = Path(); p.move(to: CGPoint(x: r, y: m)); p.addLine(to: CGPoint(x: r, y: t + c)); p.addArc(center: CGPoint(x: r - c, y: t + c), radius: c, startAngle: .zero, endAngle: .degrees(-90), clockwise: true)
        p.addLine(to: CGPoint(x: l + c, y: t)); p.addArc(center: CGPoint(x: l + c, y: t + c), radius: c, startAngle: .degrees(-90), endAngle: .degrees(-180), clockwise: true); p.addLine(to: CGPoint(x: l, y: b - c)); p.addArc(center: CGPoint(x: l + c, y: b - c), radius: c, startAngle: .degrees(180), endAngle: .degrees(90), clockwise: true)
        p.addLine(to: CGPoint(x: r - c, y: b)); p.addArc(center: CGPoint(x: r - c, y: b - c), radius: c, startAngle: .degrees(90), endAngle: .zero, clockwise: true); p.closeSubpath(); return p
    }
}
