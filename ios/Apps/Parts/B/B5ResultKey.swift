import SwiftUI

// MARK: The part. Copy from here.

/// A button that turns into what it did. "Send" becomes the line that says when it was sent. "Buy" unrolls into the receipt, torn off at the bottom. Nothing flies in from elsewhere, so nobody has to look for the answer.
///
///     ResultKey(.receipt, done: paid) { pay() } front: { Text("Buy for 48 €") } result: { Receipt() }
///
/// VoiceOver moves from a button to the text of the result. With reduced motion one fades into the other.
struct ResultKey<Front: View, Result: View>: View {
    nonisolated enum Kind { case note, receipt }
    let kind: Kind, done: Bool, act: () -> Void, front: Front, result: Result
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ kind: Kind, done: Bool, act: @escaping () -> Void, @ViewBuilder front: () -> Front, @ViewBuilder result: () -> Result) { self.kind = kind; self.done = done; self.act = act; self.front = front(); self.result = result() }

    var body: some View {
        let paper = kind == .receipt, torn: Double = done && paper ? 1 : 0, wide: CGFloat? = paper ? CGFloat.infinity : nil
        ZStack(alignment: .top) {
            if done {
                result.frame(maxWidth: wide).transition(.opacity.animation(.easeOut(duration: 0.3).delay(calm ? 0 : 0.14)))
            } else {
                Button(action: act) { front.font(.headline).padding(.horizontal, 20).padding(.vertical, 8).frame(maxWidth: wide, minHeight: kind == .receipt ? 58 : 46).contentShape(.capsule) }
                    .buttonStyle(.plain).foregroundStyle(.white).transition(.opacity.animation(.easeOut(duration: 0.12)))
            }
        }
        .background { PaperSlip(torn: torn).fill(.tint).opacity(done ? 0 : 1); PaperSlip(torn: torn).fill(.white).opacity(done && kind == .receipt ? 1 : 0) }
        .clipShape(PaperSlip(torn: torn))
        .animation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.7, bounce: 0.12), value: done)
        .sensoryFeedback(.success, trigger: done) { $1 }
    }
}

/// A capsule at 0. At 1 a slip of paper with a torn lower edge.
nonisolated struct PaperSlip: Shape {
    var torn: Double
    var animatableData: Double { get { torn } set { torn = newValue } }

    func path(in box: CGRect) -> Path {
        let cap = min(box.width, box.height) / 2, r = cap * (1 - torn) + 8 * torn, low = cap * (1 - torn), deep = 7 * max(0, torn), base = box.maxY - deep
        var p = Path(); p.move(to: CGPoint(x: box.minX, y: box.minY + r))
        p.addArc(tangent1End: CGPoint(x: box.minX, y: box.minY), tangent2End: CGPoint(x: box.midX, y: box.minY), radius: r)
        p.addArc(tangent1End: CGPoint(x: box.maxX, y: box.minY), tangent2End: CGPoint(x: box.maxX, y: box.midY), radius: r)
        p.addLine(to: CGPoint(x: box.maxX, y: base - low))
        p.addQuadCurve(to: CGPoint(x: box.maxX - low, y: base), control: CGPoint(x: box.maxX - low * 0.17, y: base - low * 0.17))
        let teeth = 26, from = box.maxX - low, step = max(0, box.width - 2 * low) / Double(teeth)
        for i in 0..<teeth { let x = from - Double(i) * step; p.addLine(to: CGPoint(x: x - step / 2, y: box.maxY)); p.addLine(to: CGPoint(x: x - step, y: base)) }
        p.addQuadCurve(to: CGPoint(x: box.minX, y: base - low), control: CGPoint(x: box.minX + low * 0.17, y: base - low * 0.17))
        p.closeSubpath(); return p
    }
}

// MARK: In use

/// Somebody sells a teapot. Ask first, then buy it: both buttons turn into their own answer.
struct B5Demo: View {
    @State private var sent: Date? = Ask.state == "sent" || Ask.state == "bought" ? currentTime() : nil
    @State private var bought = Ask.state == "bought"
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Photo("teapot.webp").scaledToFit().frame(maxWidth: .infinity).frame(height: 236).accessibilityLabel("White teapot with red patterns and a painted fan")
                Text("Teapot with a fan").font(.largeTitle.bold()).tracking(-0.6).padding(.top, 14)
                Text("48 €. A small chip under the lid, and it pours without a drip.").font(.title3).padding(.top, 4)
                ViewThatFits(in: .horizontal) { HStack(spacing: 14) { question; Spacer(minLength: 0); send }; VStack(alignment: .leading, spacing: 10) { question; send } }.padding(.vertical, 22)
                ResultKey(.receipt, done: bought) { bought = true } front: { Text("Buy for 48 €").font(.title3.weight(.semibold)) } result: { receipt }
            }
            .fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.bottom, 24)
        }
        .scrollBounceBehavior(.basedOnSize).tint(Color(red: 0.70, green: 0.16, blue: 0.10))
        .background(scheme == .dark ? Color(red: 0.08, green: 0.14, blue: 0.19) : Color(red: 0.72, green: 0.83, blue: 0.88))
        .toolbar { if sent != nil || bought { Button("Start again", systemImage: "arrow.counterclockwise") { sent = nil; bought = false } } }
    }

    private var question: some View { Text("Does the lid stay on?").font(.body).lineLimit(1) }
    private var send: some View {
        ResultKey(.note, done: sent != nil) { sent = currentTime() } front: { Label("Ask", systemImage: "arrow.up") } result: {
            Label("Sent at \((sent ?? currentTime()).formatted(date: .omitted, time: .shortened))", systemImage: "checkmark").font(.subheadline.weight(.medium)).lineLimit(1).padding(.horizontal, 14).padding(.vertical, 12)
        }
    }

    private var receipt: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Paid").font(.title2.bold())
            line("Teapot with a fan", "45.00"); line("Box and paper", "3.00")
            Rectangle().fill(.black.opacity(0.5)).frame(height: 1)
            line("Total in euro", "48.00").fontWeight(.semibold)
            Text("Fetch it on Friday after five, second door on the left.").font(.subheadline).padding(.top, 4)
        }
        .foregroundStyle(.black.opacity(0.86)).padding(22).padding(.bottom, 10).frame(maxWidth: .infinity, alignment: .leading)
    }
    private func line(_ what: String, _ much: String) -> some View { HStack(alignment: .firstTextBaseline) { Text(what); Spacer(minLength: 12); Text(much).monospacedDigit() }.accessibilityElement(children: .combine) }
}
