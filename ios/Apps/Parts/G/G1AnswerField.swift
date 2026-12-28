import SwiftUI

// MARK: The part. Copy from here.

/// A text field that answers with its own line. The line swells like a spelling mark when something is wrong, and ends in a tick when it is right.
///
///     AnswerField("Boat's number", text: $number, help: "Two letters and four figures, on the bow",
///                 verdict: number.isEmpty ? .none : good ? .right : .wrong("One figure is missing"))
///
/// It keeps a mistake to itself until the person has left the field once: nobody likes to be corrected in the middle of a word.
/// VoiceOver hears the name, the text and the note. With reduced motion the line changes without travelling.
struct AnswerField: View {
    nonisolated enum Verdict: Equatable { case none, right, wrong(String) }
    let name: String
    @Binding var text: String
    let help: String, verdict: Verdict, opens: Bool
    @State private var left = false
    @FocusState private var typing: Bool
    @Environment(\.isEnabled) private var on
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .title3) private var lift = 27.0

    init(_ name: String, text: Binding<String>, help: String = "", verdict: Verdict = .none, opens: Bool = false) {
        self.name = name; _text = text; self.help = help; self.verdict = verdict; self.opens = opens
    }

    private var fault: String? { if case .wrong(let why) = verdict, left || !typing { why } else { nil } }
    private var red: Color { scheme == .dark ? Color(red: 1, green: 0.60, blue: 0.50) : Color(red: 0.72, green: 0.14, blue: 0.08) }

    var body: some View {
        let up = typing || !text.isEmpty, right = verdict == .right, note = fault ?? help
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .leading) {
                Text(name).font(.title3).opacity(up ? 0.72 : 0.85).scaleEffect(up ? 0.76 : 1, anchor: .leading).offset(y: up ? -lift : 0).accessibilityHidden(true)
                HStack {
                    TextField(name, text: $text, prompt: Text(verbatim: "")).font(.title3.weight(.semibold)).focused($typing).accessibilityHint(note)
                    if !on { Image(systemName: "lock.fill").font(.footnote).opacity(0.7).accessibilityHidden(true) }
                }
            }
            .padding(.top, lift).frame(minHeight: 44)
            AnswerLine(wave: fault == nil ? 0 : 1, tick: right ? 1 : 0)
                .stroke(fault != nil ? AnyShapeStyle(red) : typing || right ? AnyShapeStyle(.tint) : AnyShapeStyle(Color.primary.opacity(0.45)), style: StrokeStyle(lineWidth: typing || right || fault != nil ? 2.5 : 1.2, lineCap: .round, lineJoin: .round, dash: on ? [] : [1, 7]))
                .frame(height: 24).accessibilityHidden(true)
            if !note.isEmpty { Text(note).font(.subheadline).foregroundStyle(fault == nil ? AnyShapeStyle(Color.primary.opacity(0.72)) : AnyShapeStyle(red)).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity) }
        }
        .contentShape(.rect).simultaneousGesture(TapGesture().onEnded { if on { typing = true } })
        .animation(calm ? nil : .snappy, value: up).animation(calm ? nil : .spring(duration: 0.5, bounce: 0.35), value: fault).animation(calm ? nil : .smooth(duration: 0.4), value: right)
        .sensoryFeedback(.success, trigger: right) { $1 }.sensoryFeedback(.warning, trigger: fault) { $1 != nil && $0 == nil }
        .onChange(of: typing) { before, _ in if before { left = true } }
        .task { if opens { try? await Task.sleep(for: .milliseconds(350)); typing = true } }
    }
}

/// One line that can lie flat, swell into a wave, or finish in a tick.
nonisolated struct AnswerLine: Shape {
    var wave: Double, tick: Double
    var animatableData: AnimatablePair<Double, Double> { get { AnimatablePair(wave, tick) } set { wave = newValue.first; tick = newValue.second } }

    func path(in room: CGRect) -> Path {
        let end: Double = room.width - 24 * tick, y: Double = room.midY + 2
        var line = Path(); line.move(to: CGPoint(x: 0, y: y))
        for x in stride(from: 2.0, through: max(2, end), by: 2) { line.addLine(to: CGPoint(x: x, y: y + sin(x / 2.6) * 2.6 * wave)) }
        if tick > 0.01 { line.addLine(to: CGPoint(x: end + 7 * tick, y: y + 7 * tick)); line.addLine(to: CGPoint(x: end + 22 * tick, y: y - 13 * tick)) }
        return line
    }
}

// MARK: In use

/// The harbour office wants four things about a boat, and gives one itself.
struct G1Demo: View {
    @State private var boat = Ask.state == "rest" ? "" : "Little Auk"
    @State private var number = Ask.state == "rest" ? "" : "HW 204"
    @State private var long = ""
    @State private var berth = "14, by the steps"
    @State private var asked = false
    @Environment(\.colorScheme) private var scheme

    private var numberAnswer: AnswerField.Verdict {
        let letters = number.filter(\.isLetter).count, figures = number.filter(\.isNumber).count
        if number.isEmpty { return .none }
        if letters != 2 { return .wrong("It starts with two letters, like HW") }
        return figures == 4 ? .right : figures < 4 ? .wrong("\(4 - figures) more \(figures == 3 ? "figure" : "figures"), please") : .wrong("That is one figure too many")
    }

    var body: some View {
        let dark = scheme == .dark, ready = !boat.isEmpty && numberAnswer == .right && !long.isEmpty
        ScrollView {
            VStack(alignment: .leading, spacing: 26) {
                Text("A place for your boat").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader).padding(.bottom, 4)
                AnswerField("Name on the stern", text: $boat, verdict: boat.isEmpty ? .none : .right)
                AnswerField("Number on the bow", text: $number, help: "Two letters and four figures", verdict: numberAnswer).textInputAutocapitalization(.characters).autocorrectionDisabled()
                AnswerField("Length in metres", text: $long, help: "Measure with the rudder on", opens: Ask.state == "typing").keyboardType(.decimalPad)
                AnswerField("Berth", text: $berth, help: "The harbour office chooses this one").disabled(true)
                Button(asked ? "Asked. The office answers by noon" : "Ask for the berth") { asked = true }.buttonStyle(.glassProminent).tint(Color(red: 0.0, green: 0.38, blue: 0.5)).controlSize(.large).disabled(!ready || asked).padding(.top, 6)
            }
            .padding(24)
        }
        .scrollDismissesKeyboard(.interactively)
        .background(dark ? Color(red: 0.03, green: 0.13, blue: 0.18) : Color(red: 0.82, green: 0.91, blue: 0.94)).tint(dark ? Color(red: 0.48, green: 0.82, blue: 0.90) : Color(red: 0.0, green: 0.36, blue: 0.48))
        .toolbar { Button("Start again", systemImage: "arrow.counterclockwise") { boat = ""; number = ""; long = ""; asked = false } }
    }
}
