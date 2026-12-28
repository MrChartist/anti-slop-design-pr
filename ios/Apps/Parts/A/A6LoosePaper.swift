import SwiftUI

// MARK: The part. Copy from here.

/// A sheet of paper that lies on a table. It has two shadows, as real paper has: a thin dark one where it touches, and a wide one that moves away as the sheet is lifted. Rest a finger on it and it comes up, drag it and it leans into the movement.
///
///     LoosePaper("Letter", turn: -3, raise: { bringToFront(letter) }) { LetterView() }
///
/// VoiceOver reads the sheet and offers "Bring to the front". With reduced motion it does not lean or grow, only its shadow changes.
struct LoosePaper<Face: View>: View {
    let name: String, turn: Double, stock: Color, raise: () -> Void, face: Face
    @State private var place: CGSize
    @State private var pull = CGSize.zero
    @State private var lean = CGSize.zero
    @State private var lift: Double
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, turn: Double = 0, stock: Color = .white, at place: CGSize = .zero, lift: Double = 0, raise: @escaping () -> Void = {}, @ViewBuilder face: () -> Face) {
        self.name = name; self.turn = turn; self.stock = stock; self.raise = raise; self.face = face(); _place = State(initialValue: place); _lift = State(initialValue: lift)
    }

    var body: some View {
        face.background(stock).clipShape(.rect(cornerRadius: 1.5))
            .background { shade(blur: 1.2 + lift * 7, fall: 1 + lift * 10, ink: 0.34 - lift * 0.14) }
            .background { shade(blur: 5 + lift * 19, fall: 4 + lift * 30, ink: 0.20 + lift * 0.06) }
            .scaleEffect(calm ? 1 : 1 + lift * 0.045)
            .rotation3DEffect(.degrees(lean.height), axis: (x: 1, y: 0, z: 0), perspective: 0.5)
            .rotation3DEffect(.degrees(lean.width), axis: (x: 0, y: 1, z: 0), perspective: 0.5)
            .rotationEffect(.degrees(turn * (1 - lift * 0.4)))
            .offset(x: place.width + pull.width, y: place.height + pull.height)
            .gesture(DragGesture(minimumDistance: 0, coordinateSpace: .global).onChanged { move($0) }.onEnded { _ in drop() })
            .sensoryFeedback(.impact(flexibility: .soft, intensity: 0.6), trigger: lift > 0.5)
            .accessibilityElement(children: .combine).accessibilityLabel(name).accessibilityAction(named: "Bring to the front") { raise() }
    }

    /// Light comes from above the table, whichever way the sheet is turned.
    private func shade(blur: Double, fall: Double, ink: Double) -> some View {
        let a = turn * Double.pi / 180
        return Rectangle().fill(.black.opacity(ink)).blur(radius: blur).offset(x: sin(a) * fall, y: cos(a) * fall)
    }
    private func move(_ drag: DragGesture.Value) {
        if lift < 1 { if lift == 0 { raise() }; withAnimation(calm ? nil : .spring(duration: 0.3, bounce: 0.25)) { lift = 1 } }
        pull = drag.translation
        guard !calm else { return }
        let x = min(9, max(-9, drag.velocity.width / 70)), y = min(9, max(-9, -drag.velocity.height / 70))
        withAnimation(.interactiveSpring(duration: 0.35)) { lean = CGSize(width: x, height: y) }
    }
    private func drop() {
        place.width += pull.width; place.height += pull.height; pull = .zero
        withAnimation(calm ? nil : .spring(duration: 0.42, bounce: 0.18)) { lift = 0; lean = .zero }
    }
}

// MARK: In use

/// A table at the hut with what the next guests need to know. Move the sheets as you would on a real table.
struct A6Demo: View {
    @State private var order: [String] = Ask.state == "lifted" ? ["note", "barn", "list"] : ["note", "list", "barn"]

    var body: some View {
        ZStack {
            A6Mat().ignoresSafeArea()
            lay("note") { note }
            lay("list") { list }
            lay("barn") { barn }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity).dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .navigationTitle("For the next guests").navigationBarTitleDisplayMode(.inline).toolbarColorScheme(.dark, for: .navigationBar)
    }

    private func lay(_ id: String, @ViewBuilder what: () -> some View) -> some View { what().zIndex(Double(order.firstIndex(of: id) ?? 0)) }
    private func front(_ id: String) { order.removeAll { $0 == id }; order.append(id) }

    private var barn: some View {
        LoosePaper("Photograph of the barn in April", turn: -5, stock: Color(white: 0.98), at: CGSize(width: -34, height: -196), raise: { front("barn") }) {
            VStack(alignment: .leading, spacing: 10) {
                Photo("barn.webp").scaledToFill().frame(width: 238, height: 200).clipped()
                Text("Our barn, first week of April").font(.system(.subheadline, design: .serif).italic())
            }
            .foregroundStyle(.black.opacity(0.8)).padding(12).padding(.bottom, 6)
        }
    }
    private var list: some View {
        LoosePaper("Before you leave", turn: 2.5, stock: Color(red: 0.99, green: 0.99, blue: 0.97), at: CGSize(width: 32, height: 60), lift: Ask.state == "lifted" ? 1 : 0, raise: { front("list") }) {
            VStack(alignment: .leading, spacing: 9) {
                Text("Before you leave").font(.system(.title3, design: .serif, weight: .semibold))
                ForEach(["Ash into the metal bucket", "Shutters closed, north side first", "Water off, under the sink", "Take the bread with you"], id: \.self) { Text($0).font(.system(.body, design: .serif)).fixedSize(horizontal: false, vertical: true) }
            }
            .foregroundStyle(Color(red: 0.10, green: 0.14, blue: 0.30)).padding(22).frame(width: 276, alignment: .leading)
        }
    }
    private var note: some View {
        LoosePaper("Note about firewood", turn: -3, stock: Color(red: 0.98, green: 0.80, blue: 0.36), at: CGSize(width: -54, height: 266), raise: { front("note") }) {
            Text("Dry wood is behind the barn. Please carry in as much as you burn.").font(.system(.body, design: .rounded, weight: .medium)).foregroundStyle(.black.opacity(0.84)).padding(18).frame(width: 190, height: 178, alignment: .topLeading)
        }
    }
}

/// The green mat people cut paper on.
private struct A6Mat: View {
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        Canvas { space, size in
            space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(scheme == .dark ? Color(red: 0.03, green: 0.16, blue: 0.14) : Color(red: 0.06, green: 0.36, blue: 0.31)))
            var fine = Path(), strong = Path()
            for i in 0...80 {
                let at = Double(i) * 14, long = i % 5 == 0
                if at < size.width { if long { strong.move(to: CGPoint(x: at, y: 0)); strong.addLine(to: CGPoint(x: at, y: size.height)) } else { fine.move(to: CGPoint(x: at, y: 0)); fine.addLine(to: CGPoint(x: at, y: size.height)) } }
                if at < size.height { if long { strong.move(to: CGPoint(x: 0, y: at)); strong.addLine(to: CGPoint(x: size.width, y: at)) } else { fine.move(to: CGPoint(x: 0, y: at)); fine.addLine(to: CGPoint(x: size.width, y: at)) } }
            }
            space.stroke(fine, with: .color(.white.opacity(0.07)), lineWidth: 0.5); space.stroke(strong, with: .color(.white.opacity(0.20)), lineWidth: 0.75)
        }
        .accessibilityHidden(true)
    }
}
