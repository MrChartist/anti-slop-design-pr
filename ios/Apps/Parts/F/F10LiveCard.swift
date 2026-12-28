import SwiftUI

// MARK: The part. Copy from here.

/// What a figure has been doing, and whether it can still be believed.
nonisolated enum LiveTrend: Equatable { case rises, falls, steady, stale }

/// A card about one figure that changes by itself. Its picture is moved by the figure, the digits roll the way the figure went, and words say how much.
///
///     LiveCard("Harbour wall", value: 23, unit: "km/h", trend: .rises, words: "4 more than ten minutes ago", ground: .cyan) { Windsock(strength: 0.6) }
///
/// When nothing was heard for too long, pass `.stale`: the colour goes, the picture stops, and the card says how old the figure is. An old figure never looks like a new one.
/// VoiceOver reads name, figure and words as one, and is not interrupted by every change.
struct LiveCard<Picture: View>: View {
    let name: String, unit: String, words: String
    let value: Double
    let trend: LiveTrend
    let ground: Color
    let picture: Picture
    @ScaledMetric(relativeTo: .largeTitle) private var big = 60.0
    @Environment(\.dynamicTypeSize) private var type
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, value: Double, unit: String, trend: LiveTrend, words: String, ground: Color, @ViewBuilder picture: () -> Picture) { self.name = name; self.value = value; self.unit = unit; self.trend = trend; self.words = words; self.ground = ground; self.picture = picture() }

    var body: some View {
        let old = trend == .stale
        VStack(alignment: .leading, spacing: 0) {
            Text(name).font(.headline)
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(value, format: .number.precision(.fractionLength(0))).font(.system(size: min(big, 110), weight: .semibold)).fontWidth(.condensed).monospacedDigit().contentTransition(calm ? .opacity : .numericText(value: value)).strikethrough(old, color: .primary.opacity(0.5))
                Text(unit).font(.title3)
            }
            .opacity(old ? 0.55 : 1)
            Label(words, systemImage: symbol).font(.body.weight(.medium)).contentTransition(.symbolEffect(.replace)).fixedSize(horizontal: false, vertical: true).padding(.top, 2)
        }
        .padding(20).frame(maxWidth: .infinity, alignment: .leading).padding(.trailing, type.isAccessibilitySize ? 0 : 128).padding(.top, type.isAccessibilitySize ? 96 : 0)
        .background(alignment: .topTrailing) { picture.frame(width: 150).frame(maxHeight: type.isAccessibilitySize ? 118 : .infinity) }
        .background(ground).saturation(old ? 0.12 : 1).clipShape(.rect(cornerRadius: 26))
        .animation(calm ? .easeInOut(duration: 0.2) : .smooth(duration: 0.9), value: value).animation(.easeInOut(duration: 0.6), value: trend)
        .accessibilityElement(children: .ignore).accessibilityLabel(name).accessibilityValue("\(old ? "Was " : "")\(Int(value.rounded())) \(unit). \(words)")
    }
    private var symbol: String { switch trend { case .rises: "arrow.up.right"; case .falls: "arrow.down.right"; case .steady: "arrow.right"; case .stale: "antenna.radiowaves.left.and.right.slash" } }
}

