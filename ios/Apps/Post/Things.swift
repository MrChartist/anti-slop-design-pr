import SwiftUI

/// A sheet with its own lines. The writing sits on them, whatever size it is read at.
struct Sheet: View {
    let paper: Paper
    /// The distance of the lines. Without one it is that of the writing: a line of it and the 8 points between two.
    var line: Double?
    @ScaledMetric(relativeTo: .title3) private var letter = 25.0
    var body: some View {
        let line = line ?? letter + 8
        Canvas { space, size in
            space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(paper.ground))
            var rules = Path()
            switch paper {
            case .lined, .blue: var y = line + 22; while y < size.height { rules.move(to: CGPoint(x: 0, y: y)); rules.addLine(to: CGPoint(x: size.width, y: y)); y += line }
            case .squared: var d = line / 2; while d < max(size.width, size.height) { if d < size.width { rules.move(to: CGPoint(x: d, y: 0)); rules.addLine(to: CGPoint(x: d, y: size.height)) }; if d < size.height { rules.move(to: CGPoint(x: 0, y: d)); rules.addLine(to: CGPoint(x: size.width, y: d)) }; d += line / 2 }
            default: break
            }
            space.stroke(rules, with: .color(paper.pen.opacity(0.14)), lineWidth: 1)
        }
    }
}

/// A picture with a torn-off edge. The holes are cut, not drawn.
struct Stamp: View {
    let name: String
    var wide = 58.0
    var body: some View {
        Photo("\(name).webp").aspectRatio(3 / 4, contentMode: .fit).padding(wide * 0.075).background(.white).frame(width: wide).clipShape(Perforated(hole: wide * 0.035)).shadow(color: .black.opacity(0.22), radius: 1, y: 0.7)
    }
}

nonisolated struct Perforated: Shape {
    let hole: Double
    func path(in box: CGRect) -> Path {
        var holes = Path()
        for (long, down) in [(box.width, false), (box.height, true)] { let n = max(3, (long / (hole * 3)).rounded()), step = long / n; for i in 0...Int(n) { let d = Double(i) * step; for far in [false, true] { let c = down ? CGPoint(x: far ? box.maxX : box.minX, y: box.minY + d) : CGPoint(x: box.minX + d, y: far ? box.maxY : box.minY); holes.addEllipse(in: CGRect(x: c.x - hole, y: c.y - hole, width: 2 * hole, height: 2 * hole)) } } }
        return Path(box).subtracting(holes)
    }
}

/// The front of a letter, as the postman sees it.
struct Envelope: View {
    let letter: Letter
    var marked = true
    var body: some View {
        let c = letter.paper.colour, name = letter.to == Letter.me ? letter.from : letter.to
        ZStack(alignment: .topTrailing) {
            Rectangle().fill(Color(red: c[0] * 0.965, green: c[1] * 0.96, blue: c[2] * 0.95))
            if letter.paper == .blue { AirEdge().accessibilityHidden(true) }
            Stamp(name: letter.stamp, wide: 60).rotationEffect(.degrees(1.6)).padding(18)
            if marked { Postmark(date: letter.posted).stroke(letter.paper.pen.opacity(0.62), lineWidth: 1.6).frame(width: 128, height: 56).overlay(alignment: .leading) { VStack(spacing: -2) { Text(letter.posted, format: .dateTime.day()).font(.system(size: 13, weight: .bold)); Text(letter.posted, format: .dateTime.month(.abbreviated)).font(.system(size: 9, weight: .semibold)) }.foregroundStyle(letter.paper.pen.opacity(0.75)).frame(width: 56, height: 56) }.rotationEffect(.degrees(-7)).padding(.top, 24).padding(.trailing, 50) }
            VStack(alignment: .leading, spacing: 2) { Text(letter.to == Letter.me ? "From \(name)" : "To \(name)"); Text(Pal.all.first { $0.id == name }?.place ?? "").font(.system(.body, design: .serif).italic()) }
                .font(.system(.title2, design: .serif).italic()).foregroundStyle(letter.paper.pen).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading).padding(24)
        }
        .aspectRatio(1.62, contentMode: .fit).clipShape(.rect(cornerRadius: 4)).shadow(color: .black.opacity(0.10), radius: 1, y: 1).shadow(color: .black.opacity(0.22), radius: 14, y: 9)
        .accessibilityElement(children: .ignore).accessibilityLabel(letter.to == Letter.me ? "Letter from \(name)" : "Letter to \(name)")
    }
}

struct AirEdge: View {
    var body: some View {
        Canvas { space, size in
            let edge = Path(CGRect(origin: .zero, size: size)).subtracting(Path(CGRect(origin: .zero, size: size).insetBy(dx: 8, dy: 8))); space.clip(to: edge)
            var x = -size.height, i = 0
            while x < size.width { var bar = Path(); bar.addLines([CGPoint(x: x, y: size.height), CGPoint(x: x + 13, y: size.height), CGPoint(x: x + 13 + size.height, y: 0), CGPoint(x: x + size.height, y: 0)]); space.fill(bar, with: .color(i % 2 == 0 ? .seal : Color(red: 0.16, green: 0.29, blue: 0.56))); x += 26; i += 1 }
        }
    }
}

nonisolated struct Postmark: Shape {
    let date: Date
    func path(in box: CGRect) -> Path {
        let r = box.height / 2, c = CGPoint(x: box.minX + r, y: box.midY); var p = Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)); p.addEllipse(in: CGRect(x: c.x - r * 0.66, y: c.y - r * 0.66, width: r * 1.32, height: r * 1.32))
        for i in 0..<5 { let y = box.minY + box.height * (0.18 + 0.16 * Double(i)); p.move(to: CGPoint(x: c.x + r * 1.02, y: y)); for x in stride(from: c.x + r * 1.02, through: box.maxX, by: 3) { p.addLine(to: CGPoint(x: x, y: y + sin(x / 7) * 2.6)) } }
        return p
    }
}
