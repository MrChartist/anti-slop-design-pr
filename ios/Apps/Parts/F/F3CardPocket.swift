import SwiftUI

// MARK: The part. Copy from here.

/// A few cards in a jeans pocket. They lean on each other with their names looking out; press one and it comes up straight and large while the others sink in.
///
///     CardPocket(cards, out: $out, name: \.title) { card in LibraryCard(card) }
///
/// Draw each card upright, 0.63 as wide as it is tall, with its name at the top: that is the part that looks out. Put the code at the bottom, where the pocket covers it until it is wanted.
/// Pull the large card down, or press it again, to put it back. VoiceOver hears one button per card and whether it is out. With reduced motion cards fade to their places.
struct CardPocket<Item: Identifiable, Card: View>: View {
    let cards: [Item]
    @Binding var out: Item.ID?
    let name: (Item) -> String
    let card: (Item) -> Card
    @State private var pull = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ cards: [Item], out: Binding<Item.ID?>, name: @escaping (Item) -> String, @ViewBuilder card: @escaping (Item) -> Card) { self.cards = cards; _out = out; self.name = name; self.card = card }

    var body: some View {
        GeometryReader { room in
            let w = Double(room.size.width), h = Double(room.size.height), pocket = min(210, h * 0.29), wide = min(w * 0.80, (h - pocket * 0.94) * 0.63)
            ZStack(alignment: .bottom) {
                ForEach(Array(cards.enumerated()), id: \.element.id) { i, item in
                    let mine = out == item.id
                    Button { choose(mine ? nil : item.id) } label: { card(item).frame(width: wide, height: wide / 0.63) }
                        .buttonStyle(QuietCard()).accessibilityLabel(name(item)).accessibilityValue(mine ? "Out" : "In the pocket")
                        .scaleEffect(mine ? 1 : 0.80, anchor: .bottom)
                        .rotationEffect(.degrees(out == nil ? angle(i) : 0), anchor: .bottom)
                        .offset(y: height(mine, i, h, pocket, wide))
                        .zIndex(mine ? 50 : Double(i))
                        .simultaneousGesture(DragGesture(minimumDistance: 14).onChanged { if mine { pull = max(-14, $0.translation.height) } }.onEnded { if mine, $0.predictedEndTranslation.height > 130 { choose(nil) } else { withAnimation(.spring(duration: 0.35, bounce: 0.3)) { pull = 0 } } })
                }
                JeansPocket().frame(height: pocket).allowsHitTesting(false).accessibilityHidden(true).zIndex(100)
            }
            .frame(width: w, height: h, alignment: .bottom)
        }
        .sensoryFeedback(trigger: out) { _, new in new == nil ? SensoryFeedback.impact(flexibility: .soft) : SensoryFeedback.impact(weight: .medium) }
    }

    private func choose(_ id: Item.ID?) { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.5, bounce: 0.2)) { out = id; pull = 0 } }
    private var middle: Double { Double(cards.count - 1) / 2 }
    private func angle(_ i: Int) -> Double { (Double(i) - middle) * min(3.6, 15 / max(1, Double(cards.count - 1))) }
    private func height(_ mine: Bool, _ i: Int, _ h: Double, _ pocket: Double, _ wide: Double) -> Double {
        if mine { return pull - pocket * 0.94 }
        let small = wide / 0.63 * 0.80
        if out != nil { return small - pocket * 0.85 }
        let step = min(74, (h - pocket - 90) / Double(max(1, cards.count)))
        return small - pocket - 74 - Double(cards.count - 1 - i) * step
    }
}

private struct QuietCard: ButtonStyle { func makeBody(configuration: Configuration) -> some View { configuration.label.brightness(configuration.isPressed ? -0.05 : 0) } }

/// The pocket itself: twill, a double seam and two rivets.
private struct JeansPocket: View {
    var body: some View {
        Canvas { space, size in
            let w = size.width, h = size.height, dip = 26.0
            func lip(_ down: Double) -> Path { Path { $0.move(to: CGPoint(x: -4, y: down)); $0.addQuadCurve(to: CGPoint(x: w + 4, y: down), control: CGPoint(x: w / 2, y: down + dip * 2)) } }
            var cloth = lip(1); cloth.addLine(to: CGPoint(x: w + 4, y: h + 80)); cloth.addLine(to: CGPoint(x: -4, y: h + 80)); cloth.closeSubpath()
            space.fill(cloth, with: .color(Color(red: 0.17, green: 0.25, blue: 0.41)))
            var weave = space; weave.clip(to: cloth)
            var twill = Path(); for x in stride(from: -h - 80, through: w, by: 4) { twill.move(to: CGPoint(x: x, y: h + 80)); twill.addLine(to: CGPoint(x: x + h + 80, y: 0)) }
            weave.stroke(twill, with: .color(.white.opacity(0.075)), lineWidth: 1.2)
            space.stroke(lip(2), with: .color(.white.opacity(0.22)), lineWidth: 1.5)
            let thread = StrokeStyle(lineWidth: 2.2, lineCap: .round, dash: [7, 5]); for down in [13.0, 21.0] { space.stroke(lip(down), with: .color(Color(red: 0.88, green: 0.56, blue: 0.24)), style: thread) }
            for x in [22.0, w - 22] { space.fill(Path(ellipseIn: CGRect(x: x - 8, y: 30, width: 16, height: 16)), with: .color(Color(red: 0.72, green: 0.44, blue: 0.28))); space.fill(Path(ellipseIn: CGRect(x: x - 3.5, y: 34.5, width: 7, height: 7)), with: .color(Color(red: 0.90, green: 0.68, blue: 0.50))) }
        }
        .ignoresSafeArea(edges: .bottom)
    }
}

// MARK: In use

