import SwiftUI

// MARK: The part. Copy from here.

/// A code from a message, cut into a key. Each figure is one notch, as deep as the figure is high. The right key goes into the door, a wrong one comes back uncut.
///
///     CodeKey(code: $code, fit: fit)              // six figures; fills itself when the message arrives
///         .onChange(of: code) { if $1.count == 6 { check() } }
///
/// Underneath lies one ordinary text field of the kind "one time code", so the keyboard offers the code from Messages, paste works,
/// and VoiceOver reads one field, not six boxes. With reduced motion the key does not travel or shake.
struct CodeKey: View {
    nonisolated enum Fit { case asking, wrong, right }
    @Binding var code: String
    var count = 6
    var fit = Fit.asking
    @State private var kick = 0.0
    @FocusState private var typing: Bool
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let cuts = KeyCuts(deep: deep), open = fit == .right, roll: Double = open && !calm ? 68 : 0, away: Double = open && !calm ? 215 : 0
        VStack(spacing: 6) {
            GeometryReader { room in
                HStack(spacing: 0) { ForEach(0..<count, id: \.self) { figure($0) } }.frame(maxHeight: .infinity, alignment: .bottom)
                    .padding(.leading, room.size.width * CutKey.start).padding(.trailing, room.size.width * CutKey.tip)
            }
            .frame(height: 44).dynamicTypeSize(...DynamicTypeSize.accessibility1).opacity(open ? 0 : 1)
            CutKey(cuts: cuts).fill(CodeKey.brass, style: FillStyle(eoFill: true))
                .overlay { CutKey(cuts: cuts).stroke(Color(red: 1, green: 0.93, blue: 0.72).opacity(0.8), lineWidth: 1) }
                .aspectRatio(1 / CutKey.head, contentMode: .fit)
                .rotation3DEffect(.degrees(roll), axis: (x: 1, y: 0, z: 0), perspective: 0.3).animation(calm ? nil : .smooth(duration: 0.4).delay(0.45), value: fit)
        }
        .offset(x: away)
        .modifier(KeyShake(kick: kick)).onChange(of: fit) { _, now in if now == .wrong, !calm { withAnimation(.linear(duration: 0.45)) { kick += 1 } } }
        .overlay { field }
        .animation(calm ? nil : .spring(duration: 0.32, bounce: 0.3), value: code).animation(calm ? nil : .smooth(duration: 0.5), value: fit)
        .sensoryFeedback(.impact(weight: .light), trigger: code.count) { $1 > $0 }.sensoryFeedback(.error, trigger: fit == .wrong) { $1 }.sensoryFeedback(.success, trigger: open) { $1 }
    }

    private var deep: [Double] {
        let figures: [Double] = code.map { Double($0.wholeNumberValue ?? 0) }
        return (0..<count).map { (i: Int) -> Double in i < figures.count ? (figures[i] + 1.5) / 11 : 0 }
    }
    private static let brass = LinearGradient(colors: [Color(red: 0.95, green: 0.80, blue: 0.45), Color(red: 0.70, green: 0.50, blue: 0.18)], startPoint: .top, endPoint: .bottom)

    private func figure(_ i: Int) -> some View {
        let all = Array(code), mine = i < all.count ? String(all[i]) : ""
        return ZStack(alignment: .bottom) {
            if mine.isEmpty { Capsule().fill(Color.primary.opacity(i == all.count ? 0.95 : 0.35)).frame(width: 14, height: 2.5).padding(.bottom, 8) }
            else { Text(mine).font(.title.weight(.semibold)).monospacedDigit().transition(calm ? .opacity : .move(edge: .top).combined(with: .opacity)) }
        }
        .frame(maxWidth: .infinity).accessibilityHidden(true)
    }

    /// The real field. Its own text is clear, because the key shows it.
    private var field: some View {
        TextField("Code of \(count) figures", text: $code).textContentType(.oneTimeCode).keyboardType(.numberPad).focused($typing).foregroundStyle(.clear).tint(.clear).frame(maxWidth: .infinity, maxHeight: .infinity).contentShape(.rect).disabled(fit == .right)
            .onChange(of: code) { _, now in let clean = String(now.filter(\.isNumber).prefix(count)); if clean != now { code = clean } }
            .task { typing = fit != .right }
    }
}

/// One shake to the sides for every whole step of `kick`.
nonisolated struct KeyShake: GeometryEffect {
    var kick: Double
    var animatableData: Double { get { kick } set { kick = newValue } }
    func effectValue(size: CGSize) -> ProjectionTransform { let f: Double = kick - kick.rounded(.down); return ProjectionTransform(CGAffineTransform(translationX: sin(f * .pi * 6) * 11 * (1 - f), y: 0)) }
}

