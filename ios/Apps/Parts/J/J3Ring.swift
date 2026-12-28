import SwiftUI

// MARK: The part. Copy from here.

/// A ring for one aim. Past the aim it goes on over itself, and its head throws a shade so that one sees it is a second round.
///
///     AimRing(share: 0.7, wide: 26)
struct AimRing: View, Animatable {
    nonisolated var share: Double
    var wide = 26.0
    var tint = Color.accentColor
    nonisolated var animatableData: Double { get { share } set { share = newValue } }

    var body: some View {
        Canvas { space, size in
            let r = min(size.width, size.height) / 2 - wide / 2, c = CGPoint(x: size.width / 2, y: size.height / 2), whole = Path(ellipseIn: CGRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r))
            space.stroke(whole, with: .color(tint.opacity(0.18)), lineWidth: wide); guard share > 0 else { return }
            let from = Angle.degrees(-90), to = Angle.degrees(-90 + 360 * share), head = CGPoint(x: c.x + r * cos(to.radians), y: c.y + r * sin(to.radians))
            if share >= 1 { space.stroke(whole, with: .color(tint), lineWidth: wide) } else { var arc = Path(); arc.addArc(center: c, radius: r, startAngle: from, endAngle: to, clockwise: false); space.stroke(arc, with: .color(tint), style: StrokeStyle(lineWidth: wide, lineCap: .round)) }
            if share > 0.97 {
                // the shade lies only in front of the head, on the ring itself
                var on = space; on.clip(to: whole.strokedPath(StrokeStyle(lineWidth: wide))); let ahead = CGPoint(x: head.x - sin(to.radians) * wide * 0.22, y: head.y + cos(to.radians) * wide * 0.22); on.addFilter(.blur(radius: wide * 0.16)); on.fill(Path(ellipseIn: CGRect(x: ahead.x - wide / 2, y: ahead.y - wide / 2, width: wide, height: wide)), with: .color(.black.opacity(0.42)))
                space.fill(Path(ellipseIn: CGRect(x: head.x - wide / 2, y: head.y - wide / 2, width: wide, height: wide)), with: .color(tint)); if share > 1.02 { var tail = Path(); tail.addArc(center: c, radius: r, startAngle: .degrees(to.degrees - min(40, 360 * (share - 1))), endAngle: to, clockwise: false); space.stroke(tail, with: .color(tint), style: StrokeStyle(lineWidth: wide, lineCap: .butt)) }
            }
        }
        .aspectRatio(1, contentMode: .fit).accessibilityElement().accessibilityLabel("\(Int((share * 100).rounded())) percent of the aim")
    }
}

// MARK: In use

struct J3Demo: View {
    @State private var pages = Ask.state == "past" ? 38.0 : 21
    @State private var all = Ask.state == "three"
    @Environment(\.accessibilityReduceMotion) private var calm
    private let aim = 30.0
    private let three: [(String, Double, Color)] = [("You", 21, Color(red: 0.80, green: 0.28, blue: 0.16)), ("Noor", 34, Color(red: 0.10, green: 0.46, blue: 0.52)), ("Sam", 9, Color(red: 0.84, green: 0.58, blue: 0.10))]

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            ZStack {
                if all { ForEach(Array(three.enumerated()), id: \.offset) { i, p in AimRing(share: p.1 / aim, wide: 30, tint: p.2).padding(Double(i) * 34) } } else { AimRing(share: pages / aim, wide: 34, tint: three[0].2); VStack(spacing: -4) { Text(Int(pages).formatted()).font(.system(size: 84, weight: .bold)).fontWidth(.condensed).monospacedDigit().contentTransition(.numericText()).minimumScaleFactor(0.5); Text("pages").font(.title3) } }
            }
            .frame(maxWidth: 300).frame(maxWidth: .infinity)
            if all { Grid(alignment: .leading, horizontalSpacing: 14, verticalSpacing: 8) { ForEach(three, id: \.0) { p in GridRow { Circle().fill(p.2).frame(width: 14, height: 14); Text(p.0).font(.headline); Text(p.1 > aim ? "\(Int(p.1)) pages, past it" : "\(Int(p.1)) pages").foregroundStyle(.secondary) } } } } else { Text(pages < aim ? "\(Int(aim - pages)) more, and tonight is done." : pages == aim ? "Tonight is done." : "\(Int(pages - aim)) more than you wanted. A good chapter?").font(.title2.bold()).fixedSize(horizontal: false, vertical: true) }
            Spacer()
            if !all { Button("I read three more") { withAnimation(calm ? nil : .smooth(duration: 0.6)) { pages += 3 } }.buttonStyle(.glassProminent).controlSize(.extraLarge).tint(three[0].2) }
        }
        .padding(20).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).toolbar { Button(all ? "Only me" : "All three", systemImage: all ? "person" : "person.3") { withAnimation { all.toggle() } } }
        .navigationTitle("Reading together").toolbarTitleDisplayMode(.inline).sensoryFeedback(.success, trigger: pages >= aim) { $1 }.sensoryFeedback(.increase, trigger: pages)
    }
}
