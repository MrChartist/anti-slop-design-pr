import SwiftUI

/// The tide on the wrist: a glance says when it turns, the crown goes through the day, one press keeps an hour in mind.
@main struct GlanceWatch: App { var body: some Scene { WindowGroup { TideGlance() } } }

struct TideGlance: View {
    @State private var hours = Launch.screen == "later" ? 5.5 : 0
    @State private var kept: Date? = Launch.screen == "kept" ? SeaLevel.turns(after: currentTime(), count: 1)[0].at : nil
    @Environment(\.isLuminanceReduced) private var dim
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let now = currentTime() + hours * 3600, next = SeaLevel.turns(after: now, count: 1)[0], level = (SeaLevel.metres(now) - 0.3) / 4.9
        ZStack(alignment: .leading) {
            GeometryReader { room in
                Color(red: 0.36, green: 0.30, blue: 0.22).overlay(alignment: .bottom) { Color(red: 0.02, green: 0.35, blue: 0.43).frame(height: room.size.height * level).overlay(alignment: .top) { Rectangle().fill(.white.opacity(0.8)).frame(height: 2) } }
            }
            .opacity(dim ? 0.35 : 1).animation(calm ? nil : .smooth(duration: 0.3), value: level).ignoresSafeArea()
            VStack(alignment: .leading, spacing: 0) {
                Text(hours < 0.05 ? (next.high ? "Rising until" : "Falling until") : now.hourMinute).font(.headline)
                Text(hours < 0.05 ? next.at.hourMinute : "\(SeaLevel.metres(now).formatted(.number.precision(.fractionLength(1)))) m").font(.system(.largeTitle, weight: .bold)).fontWidth(.condensed).monospacedDigit().minimumScaleFactor(0.6).lineLimit(1).contentTransition(.numericText())
                Text(hours < 0.05 ? "then \(next.high ? "high" : "low") water, \(next.metres.formatted(.number.precision(.fractionLength(1)))) m" : next.high ? "and rising" : "and falling").font(.body)
                Spacer(minLength: 0)
                if !dim { Button { withAnimation(.snappy) { kept = kept == nil ? next.at : nil } } label: { Label(kept.map { "Tap at \($0.addingTimeInterval(-3600).hourMinute)" } ?? "One hour before", systemImage: kept == nil ? "bell" : "bell.fill").contentTransition(.symbolEffect(.replace)).frame(maxWidth: .infinity) }.buttonStyle(.glass) }
            }
            .padding(.horizontal, 10)
        }
        .focusable().digitalCrownRotation($hours, from: 0, through: 24, by: 0.25, sensitivity: .medium, isContinuous: false, isHapticFeedbackEnabled: true)
        .sensoryFeedback(.success, trigger: kept) { $1 != nil }
    }
}
