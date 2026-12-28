import SwiftUI

// MARK: The part. Copy from here.

/// A number that changes by itself. Its digits roll the way the number went, and when nothing new has come for a while it goes pale and says how old it is.
///
///     LiveFigure(value: places, since: lastHeard, unit: "cars still fit")
struct LiveFigure: View {
    let value: Int, since: Date, unit: String
    var size = 170.0
    @ScaledMetric(relativeTo: .largeTitle) private var scale = 1.0

    var body: some View {
        TimelineView(.periodic(from: .now, by: 5)) { t in
            let age = t.date.timeIntervalSince(since), old = age > 60
            VStack(alignment: .leading, spacing: 0) {
                Text(value.formatted()).font(.system(size: size * min(1.3, scale), weight: .heavy)).fontWidth(.compressed).monospacedDigit().contentTransition(.numericText(value: Double(value))).lineLimit(1).minimumScaleFactor(0.4).opacity(old ? 0.45 : 1)
                Text(unit).font(.title2.weight(.semibold))
                if old { Label("From \(Int(age / 60)) minutes ago. No signal.", systemImage: "wifi.slash").font(.headline).padding(.top, 8) }
            }
            .animation(.smooth, value: value).animation(.smooth, value: old).accessibilityElement(children: .combine).accessibilityAddTraits(.updatesFrequently)
        }
    }
}

// MARK: In use

struct J6Demo: View {
    @State private var places = Ask.state == "few" ? 3 : 27
    @State private var heard: Date = Ask.state == "old" ? .now - 260 : .now
    private var ground: Color { places < 5 ? Color(red: 0.96, green: 0.70, blue: 0.16) : Color(red: 0.05, green: 0.27, blue: 0.42) }
    var body: some View {
        let dark = places >= 5
        VStack(alignment: .leading, spacing: 16) {
            Text("The 10:15 ferry").font(.title2.weight(.semibold)); Spacer()
            LiveFigure(value: places, since: heard, unit: places == 1 ? "car still fits" : "cars still fit")
            Text(places == 0 ? "Full. The next one goes at 11:00." : places < 5 ? "If you are more than five minutes away, plan for the 11:00." : "You have time. The gate closes at 10:05.").font(.title3).fixedSize(horizontal: false, vertical: true)
            Spacer()
            HStack { Button("A car drives on") { heard = .now; places = max(0, places - 1) }; Button("One turns back") { heard = .now; places += 1 } }.buttonStyle(.glass).controlSize(.large)
        }
        .foregroundStyle(dark ? .white : .black).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).background(ground.ignoresSafeArea()).environment(\.colorScheme, dark ? .dark : .light)
        .animation(.smooth, value: dark).task { guard Ask.part == nil else { return }; while !Task.isCancelled { try? await Task.sleep(for: .seconds(2.2)); if places > 0, Int.random(in: 0...2) > 0 { places += Int.random(in: 0...6) == 0 ? 1 : -1; heard = .now } } }
    }
}
