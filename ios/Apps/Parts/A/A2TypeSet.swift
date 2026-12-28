import SwiftUI

// MARK: The part. Copy from here.

/// The system face in five cuts, tied to the text styles, so every size still follows the reader's setting. Tight where letters are large, and with numbers that hold still when they change.
///
///     Text("Thursday").typeset(.largeTitle, .wide, .black)
///     Text("Points race").typeset(.title2, .condensed, .semibold)
///     Text(time).typeset(.title, still: true)
///
/// VoiceOver reads it like any text. `.environment(\.oneCut, .serif)` sets a whole page in one cut.
nonisolated enum TypeCut: String, CaseIterable, Identifiable { case plain, wide, condensed, serif, rounded; var id: String { rawValue } }

struct Typeset: ViewModifier {
    let style: Font.TextStyle, cut: TypeCut, weight: Font.Weight, still: Bool
    @Environment(\.oneCut) private var one

    func body(content: Content) -> some View {
        content.font(still ? face.monospacedDigit() : large ? face.leading(.tight) : face).tracking(tight)
    }
    private var mine: TypeCut { one ?? cut }
    private var large: Bool { style == .largeTitle || style == .title || style == .title2 }
    private var face: Font {
        switch mine {
        case .plain: Font.system(style, design: .default, weight: weight)
        case .wide: Font.system(style, design: .default, weight: weight).width(.expanded)
        case .condensed: Font.system(style, design: .default, weight: weight).width(.condensed)
        case .serif: Font.system(style, design: .serif, weight: weight)
        case .rounded: Font.system(style, design: .rounded, weight: weight)
        }
    }
    /// Large letters stand closer together, narrow ones never do.
    private var tight: Double { mine == .condensed ? 0 : style == .largeTitle ? -0.9 : large ? -0.4 : 0 }
}

extension View {
    func typeset(_ style: Font.TextStyle, _ cut: TypeCut = .plain, _ weight: Font.Weight = .regular, still: Bool = false) -> some View { modifier(Typeset(style: style, cut: cut, weight: weight, still: still)) }
}

nonisolated struct OneCutKey: EnvironmentKey { static let defaultValue: TypeCut? = nil }
nonisolated extension EnvironmentValues { var oneCut: TypeCut? { get { self[OneCutKey.self] } set { self[OneCutKey.self] = newValue } } }

// MARK: In use

/// The programme of an evening at the cycling track, printed on pink paper. Every text style of the system has its place in it.
struct A2Demo: View {
    @State private var cut = TypeCut(rawValue: Ask.state ?? "")
    @State private var running = Ask.part != "A2"
    @State private var since = Date.now
    @State private var kept = 31.42
    @Environment(\.colorScheme) private var scheme

    private let riders: [A2Rider] = [A2Rider(number: 7, name: "Ines", points: 21), A2Rider(number: 12, name: "Tove", points: 18), A2Rider(number: 3, name: "Malin", points: 11), A2Rider(number: 24, name: "Ruth", points: 9)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("Thursday at the track").typeset(.largeTitle, .wide, .black)
                Text("Doors at six. First race at seven.").typeset(.subheadline).padding(.top, 6)
                rule
                TimelineView(.animation(minimumInterval: 1 / 30, paused: !running)) { moment in
                    let s = kept + (running ? max(0, moment.date.timeIntervalSince(since)) : 0)
                    Text(String(format: "%d:%05.2f", Int(s) / 60, s.truncatingRemainder(dividingBy: 60))).typeset(.largeTitle, .wide, .heavy, still: true)
                }
                Text("Lap 14 of 40").typeset(.headline, .plain, .semibold)
                rule
                Text("Points race, women").typeset(.title, .condensed, .bold).padding(.bottom, 6)
                ForEach(riders) { rider in
                    HStack(alignment: .firstTextBaseline, spacing: 14) {
                        Text("\(rider.number)").typeset(.title2, .condensed, .regular, still: true).frame(minWidth: 34, alignment: .trailing).opacity(0.72)
                        Text(rider.name).typeset(.title2, .condensed, .semibold)
                        Spacer()
                        Text("\(rider.points)").typeset(.title2, .condensed, .semibold, still: true)
                    }
                    .padding(.vertical, 3).accessibilityElement(children: .combine)
                }
                rule
                notes
            }
            .padding(.horizontal, 24).padding(.bottom, 32)
        }
        .foregroundStyle(ink).background(paper).environment(\.oneCut, cut)
        .toolbar {
            Button(running ? "Stop the clock" : "Start the clock", systemImage: running ? "pause.fill" : "play.fill") { if running { kept += Date.now.timeIntervalSince(since) } else { since = .now }; running.toggle() }
            Menu("Cut", systemImage: "textformat") { Picker("Cut", selection: $cut) { Text("As printed").tag(TypeCut?.none); ForEach(TypeCut.allCases) { c in Text(c.rawValue.capitalized).tag(TypeCut?.some(c)) } } }
        }
    }

    private var notes: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("How a points race is won").typeset(.title3, .serif, .semibold)
            Text("Every tenth lap is a sprint. The first four across the line get five, three, two and one. Whoever gains a whole lap on the others gets twenty at once, so watch the quiet ones.").typeset(.body, .serif)
            Text("Small bicycles may ride the inner lane from half past five.").typeset(.callout, .rounded, .medium).padding(.top, 10)
            Text("Row C, seat 14. Please keep the stairs free.").typeset(.footnote).padding(.top, 10)
            Text("Times are taken by hand and rounded down.").typeset(.caption)
            Text("Printed on Wednesday.").typeset(.caption2)
        }
    }
    private var rule: some View { Rectangle().fill(ink).frame(height: 2).padding(.vertical, 18).accessibilityHidden(true) }
    private var ink: Color { scheme == .dark ? Color(red: 0.98, green: 0.79, blue: 0.77) : Color(red: 0.17, green: 0.05, blue: 0.11) }
    private var paper: Color { scheme == .dark ? Color(red: 0.13, green: 0.04, blue: 0.08) : Color(red: 0.98, green: 0.79, blue: 0.77) }
}

nonisolated private struct A2Rider: Identifiable { let number: Int, name: String, points: Int; var id: Int { number } }
