import SwiftUI

/// Three covers, drawn: a pond, a tail, a hole.
struct Cover: View {
    let book: Book
    var body: some View {
        let g = Color(red: book.ground[0], green: book.ground[1], blue: book.ground[2]), k = Color(red: book.ink[0], green: book.ink[1], blue: book.ink[2])
        GeometryReader { room in
            let w = room.size.width
            ZStack(alignment: .topLeading) {
                g
                Canvas { space, size in Cover.figure(&space, size, book.id, k, g) }
                VStack(alignment: .leading, spacing: w * 0.02) { Text(book.title).font(.system(size: w * (book.title.count > 12 ? 0.102 : 0.155), weight: .semibold, design: .serif)).tracking(-0.4).lineHeight(.multiple(factor: 0.95)); Text(book.by).font(.system(size: w * 0.058, design: .serif)) }.foregroundStyle(k).padding(w * 0.085)
                LinearGradient(stops: [.init(color: .black.opacity(0.22), location: 0), .init(color: .white.opacity(0.14), location: 0.022), .init(color: .clear, location: 0.05)], startPoint: .leading, endPoint: .trailing)
            }
        }
        .aspectRatio(0.66, contentMode: .fit).clipShape(.rect(topLeadingRadius: 2, bottomLeadingRadius: 2, bottomTrailingRadius: 7, topTrailingRadius: 7))
        .accessibilityElement(children: .ignore).accessibilityLabel("\(book.title), \(book.by)")
    }

    private nonisolated static func figure(_ space: inout GraphicsContext, _ size: CGSize, _ id: String, _ k: Color, _ g: Color) {
        let w = size.width, h = size.height
        switch id {
        case "walden": for i in 0..<9 { let r = w * (0.05 + 0.105 * Double(i)); space.stroke(Path(ellipseIn: CGRect(x: w * 0.60 - r, y: h * 0.73 - r * 0.44, width: 2 * r, height: r * 0.88)), with: .color(k.opacity(1 - Double(i) * 0.085)), lineWidth: w * 0.014) }
        case "whale":
            let c = CGPoint(x: w * 0.52, y: h * 0.90); var tail = Path(); tail.move(to: CGPoint(x: c.x - w * 0.075, y: c.y)); tail.addCurve(to: CGPoint(x: c.x - w * 0.40, y: h * 0.47), control1: CGPoint(x: c.x - w * 0.05, y: h * 0.66), control2: CGPoint(x: c.x - w * 0.34, y: h * 0.68)); tail.addCurve(to: CGPoint(x: c.x, y: h * 0.56), control1: CGPoint(x: c.x - w * 0.22, y: h * 0.485), control2: CGPoint(x: c.x - w * 0.06, y: h * 0.50))
            tail.addCurve(to: CGPoint(x: c.x + w * 0.40, y: h * 0.47), control1: CGPoint(x: c.x + w * 0.06, y: h * 0.50), control2: CGPoint(x: c.x + w * 0.22, y: h * 0.485)); tail.addCurve(to: CGPoint(x: c.x + w * 0.075, y: c.y), control1: CGPoint(x: c.x + w * 0.34, y: h * 0.68), control2: CGPoint(x: c.x + w * 0.05, y: h * 0.66)); tail.closeSubpath(); space.fill(tail, with: .color(k))
            for i in 0..<4 { let y = h * (0.865 + 0.034 * Double(i)); var wave = Path(); wave.move(to: CGPoint(x: 0, y: y)); for x in stride(from: 0.0, through: w, by: 3) { wave.addLine(to: CGPoint(x: x, y: y + sin(x / w * 19 + Double(i) * 1.8) * h * 0.007)) }; if i == 0 { var sea = wave; sea.addLine(to: CGPoint(x: w, y: h)); sea.addLine(to: CGPoint(x: 0, y: h)); sea.closeSubpath(); space.fill(sea, with: .color(g)) }; space.stroke(wave, with: .color(k), lineWidth: w * 0.013) }
        default: for i in 0..<8 { let n = Double(i), r = w * 0.44 * pow(0.76, n), c = CGPoint(x: w * (0.50 + 0.030 * n * sin(n * 0.9)), y: h * (0.66 + 0.012 * n)); space.fill(Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r)), with: .color(i % 2 == 0 ? k : g)) }
        }
    }
}
