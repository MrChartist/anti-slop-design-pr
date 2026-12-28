import SwiftUI

// MARK: The part. Copy from here.

/// A paper ticket: press it to turn it over, pull its lower part to tear it off, press the code to make it large and the screen bright.
///
///     TearTicket(paper: .yellow, under: "This part stays at the door.", torn: $torn, over: $over, bright: $bright) { front } back: { rules } stub: { code }
///
/// The tear starts at the left and runs along the holes as far as you pull; let go too early and the paper lies flat again. `stub` is put inside the button for the code.
/// The screen returns to its own brightness when the code is small again or the ticket leaves. VoiceOver has the acts "Turn over" and "Tear off". With reduced motion the sides fade and the lower part goes without swinging.
struct TearTicket<Front: View, Back: View, Stub: View>: View {
    let paper: Color
    let under: String
    @Binding var torn: Bool
    @Binding var over: Bool
    @Binding var bright: Bool
    let front: Front, back: Back, stub: Stub
    @State private var tear: Double
    @State private var usual: CGFloat?
    @Environment(\.accessibilityReduceMotion) private var calm

    init(paper: Color, under: String, torn: Binding<Bool>, over: Binding<Bool>, bright: Binding<Bool>, tear: Double = 0, @ViewBuilder front: () -> Front, @ViewBuilder back: () -> Back, @ViewBuilder stub: () -> Stub) {
        self.paper = paper; self.under = under; _torn = torn; _over = over; _bright = bright; _tear = State(initialValue: tear); self.front = front(); self.back = back(); self.stub = stub()
    }

    var body: some View {
        VStack(spacing: 0) {
            TicketFace(angle: over ? 180 : 0, calm: calm) { front } back: { back }
                .background { TicketPaper(holes: .bottom).fill(paper) }
                .modifier(TicketTurn(angle: over && !calm ? 180 : 0, hinge: .bottom))
                .contentShape(.rect).onTapGesture { if bright { shine(false) } else { turn() } }
                .brightness(bright ? -0.30 : 0)
                .accessibilityElement(children: .combine).accessibilityAddTraits(.isButton).accessibilityAction { turn() }.accessibilityAction(named: "Turn over") { turn() }.accessibilityActions { if !torn { Button("Tear off") { off() } } }
            TicketFace(angle: over && !torn ? 180 : 0, calm: calm) { Button { shine(!bright) } label: { stub.frame(maxWidth: .infinity) }.buttonStyle(.plain).accessibilityHint(bright ? "Makes the code small again" : "Makes the code large and the screen bright") } back: { Text(under).font(.body).foregroundStyle(.black).multilineTextAlignment(.center).padding(24) }
                .background { TicketPaper(holes: .top).fill(bright ? .white : paper) }
                .modifier(TicketTurn(angle: over && !torn && !calm ? 180 : 0, hinge: .top))
                .scaleEffect(bright ? 1.06 : 1, anchor: .top)
                .rotationEffect(.degrees(torn ? -3.5 : calm ? 0 : -tear * 11), anchor: torn ? .center : .topTrailing)
                .offset(x: torn ? -8 : 0, y: torn ? 26 : tear * 3).zIndex(1)
                .highPriorityGesture(DragGesture(minimumDistance: 12).onChanged { hand in
                    guard !torn, !over, !bright else { return }
                    let to = min(1, max(0, Double(hand.translation.height) / 130)); tear = to; if to >= 1 { off() }
                }.onEnded { _ in if !torn { withAnimation(.spring(duration: 0.4, bounce: 0.4)) { tear = 0 } } })
        }
        .sensoryFeedback(.impact(weight: .light, intensity: 0.55), trigger: Int(tear * 12)) { $1 > $0 }.sensoryFeedback(.impact(flexibility: .rigid), trigger: torn) { $1 }.sensoryFeedback(.impact(flexibility: .soft), trigger: over)
        .onDisappear { shine(false) }
    }

    private func turn() { withAnimation(calm ? .easeInOut(duration: 0.2) : .smooth(duration: 0.65)) { over.toggle() } }
    private func off() { guard !torn else { return }; withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.5, bounce: 0.3)) { torn = true; tear = 0 } }
    private func shine(_ on: Bool) {
        withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.4, bounce: 0.2)) { bright = on }
        guard let screen = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.screen }).first else { return }
        if on { if usual == nil { usual = screen.brightness }; screen.brightness = 1 } else if let old = usual { screen.brightness = old; usual = nil }
    }
}

/// Which side is seen. It changes when the paper stands on its edge.
private struct TicketFace<Front: View, Back: View>: View, Animatable {
    nonisolated var angle: Double
    let calm: Bool
    @ViewBuilder let front: Front
    @ViewBuilder let back: Back
    nonisolated var animatableData: Double { get { angle } set { angle = newValue } }
    var body: some View {
        let far = calm ? angle / 180 : angle > 90 ? 1 : 0
        front.opacity(1 - far).allowsHitTesting(angle < 90).accessibilityHidden(angle > 90)
            .overlay { back.frame(maxWidth: .infinity, maxHeight: .infinity).scaleEffect(x: calm ? 1 : -1).opacity(far).allowsHitTesting(false).accessibilityHidden(angle < 90) }
    }
}

/// Both parts turn about the line of holes, so they stay one sheet while they are joined.
private struct TicketTurn: ViewModifier {
    let angle: Double, hinge: UnitPoint
    func body(content: Content) -> some View { content.rotation3DEffect(.degrees(angle), axis: (x: 0, y: 1, z: 0), anchor: hinge, perspective: 0.35) }
}