private nonisolated struct F3Card: Identifiable {
    nonisolated enum Print { case books, waves, rows, rings, holds }
    let id: String, line: String, number: String, print: Print, ground: Color, ink: Color
}

/// The cards one carries for a small town.
struct F3Demo: View {
    @State private var out: String? = Ask.state == "out" ? "Swimming pool" : nil
    @Environment(\.colorScheme) private var scheme
    private let cards = [
        F3Card(id: "Library", line: "Four books, back by 11 January", number: "20461187", print: .books, ground: Color(red: 0.93, green: 0.40, blue: 0.30), ink: .black),
        F3Card(id: "Swimming pool", line: "Six visits left", number: "77310524", print: .waves, ground: Color(red: 0.36, green: 0.74, blue: 0.86), ink: .black),
        F3Card(id: "Allotment", line: "Plot 14, water from March", number: "00140326", print: .rows, ground: Color(red: 0.20, green: 0.42, blue: 0.24), ink: .white),
        F3Card(id: "Bicycle shed", line: "Good until the end of June", number: "58820913", print: .rings, ground: Color(red: 0.98, green: 0.79, blue: 0.22), ink: .black),
        F3Card(id: "Climbing hall", line: "Shoes are paid for", number: "41097362", print: .holds, ground: Color(red: 0.88, green: 0.86, blue: 0.93), ink: .black),
    ]
    var body: some View {
        CardPocket(cards, out: $out, name: \.id) { face($0) }
            .padding(.top, 8)
            .background { (scheme == .dark ? Color(red: 0.09, green: 0.10, blue: 0.12) : Color(red: 0.93, green: 0.92, blue: 0.90)).ignoresSafeArea() }
            .navigationTitle(out == nil ? "Which card?" : "Hold it to the reader").toolbarTitleDisplayMode(.inline)
            .toolbar { if out != nil { ToolbarItem(placement: .topBarTrailing) { Button("Put it back", systemImage: "arrow.down.to.line") { withAnimation(.spring(duration: 0.5, bounce: 0.2)) { out = nil } } } } }
    }

    private func face(_ c: F3Card) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(c.id).font(.title.weight(.bold)).tracking(-0.4).lineLimit(1).minimumScaleFactor(0.6)
            Text(c.line).font(.body)
            Spacer(minLength: 0)
            VStack(spacing: 6) { F3Bars(number: c.number).frame(height: 74); Text(c.number).font(.body.monospacedDigit()) }
                .foregroundStyle(.black).padding(14).frame(maxWidth: .infinity).background(.white, in: .rect(cornerRadius: 12))
        }
        .foregroundStyle(c.ink).padding(18).dynamicTypeSize(...DynamicTypeSize.accessibility1).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background { F3Pattern(print: c.print, ink: c.ink).background(c.ground) }
        .clipShape(.rect(cornerRadius: 22)).overlay { RoundedRectangle(cornerRadius: 22).strokeBorder(.black.opacity(0.14), lineWidth: 1) }
    }
}

/// Bars made from the digits. A sample, not a real code.
private struct F3Bars: View {
    let number: String
    var body: some View {
        Canvas { space, size in
            let wide = number.compactMap(\.wholeNumberValue).flatMap { (n: Int) -> [Int] in [1 + n % 3, 1 + n % 2, 1 + (n / 3) % 3, 2, 1 + (n / 2) % 3, 1] }, all = wide.reduce(0, +), one = size.width / Double(max(1, all))
            var x = 0.0
            for (i, n) in wide.enumerated() { if i % 2 == 0 { space.fill(Path(CGRect(x: x, y: 0, width: one * Double(n), height: size.height)), with: .color(.black)) }; x += one * Double(n) }
        }
        .accessibilityHidden(true)
    }
}

private struct F3Pattern: View {
    let print: F3Card.Print, ink: Color
    var body: some View {
        Canvas { space, size in
            let w = size.width, h = size.height, soft = GraphicsContext.Shading.color(ink.opacity(0.16))
            switch print {
            case .books: for i in 0..<9 { let tall = h * (0.20 + 0.10 * abs(sin(Double(i) * 2.2))); space.fill(Path(CGRect(x: w * Double(i) / 9 + 2, y: h * 0.62 - tall, width: w / 9 - 4, height: tall)), with: soft) }
            case .waves:
                for i in 0..<7 { let y = h * 0.26 + Double(i) * 24; space.stroke(Path { p in p.move(to: CGPoint(x: 0, y: y)); for x in stride(from: 0.0, through: w + 4, by: 4) { p.addLine(to: CGPoint(x: x, y: y + 6 * sin(x / 19 + Double(i) * 0.9))) } }, with: soft, lineWidth: 5) }
            case .rows: for i in 0..<5 { for k in 0..<8 { let x = w * (Double(k) + 0.5) / 8, y = h * 0.28 + Double(i) * 30; space.fill(Path(ellipseIn: CGRect(x: x - 9, y: y, width: 9, height: 16)), with: soft); space.fill(Path(ellipseIn: CGRect(x: x + 1, y: y - 5, width: 9, height: 16)), with: soft) } }
            case .rings: for x in [w * 0.27, w * 0.73] { for r in [0.21, 0.05] { space.stroke(Path(ellipseIn: CGRect(x: x - w * r, y: h * 0.43 - w * r, width: 2 * w * r, height: 2 * w * r)), with: soft, lineWidth: 8) } }
            case .holds: for i in 0..<15 { let n = Double(i), r = 9 + 13 * abs(sin(n * 2.9)); space.fill(Path(ellipseIn: CGRect(x: (w - 40) * abs(sin(n * 4.1)) + 6, y: h * (0.24 + 0.36 * abs(cos(n * 1.7))), width: r * 1.7, height: r * 1.2)), with: soft) }
            }
        }
    }
}