/// A windsock that hangs when it is calm and stands straight out in a storm.
struct Windsock: View {
    /// 0 is no wind, 1 is all it can show.
    let strength: Double
    var blows = true
    var pole = Color.primary
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 60, paused: !blows || calm)) { at in Sock(strength: strength, time: blows && !calm ? at.date.timeIntervalSinceReferenceDate : 0, pole: pole) }.accessibilityHidden(true)
    }

    private struct Sock: View, Animatable {
        nonisolated var strength: Double
        let time: Double, pole: Color
        nonisolated var animatableData: Double { get { strength } set { strength = newValue } }

        var body: some View {
            Canvas { space, size in
                let foot = CGPoint(x: 18, y: size.height + 4), tip = CGPoint(x: 18, y: 20), much = min(1, max(0, strength)), long: Double = min(Double(size.width) - 36, Double(size.height) * 0.80) / 5
                space.stroke(Path { $0.move(to: foot); $0.addLine(to: tip) }, with: .color(pole), style: StrokeStyle(lineWidth: 4, lineCap: .round))
                // the middle line: each piece hangs a little lower than the one before it, and wavers more
                var spine = [CGPoint(x: tip.x + 3, y: tip.y + 13)], turns: [Double] = []
                for i in 0..<5 {
                    let n = Double(i), slack: Double = 1 - much
                    let hang: Double = slack * 1.42 + slack * much * n * 0.125
                    let beat: Double = sin(time * (3 + 7 * much) - n * 0.95), wide: Double = (0.05 + 0.10 * much) * (0.35 + n * 0.28)
                    let a = hang + beat * wide, last = spine[i]
                    turns.append(a); spine.append(CGPoint(x: last.x + cos(a) * long, y: last.y + sin(a) * long))
                }
                for i in 0..<5 {
                    let before = turns[max(0, i - 1)], a = turns[i], after = turns[min(4, i + 1)], r: Double = 14 - Double(i) * 1.7
                    let from = Sock.across(spine[i], (before + a) / 2, r), to = Sock.across(spine[i + 1], (a + after) / 2, r - 1.7)
                    var piece = Path(); piece.move(to: from.0); piece.addLine(to: to.0); piece.addLine(to: to.1); piece.addLine(to: from.1); piece.closeSubpath()
                    space.fill(piece, with: .color(i % 2 == 0 ? Color(red: 0.95, green: 0.36, blue: 0.10) : .white)); var low = Path(); low.move(to: from.1); low.addLine(to: to.1); low.addLine(to: spine[i + 1]); low.addLine(to: spine[i]); low.closeSubpath(); space.fill(low, with: .color(.black.opacity(0.10)))
                }
                let hoop = Sock.across(spine[0], turns[0], 14); space.stroke(Path { $0.move(to: hoop.0); $0.addLine(to: hoop.1) }, with: .color(pole), style: StrokeStyle(lineWidth: 3, lineCap: .round))
            }
        }
        private nonisolated static func across(_ p: CGPoint, _ a: Double, _ r: Double) -> (CGPoint, CGPoint) { (CGPoint(x: p.x + sin(a) * r, y: p.y - cos(a) * r), CGPoint(x: p.x - sin(a) * r, y: p.y + cos(a) * r)) }
    }
}

// MARK: In use

/// Where can a kite fly this afternoon? Three masts, one of them silent since morning.
struct F10Demo: View {
    @State private var harbour = 23.0
    @State private var field = 11.0
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let dark = scheme == .dark
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("The harbour wall is best now. For the big kite you want more than twenty.").font(.title3).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true).padding(.bottom, 6)
                LiveCard("Harbour wall", value: harbour, unit: "km/h", trend: .rises, words: "\(Int(harbour - 19)) more than at nine", ground: dark ? Color(red: 0.09, green: 0.28, blue: 0.42) : Color(red: 0.58, green: 0.80, blue: 0.93)) { Windsock(strength: harbour / 34) }
                LiveCard("Long field", value: field, unit: "km/h", trend: .falls, words: "\(Int(18 - field)) less than at nine", ground: dark ? Color(red: 0.22, green: 0.32, blue: 0.10) : Color(red: 0.76, green: 0.86, blue: 0.48)) { Windsock(strength: field / 34) }
                LiveCard("On the ridge", value: 31, unit: "km/h", trend: .stale, words: "Nothing heard since 7:20", ground: dark ? Color(red: 0.34, green: 0.20, blue: 0.16) : Color(red: 0.93, green: 0.78, blue: 0.70)) { Windsock(strength: 0.12, blows: false) }
            }
            .padding(.horizontal, 16).padding(.bottom, 24)
        }
        .navigationTitle("Kite wind")
        .task { while !Task.isCancelled { try? await Task.sleep(for: .seconds(3)); harbour = min(29, max(21, harbour + Double(Int.random(in: -1...2)))); field = min(14, max(7, field + Double(Int.random(in: -2...1)))) } }
    }
}
