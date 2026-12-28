import SwiftUI

/// The flat from above, lit by its own lamps. Light stops at walls and falls through open doors.
struct Plan: View, Animatable {
    nonisolated var levels: Levels
    let lamps: [Lamp]
    var picked: String?
    @Environment(\.colorScheme) private var scheme
    nonisolated var animatableData: Levels { get { levels } set { levels = newValue } }

    init(lamps: [Lamp], picked: String? = nil) { self.lamps = lamps; self.picked = picked; levels = Levels(lamps.map(\.strength)) }

    var body: some View {
        let dark = scheme == .dark, seen = lamps.map { House.reach(from: $0.at) }
        Canvas { space, size in
            let k = size.width / House.size.width
            func at(_ p: CGPoint) -> CGPoint { CGPoint(x: p.x * k, y: p.y * k) }
            func box(_ x: Double, _ y: Double, _ w: Double, _ h: Double) -> CGRect { CGRect(x: x * k, y: y * k, width: w * k, height: h * k) }
            let all = CGRect(origin: .zero, size: size)
            for room in House.rooms { Plan.floor(&space, room, k) }
            space.fill(Path(box(5.4, 6.8, 1.6, 2.8)), with: .color(Color(red: 0.80, green: 0.66, blue: 0.50)))
            Plan.furniture(&space, k)
            // light: start from the dark the room has by itself, add every lamp, lay it over the floor
            var light = space; light.blendMode = .multiply
            light.drawLayer { sum in
                sum.fill(Path(all), with: .color(dark ? Color(red: 0.16, green: 0.18, blue: 0.24) : Color(red: 0.60, green: 0.63, blue: 0.69)))
                sum.blendMode = .plusLighter
                for (i, lamp) in lamps.enumerated() where i < levels.v.count && levels.v[i] > 0.004 {
                    var shape = Path(); shape.addLines(seen[i].map(at)); shape.closeSubpath()
                    let s = levels.v[i], c = lamp.tone, soft = Color(red: c[0], green: c[1], blue: c[2])
                    sum.fill(shape, with: .radialGradient(Gradient(stops: [.init(color: soft.opacity(0.95 * s), location: 0), .init(color: soft.opacity(0.62 * s), location: 0.22), .init(color: soft.opacity(0.22 * s), location: 0.58), .init(color: .clear, location: 1)]), center: at(lamp.at), startRadius: 0, endRadius: lamp.reach * k * (0.72 + 0.28 * s)))
                }
            }
            var walls = Path(); for w in House.walls { walls.move(to: at(w.a)); walls.addLine(to: at(w.b)) }
            space.stroke(walls, with: .color(dark ? Color(red: 0.86, green: 0.85, blue: 0.82) : Color(red: 0.13, green: 0.14, blue: 0.17)), style: StrokeStyle(lineWidth: max(2, 0.17 * k), lineCap: .square))
            for (i, lamp) in lamps.enumerated() {
                let r = 0.15 * k, p = at(lamp.at), dot = Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r)), s = i < levels.v.count ? levels.v[i] : 0
                space.fill(dot, with: .color(lamp.lost ? .red : Color(red: 1, green: 0.96, blue: 0.86).opacity(0.25 + 0.75 * min(1, s * 2))))
                if lamp.lost { space.stroke(Path(ellipseIn: CGRect(x: p.x - 2 * r, y: p.y - 2 * r, width: 4 * r, height: 4 * r)), with: .color(.red), style: StrokeStyle(lineWidth: 2, dash: [4, 4])) }
            }
            if let room = House.rooms.first(where: { $0.id == picked }) { space.stroke(Path(box(room.box.minX, room.box.minY, room.box.width, room.box.height).insetBy(dx: 0.2 * k, dy: 0.2 * k)), with: .color(.white), lineWidth: 2.5) }
        }
        .aspectRatio(House.size.width / House.size.height, contentMode: .fit)
        .clipShape(.rect(cornerRadius: 6))
    }

    private nonisolated static func floor(_ space: inout GraphicsContext, _ room: Room, _ k: Double) {
        let b = CGRect(x: room.box.minX * k, y: room.box.minY * k, width: room.box.width * k, height: room.box.height * k)
        switch room.floor {
        case .planks:
            space.fill(Path(b), with: .color(Color(red: 0.80, green: 0.66, blue: 0.50)))
            var y = b.minY, i = 0
            while y < b.maxY { let tall = 0.26 * k; space.fill(Path(CGRect(x: b.minX, y: y, width: b.width, height: min(tall, b.maxY - y))), with: .color(.brown.opacity(0.05 + 0.13 * abs(sin(Double(i) * 2.3 + b.minX))))); var joint = Path(); let x = b.minX + b.width * abs(sin(Double(i) * 4.7)); joint.move(to: CGPoint(x: x, y: y)); joint.addLine(to: CGPoint(x: x, y: min(b.maxY, y + tall))); joint.move(to: CGPoint(x: b.minX, y: y)); joint.addLine(to: CGPoint(x: b.maxX, y: y)); space.stroke(joint, with: .color(.black.opacity(0.14)), lineWidth: 0.6); y += tall; i += 1 }
        case .tiles:
            space.fill(Path(b), with: .color(Color(red: 0.87, green: 0.88, blue: 0.85)))
            var lines = Path(); for n in 1..<30 { let d = Double(n) * 0.42 * k; if d < b.width { lines.move(to: CGPoint(x: b.minX + d, y: b.minY)); lines.addLine(to: CGPoint(x: b.minX + d, y: b.maxY)) }; if d < b.height { lines.move(to: CGPoint(x: b.minX, y: b.minY + d)); lines.addLine(to: CGPoint(x: b.maxX, y: b.minY + d)) } }
            space.stroke(lines, with: .color(.black.opacity(0.13)), lineWidth: 0.8)
        case .carpet: space.fill(Path(b), with: .color(Color(red: 0.62, green: 0.70, blue: 0.68)))
        }
    }

    private nonisolated static func furniture(_ space: inout GraphicsContext, _ k: Double) {
        func put(_ x: Double, _ y: Double, _ w: Double, _ h: Double, _ r: Double, _ c: [Double]) {
            let b = CGRect(x: x * k, y: y * k, width: w * k, height: h * k)
            space.fill(Path(roundedRect: b.offsetBy(dx: 0.05 * k, dy: 0.07 * k), cornerRadius: r * k), with: .color(.black.opacity(0.22)))
            space.fill(Path(roundedRect: b, cornerRadius: r * k, style: .continuous), with: .color(Color(red: c[0], green: c[1], blue: c[2])))
        }
        let cloth = [0.72, 0.36, 0.27], pillow = [0.83, 0.49, 0.38], wood = [0.55, 0.37, 0.24], white = [0.96, 0.95, 0.92], green = [0.28, 0.44, 0.32]
        put(1.5, 1.2, 3.4, 2.7, 0.05, [0.88, 0.83, 0.72]); put(1.7, 0.3, 3.0, 1.0, 0.2, cloth); put(1.95, 0.42, 1.2, 0.72, 0.15, pillow); put(3.25, 0.42, 1.2, 0.72, 0.15, pillow)
        put(2.5, 2.1, 1.4, 0.8, 0.12, wood); put(4.6, 3.5, 0.95, 0.95, 0.28, green); put(0.3, 3.9, 1.5, 0.5, 0.04, wood)
        put(6.2, 0.2, 3.6, 0.65, 0.03, white); put(9.15, 0.2, 0.65, 2.3, 0.03, white); put(6.9, 0.3, 0.7, 0.42, 0.08, [0.62, 0.65, 0.66])
        for (x, y) in [(7.05, 2.55), (7.05, 3.4), (8.5, 2.55), (8.5, 3.4)] { put(x, y, 0.42, 0.42, 0.12, [0.35, 0.27, 0.20]) }; put(7.4, 2.4, 1.2, 1.6, 0.6, wood)
        put(0.9, 7.6, 2.6, 2.2, 0.1, white); put(1.0, 7.7, 0.62, 0.9, 0.14, [1, 1, 1]); put(1.0, 8.75, 0.62, 0.9, 0.14, [1, 1, 1]); put(1.9, 7.6, 1.6, 2.2, 0.1, [0.26, 0.38, 0.52]); put(0.25, 8.45, 0.5, 0.5, 0.05, wood); put(0.3, 12.1, 4.6, 0.65, 0.04, wood)
        put(8.0, 8.55, 1.8, 0.85, 0.28, white); put(8.15, 8.68, 1.5, 0.6, 0.24, [0.80, 0.88, 0.90]); put(8.1, 6.95, 1.0, 0.5, 0.1, white)
        put(8.3, 11.9, 1.5, 0.85, 0.05, wood); put(8.6, 11.35, 0.6, 0.55, 0.2, green); put(5.65, 11.6, 0.95, 1.2, 0.04, [0.70, 0.55, 0.38])
        put(8.5, 5.4, 1.2, 0.35, 0.05, wood); put(0.3, 5.75, 1.0, 0.5, 0.03, [0.45, 0.30, 0.26])
    }
}

/// Every lamp's strength, so that all of them can glide at once.
nonisolated struct Levels: VectorArithmetic {
    var v: [Double]
    init(_ v: [Double]) { self.v = v }
    static var zero: Levels { Levels([]) }
    static func + (a: Levels, b: Levels) -> Levels { a.with(b, +) }
    static func - (a: Levels, b: Levels) -> Levels { a.with(b, -) }
    mutating func scale(by k: Double) { v = v.map { $0 * k } }
    var magnitudeSquared: Double { v.reduce(0) { $0 + $1 * $1 } }
    private func with(_ b: Levels, _ f: (Double, Double) -> Double) -> Levels { Levels((0..<max(v.count, b.v.count)).map { f($0 < v.count ? v[$0] : 0, $0 < b.v.count ? b.v[$0] : 0) }) }
}
