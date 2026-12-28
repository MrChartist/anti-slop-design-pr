import SwiftUI

// The watch app itself is in ios/Watch/Parts/GlanceWatch.swift. It uses ios/Shared/Parts/TideFaces.swift, as the widgets do.

/// The three faces of the watch app at true size, drawn on the phone: the glance, the crown turned on, one press done.
struct I7Demo: View {
    var body: some View {
        let now = currentTime()
        ScrollView {
            VStack(alignment: .leading, spacing: 30) {
                face(now, "Rising or falling, and until when. That is the whole glance.") { turn in Text(turn.high ? "Rising until" : "Falling until").font(.headline); Text(turn.at.hourMinute).font(.system(size: 40, weight: .bold)).fontWidth(.condensed); Text("then \(turn.high ? "high" : "low") water").font(.body) }
                face(now + 5.5 * 3600, "The crown goes through the day, a quarter of an hour at each click.") { turn in Text((now + 5.5 * 3600).hourMinute).font(.headline); Text("\(SeaLevel.metres(now + 5.5 * 3600).formatted(.number.precision(.fractionLength(1)))) m").font(.system(size: 40, weight: .bold)).fontWidth(.condensed); Text(turn.high ? "and rising" : "and falling").font(.body) }
                face(now, "One press, and the wrist is tapped an hour before the sea turns.") { turn in Text("Tap at").font(.headline); Text((turn.at - 3600).hourMinute).font(.system(size: 40, weight: .bold)).fontWidth(.condensed); Label("Kept", systemImage: "bell.fill").font(.body) }
            }
            .padding(20)
        }
        .navigationTitle("On the wrist").toolbarTitleDisplayMode(.inline)
    }
    private func face(_ t: Date, _ say: String, @ViewBuilder words: (_ turn: (at: Date, metres: Double, high: Bool)) -> some View) -> some View {
        HStack(alignment: .center, spacing: 20) {
            VStack(alignment: .leading, spacing: 0) { words(SeaLevel.turns(after: t, count: 1)[0]); Spacer(minLength: 0) }.foregroundStyle(.white).padding(16).frame(width: 158, height: 192, alignment: .leading).background { TideGround(now: t) }.clipShape(.rect(cornerRadius: 42, style: .continuous)).padding(7).background(.black, in: .rect(cornerRadius: 49, style: .continuous)).environment(\.colorScheme, .dark).dynamicTypeSize(.large).accessibilityElement(children: .combine)
            Text(say).font(.title3).fixedSize(horizontal: false, vertical: true)
        }
    }
}