/// Depths that can move one into another, however many there are.
nonisolated struct KeyCuts: VectorArithmetic {
    var deep: [Double]
    static var zero: KeyCuts { KeyCuts(deep: []) }
    static func + (a: KeyCuts, b: KeyCuts) -> KeyCuts { join(a, b, +) }
    static func - (a: KeyCuts, b: KeyCuts) -> KeyCuts { join(a, b, -) }
    mutating func scale(by k: Double) { for i in deep.indices { deep[i] *= k } }
    var magnitudeSquared: Double { deep.reduce(0) { $0 + $1 * $1 } }
    private static func join(_ a: KeyCuts, _ b: KeyCuts, _ way: (Double, Double) -> Double) -> KeyCuts {
        KeyCuts(deep: (0..<max(a.deep.count, b.deep.count)).map { i in way(i < a.deep.count ? a.deep[i] : 0, i < b.deep.count ? b.deep[i] : 0) })
    }
}

/// A flat key lying with its head to the left. Its measures are parts of its width.
nonisolated struct CutKey: Shape {
    static let head = 0.27, start = 0.32, tip = 0.05
    var cuts: KeyCuts
    var animatableData: KeyCuts { get { cuts } set { cuts = newValue } }

    func path(in room: CGRect) -> Path {
        let w: Double = room.width, h: Double = room.height, top: Double = h * 0.27, low: Double = h * 0.73, from: Double = w * CutKey.start, to: Double = w * (1 - CutKey.tip)
        let n = max(1, cuts.deep.count), step: Double = (to - from) / Double(n)
        var key = Path(); key.move(to: CGPoint(x: h * 0.944, y: top)); key.addLine(to: CGPoint(x: from, y: top))
        for (i, d) in cuts.deep.enumerated() {
            let x: Double = from + step * Double(i), y: Double = top + d * h * 0.36
            key.addLine(to: CGPoint(x: x + step * 0.06, y: top)); key.addLine(to: CGPoint(x: x + step * 0.32, y: y)); key.addLine(to: CGPoint(x: x + step * 0.68, y: y)); key.addLine(to: CGPoint(x: x + step * 0.94, y: top))
        }
        key.addLine(to: CGPoint(x: to, y: top)); key.addLine(to: CGPoint(x: w, y: h * 0.52)); key.addLine(to: CGPoint(x: to, y: low)); key.addLine(to: CGPoint(x: h * 0.944, y: low))
        key.addArc(center: CGPoint(x: h / 2, y: h / 2), radius: h / 2, startAngle: .degrees(27.4), endAngle: .degrees(332.6), clockwise: false); key.closeSubpath()
        key.addEllipse(in: CGRect(x: h * 0.16, y: h * 0.36, width: h * 0.28, height: h * 0.28))
        return key
    }
}

// MARK: In use

/// The shed of a street that shares its tools.
struct G2Demo: View {
    @State private var code = ["wrong": "417290", "typing": "417", "done": "417296"][Ask.state ?? ""] ?? ""
    @State private var fit: CodeKey.Fit = Ask.state == "done" ? .right : .asking
    @State private var tries = Ask.state == "wrong" ? 1 : 0
    @State private var sent = Date.now
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let dark = scheme == .dark, open = fit == .right
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                Text(title).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                Text(second).font(.title3).fixedSize(horizontal: false, vertical: true)
                CodeKey(code: $code, fit: fit).padding(.vertical, 26)
                if !open { again }
                Text("This is a sample. No message is sent, and the right code is 417 296.").font(.footnote).opacity(0.8).fixedSize(horizontal: false, vertical: true).padding(.top, 8)
            }
            .padding(24)
        }
        .background(dark ? Color(red: 0.04, green: 0.14, blue: 0.11) : Color(red: 0.74, green: 0.84, blue: 0.78)).tint(dark ? Color(red: 0.95, green: 0.80, blue: 0.45) : Color(red: 0.10, green: 0.30, blue: 0.22))
        .animation(.smooth, value: fit).toolbar { if open { Button("Lock again", systemImage: "arrow.counterclockwise") { fit = .asking; code = ""; tries = 0 } } }
        .task(id: code) { await look() }
    }

    private var title: String { fit == .right ? "The shed is open" : fit == .wrong || (tries > 0 && code.isEmpty) ? "That key did not fit" : "Cut the key to the shed" }
    private var second: String { fit == .right ? "Take what you need and write it on the board." : tries > 0 ? "Look at the message once more. The newest one counts." : "Six figures are on their way to your phone. The door knows them for ten minutes." }

    private var again: some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let wait = max(0, 30 - Int(moment.date.timeIntervalSince(sent)))
            VStack(alignment: .leading, spacing: 10) {
                Button("Fill it in, as the message would", systemImage: "message") { arrive() }.buttonStyle(.glass).controlSize(.large)
                Button(wait > 0 ? "Send again in \(wait) seconds" : "Send again") { sent = .now }.disabled(wait > 0).monospacedDigit().frame(minHeight: 44)
            }
        }
    }

    private func arrive() { Task { code = ""; for one in "417296" { code.append(one); try? await Task.sleep(for: .milliseconds(90)) } } }
    private func look() async {
        guard code.count == 6, fit != .right else { return }
        try? await Task.sleep(for: .milliseconds(450)); guard !Task.isCancelled else { return }
        if code == "417296" { fit = .right; return }
        fit = .wrong; tries += 1; if Ask.state == "wrong" { return }
        try? await Task.sleep(for: .milliseconds(700)); code = ""; fit = .asking
    }
}
