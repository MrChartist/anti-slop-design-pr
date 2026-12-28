import SwiftUI

// MARK: The part. Copy from here.

/// Shows a page once for a version and never again, also when it was only swiped away.
///
///     .newOnce("2.0") { WhatIsNew() }
struct NewOnce<Page: View>: ViewModifier {
    let version: String
    @ViewBuilder let page: Page
    @AppStorage("seen.new") private var seen = ""
    @State private var open = false
    func body(content: Content) -> some View { content.onAppear { if seen.isEmpty { seen = version } else if seen != version { open = true } }.sheet(isPresented: $open, onDismiss: { seen = version }) { page } }
}
extension View { func newOnce(_ version: String, @ViewBuilder page: () -> some View) -> some View { modifier(NewOnce(version: version, page: page)) } }

// MARK: In use

/// One change, shown working: the night map, with a slider between how it was and how it is.
struct K8Demo: View {
    @State private var share = Ask.state == "before" ? 0.12 : 0.58
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            GeometryReader { room in
                ZStack(alignment: .leading) {
                    K8Map(night: false); K8Map(night: true).mask(alignment: .leading) { Rectangle().frame(width: room.size.width * share) }
                    Rectangle().fill(.white).frame(width: 3).offset(x: room.size.width * share - 1.5)
                    Image(systemName: "arrow.left.and.right").font(.headline).frame(width: 50, height: 50).glassEffect(.regular.interactive(), in: .circle).offset(x: room.size.width * share - 25)
                }
                .contentShape(.rect).gesture(DragGesture(minimumDistance: 0).onChanged { share = min(0.96, max(0.04, $0.location.x / room.size.width)) })
            }
            .clipShape(.rect(cornerRadius: 30, style: .continuous)).accessibilityElement().accessibilityLabel("The map by night and by day").accessibilityAdjustableAction { share = min(0.96, max(0.04, share + ($0 == .increment ? 0.2 : -0.2))) }
            Text("The map gets dark when it does").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text("Paths with a lamp stay bright, the others fade. So the way home is the one you see.").font(.title3).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            Button { dismiss() } label: { Text("Good").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge)
        }
        .padding(20)
    }
}

private struct K8Map: View {
    let night: Bool
    var body: some View {
        let dark = night
        Canvas { space, size in
            func c(_ r: Double, _ g: Double, _ b: Double) -> Color { Color(red: r, green: g, blue: b) }
            let w = size.width, h = size.height; space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(dark ? c(0.06, 0.08, 0.14) : c(0.90, 0.91, 0.85)))
            var river = Path(); river.move(to: CGPoint(x: -20, y: h * 0.22)); river.addCurve(to: CGPoint(x: w + 20, y: h * 0.62), control1: CGPoint(x: w * 0.42, y: h * 0.10), control2: CGPoint(x: w * 0.40, y: h * 0.74)); space.stroke(river, with: .color(dark ? c(0.08, 0.17, 0.28) : c(0.60, 0.78, 0.86)), lineWidth: 46)
            for i in 0..<7 { let y = h * (0.06 + 0.15 * Double(i)); var road = Path(); road.move(to: CGPoint(x: -10, y: y)); road.addLine(to: CGPoint(x: w + 10, y: y + h * 0.12 * (i % 2 == 0 ? 1 : -0.6))); let lit = i == 2 || i == 5; space.stroke(road, with: .color(dark ? (lit ? c(1, 0.82, 0.46) : c(0.17, 0.20, 0.29)) : .white), lineWidth: lit ? 9 : 5) }
            for i in 0..<5 { let x = w * (0.10 + 0.21 * Double(i)); var road = Path(); road.move(to: CGPoint(x: x, y: -10)); road.addLine(to: CGPoint(x: x + w * 0.10 * (i % 2 == 0 ? 1 : -1), y: h + 10)); let lit = i == 3; space.stroke(road, with: .color(dark ? (lit ? c(1, 0.82, 0.46) : c(0.17, 0.20, 0.29)) : .white), lineWidth: lit ? 9 : 5) }
            let home = CGPoint(x: w * 0.70, y: h * 0.80); space.fill(Path(ellipseIn: CGRect(x: home.x - 11, y: home.y - 11, width: 22, height: 22)), with: .color(dark ? .white : c(0.80, 0.22, 0.12)))
        }
    }
}
