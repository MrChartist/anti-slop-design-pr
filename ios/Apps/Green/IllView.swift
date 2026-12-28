import SwiftUI

nonisolated enum Sign: String, CaseIterable, Identifiable {
    case yellow = "Yellow leaves", brown = "Brown tips", soft = "Soft and hanging", spots = "Dark spots", pale = "Long and pale", white = "White fluff"
    var id: String { rawValue }
    var first: String { switch self { case .yellow: "Too much water, most likely"; case .brown: "The air is too dry"; case .soft: "Feel the soil first"; case .spots: "Cold or wet leaves"; case .pale: "It is looking for light"; case .white: "Those are mealybugs" } }
    var then: String { switch self {
        case .yellow: "Leave it dry until the soil is dry two fingers deep. If the pot stands in water, pour that away."
        case .brown: "Move it away from the radiator. Cut the brown off with scissors; it does not turn green again."
        case .soft: "Dry soil: water it, and it stands up by tonight. Wet soil: do not. Take it out and look for black roots."
        case .spots: "Move it from the cold glass. Water the soil, not the leaves, and take the spotted ones off."
        case .pale: "Put it closer to the window, a little every few days. All at once would burn it."
        case .white: "Put it away from the others. Wipe them off with cotton and rubbing alcohol, and look again in a week." } }
}

/// Say what you see by pressing the leaf that looks like it. One answer, and what to do tonight.
struct IllView: View {
    let plant: Plant
    @Environment(\.dismiss) private var dismiss
    @State private var sign: Sign? = Launch.screen == "answer" ? .brown : nil

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    if let sign {
                        SickLeaf(sign: sign).frame(height: 230).frame(maxWidth: .infinity)
                        Text(sign.first).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
                        Text(sign.then).font(.title3).fixedSize(horizontal: false, vertical: true)
                        Button("It looks different") { withAnimation(.smooth) { self.sign = nil } }.buttonStyle(.glass).controlSize(.large).padding(.top, 4)
                    } else {
                        Text("Which one looks like \(plant.name)?").font(.title.bold()).fixedSize(horizontal: false, vertical: true)
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 140), spacing: 18)], spacing: 24) { ForEach(Sign.allCases) { s in Button { withAnimation(.smooth) { sign = s } } label: { VStack(spacing: 8) { SickLeaf(sign: s).frame(height: 128); Text(s.rawValue).font(.headline) }.frame(maxWidth: .infinity).contentShape(.rect) }.buttonStyle(.plain) } }
                    }
                }
                .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading)
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
        .presentationDetents([.large])
    }
}

/// The same leaf six times, each with its own trouble.
struct SickLeaf: View {
    let sign: Sign
    var body: some View {
        Canvas { space, size in
            let h = size.height, w = min(size.width, h * (sign == .pale ? 0.42 : 0.72)), x = size.width / 2, green = sign == .pale ? Color(red: 0.72, green: 0.82, blue: 0.52) : Color(red: 0.24, green: 0.50, blue: 0.24)
            if sign == .soft { space.translateBy(x: x + h * 0.30, y: h); space.rotate(by: .degrees(-38)); space.translateBy(x: -x - h * 0.02, y: -h * 0.98) }
            var leaf = Path(); leaf.move(to: CGPoint(x: x, y: h * 0.03)); leaf.addCurve(to: CGPoint(x: x, y: h * 0.86), control1: CGPoint(x: x + w * 0.62, y: h * 0.24), control2: CGPoint(x: x + w * 0.56, y: h * 0.72)); leaf.addCurve(to: CGPoint(x: x, y: h * 0.03), control1: CGPoint(x: x - w * 0.56, y: h * 0.72), control2: CGPoint(x: x - w * 0.62, y: h * 0.24))
            var stalk = Path(); stalk.move(to: CGPoint(x: x, y: h * 0.10)); stalk.addLine(to: CGPoint(x: x, y: h)); space.fill(leaf, with: .color(green))
            var on = space; on.clip(to: leaf)
            switch sign {
            case .yellow: on.fill(Path(CGRect(origin: .zero, size: size)), with: .radialGradient(Gradient(colors: [Color(red: 0.40, green: 0.58, blue: 0.22), Color(red: 0.93, green: 0.80, blue: 0.26)]), center: CGPoint(x: x, y: h * 0.52), startRadius: h * 0.06, endRadius: h * 0.40))
            case .brown: on.fill(Path(CGRect(origin: .zero, size: size)), with: .linearGradient(Gradient(stops: [.init(color: Color(red: 0.42, green: 0.25, blue: 0.12), location: 0), .init(color: Color(red: 0.62, green: 0.42, blue: 0.20), location: 0.24), .init(color: Color(red: 0.75, green: 0.66, blue: 0.30), location: 0.29), .init(color: green, location: 0.38)]), startPoint: CGPoint(x: x, y: 0), endPoint: CGPoint(x: x, y: h)))
            case .spots: for i in 0..<13 { let n = Double(i), r = h * (0.018 + 0.03 * abs(sin(n * 3.7))), p = CGPoint(x: x + w * 0.36 * sin(n * 2.4), y: h * (0.18 + 0.05 * n)); on.fill(Path(ellipseIn: CGRect(x: p.x - r * 1.5, y: p.y - r * 1.5, width: 3 * r, height: 3 * r)), with: .color(Color(red: 0.72, green: 0.66, blue: 0.26))); on.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r)), with: .color(Color(red: 0.20, green: 0.12, blue: 0.07))) }
            default: break
            }
            var veins = Path(); for i in 1...5 { let y = h * (0.20 + 0.115 * Double(i)); for side in [-1.0, 1.0] { veins.move(to: CGPoint(x: x, y: y)); veins.addQuadCurve(to: CGPoint(x: x + side * w * 0.40, y: y - h * 0.12), control: CGPoint(x: x + side * w * 0.2, y: y - h * 0.02)) } }
            on.stroke(veins, with: .color(.white.opacity(0.28)), lineWidth: 1.4); space.stroke(stalk, with: .color(sign == .pale ? green : Color(red: 0.16, green: 0.36, blue: 0.16)), style: StrokeStyle(lineWidth: 3, lineCap: .round))
            if sign == .white { for i in 0..<16 { let n = Double(i), r = h * (0.02 + 0.016 * abs(cos(n * 2.9))), p = CGPoint(x: x + (i % 3 == 0 ? 0 : w * 0.10 * sin(n * 5.1)), y: h * (0.34 + 0.033 * n)); for k in 0..<4 { let a = Double(k) * 1.6 + n; space.fill(Path(ellipseIn: CGRect(x: p.x + cos(a) * r * 0.6 - r * 0.7, y: p.y + sin(a) * r * 0.6 - r * 0.7, width: r * 1.4, height: r * 1.4)), with: .color(Color(red: 0.97, green: 0.97, blue: 0.95))) } } }
        }
        .accessibilityHidden(true)
    }
}