/// Paper with half holes along one edge and a bite at both ends of it.
private nonisolated struct TicketPaper: Shape {
    let holes: VerticalEdge
    func path(in box: CGRect) -> Path {
        let y = holes == .bottom ? box.maxY : box.minY, count = Int(box.width / 12), step = Double(box.width) / Double(max(1, count))
        var cut = Path()
        for i in 1..<max(2, count) { cut.addEllipse(in: CGRect(x: box.minX + step * Double(i) - 2.6, y: y - 2.6, width: 5.2, height: 5.2)) }
        for x in [box.minX, box.maxX] { cut.addEllipse(in: CGRect(x: x - 11, y: y - 11, width: 22, height: 22)) }
        return Path(roundedRect: box, cornerRadius: 5).subtracting(cut)
    }
}

// MARK: In use

private nonisolated struct F9Fact: Identifiable { let id: String, word: String }

/// A ticket for an evening under the dome.
struct F9Demo: View {
    @State private var torn = Ask.state == "torn"
    @State private var over = Ask.state == "back"
    @State private var bright = Ask.state == "bright"
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let night = Color(red: 0.045, green: 0.05, blue: 0.08), day = Color(red: 0.70, green: 0.74, blue: 0.82)
        ScrollView {
            TearTicket(paper: Color(red: 0.99, green: 0.82, blue: 0.20), under: "This part stays at the door.", torn: $torn, over: $over, bright: $bright, tear: Ask.state == "tear" ? 0.75 : 0) {
                VStack(alignment: .leading, spacing: 0) {
                    Color.black.frame(height: 232).overlay { Photo("saturn.webp").scaledToFill() }.clipped().padding(12).accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Saturn, slowly").font(.largeTitle.weight(.heavy)).fontWidth(.condensed)
                        ViewThatFits(in: .horizontal) { HStack(alignment: .top, spacing: 26) { facts }; VStack(alignment: .leading, spacing: 8) { facts } }
                    }
                    .padding(.horizontal, 20).padding(.top, 4).padding(.bottom, 26)
                }
                .foregroundStyle(.black).frame(maxWidth: .infinity, alignment: .leading)
            } back: {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Before the lights go out").font(.title2.weight(.heavy)).fontWidth(.condensed)
                    Text("The doors close at half past eight and open again only after the show, because eyes need twenty minutes to see in the dark.")
                    Text("Put your telephone away once you sit. The chair tips back, so mind the knees behind you.")
                    Spacer(minLength: 0)
                    Text("Return this ticket up to one hour before.")
                }
                .font(.body).foregroundStyle(.black).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            } stub: {
                HStack(spacing: 18) {
                    F9Code().frame(width: bright ? 168 : 104, height: bright ? 168 : 104)
                    if !bright { Text(torn ? "Used at 20:12" : "Press for the reader").font(.body.weight(.medium)).multilineTextAlignment(.leading).transition(.opacity); Spacer(minLength: 0) }
                }
                .foregroundStyle(.black).padding(.horizontal, 22).padding(.vertical, 24)
            }
            .padding(.horizontal, 28).padding(.top, 10).padding(.bottom, 60).dynamicTypeSize(...DynamicTypeSize.accessibility2)
        }
        .scrollBounceBehavior(.basedOnSize)
        .background { (scheme == .dark || bright ? night : day).ignoresSafeArea() }
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                if torn { Button("New ticket", systemImage: "arrow.counterclockwise") { withAnimation(.smooth) { torn = false } } }
                Button("Turn over", systemImage: "arrow.trianglehead.2.clockwise.rotate.90") { withAnimation(.smooth(duration: 0.65)) { over.toggle() } }
            }
        }
    }
    @ViewBuilder private var facts: some View {
        ForEach([F9Fact(id: "Tonight", word: "20:30"), F9Fact(id: "Row", word: "F"), F9Fact(id: "Seat", word: "11")]) { fact in
            VStack(alignment: .leading, spacing: 0) { Text(fact.id).font(.subheadline); Text(fact.word).font(.title2.weight(.bold)).monospacedDigit() }.fixedSize().accessibilityElement(children: .combine)
        }
    }
}

/// Squares that look like a code. A sample, no reader will take it.
private struct F9Code: View {
    var body: some View {
        Canvas { space, size in
            let n = 21, one = size.width / Double(n)
            func eye(_ x: Int, _ y: Int) -> Bool? {
                for (ex, ey) in [(0, 0), (14, 0), (0, 14)] where x >= ex - 1 && x <= ex + 7 && y >= ey - 1 && y <= ey + 7 { let d = max(abs(x - ex - 3), abs(y - ey - 3)); return d == 3 || d <= 1 }
                return nil
            }
            var ink = Path()
            func dot(_ x: Int, _ y: Int) -> Bool { let mix: Int = x * 7 + y * 13 + x * y * 3 + (x ^ y); return eye(x, y) ?? (mix % 5 < 2) }
            for y in 0..<n { for x in 0..<n where dot(x, y) { ink.addRect(CGRect(x: Double(x) * one, y: Double(y) * one, width: one + 0.3, height: one + 0.3)) } }
            space.fill(ink, with: .color(.black))
        }
        .accessibilityElement().accessibilityLabel("Ticket code")
    }
}
