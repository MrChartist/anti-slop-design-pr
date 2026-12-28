import SwiftUI
import WidgetKit

/// The sea at one beach, worked out and not looked up: enough for a sample, not for going out.
nonisolated enum SeaLevel {
    static func metres(_ t: Date) -> Double { let h = t.timeIntervalSinceReferenceDate / 3600; return 2.7 + 1.75 * cos(2 * .pi * (h - 3.1) / 12.42) + 0.35 * cos(2 * .pi * (h - 7) / 12) }
    /// The next turns of the tide: when, how high, and whether it is high water.
    static func turns(after t: Date, count: Int) -> [(at: Date, metres: Double, high: Bool)] {
        var out: [(at: Date, metres: Double, high: Bool)] = [], a = metres(t - 300), b = metres(t), x = t
        while out.count < count { let c = metres(x + 300); if (b > a) != (c > b) { out.append((x, b, b > a)) }; a = b; b = c; x += 300 }
        return out
    }
}

nonisolated extension Date { var hourMinute: String { formatted(date: .omitted, time: .shortened) } }

/// The day as a line of water. Used by three sizes and by the Lock Screen.
struct TideLine: View {
    let now: Date
    var hours = 14.0
    var ink = Color.white
    var body: some View {
        Canvas { space, size in
            let start = now - 2.5 * 3600
            func p(_ x: Double) -> CGPoint { CGPoint(x: x, y: size.height * (1 - (SeaLevel.metres(start + x / size.width * hours * 3600) - 0.3) / 4.9)) }
            var line = Path(); line.move(to: p(0)); for x in stride(from: 2.0, through: size.width, by: 2) { line.addLine(to: p(x)) }
            var water = line; water.addLine(to: CGPoint(x: size.width, y: size.height)); water.addLine(to: CGPoint(x: 0, y: size.height)); water.closeSubpath()
            space.fill(water, with: .color(ink.opacity(0.22))); space.stroke(line, with: .color(ink), lineWidth: 2)
            let here = p(size.width * 2.5 / hours); space.fill(Path(ellipseIn: CGRect(x: here.x - 5, y: here.y - 5, width: 10, height: 10)), with: .color(ink))
        }
        .accessibilityHidden(true)
    }
}

/// The small widget is a glass of the sea: the water in it stands as high as it does at the beach.
struct TideSmall: View {
    let now: Date
    var body: some View {
        let next = SeaLevel.turns(after: now, count: 1)[0]
        VStack(alignment: .leading, spacing: 0) {
            Text(next.high ? "Rising" : "Falling").font(.subheadline.weight(.semibold))
            Spacer(minLength: 0)
            Text(next.at.hourMinute).font(.system(.largeTitle, weight: .bold)).fontWidth(.condensed).monospacedDigit().minimumScaleFactor(0.7).lineLimit(1).widgetAccentable()
            Text(next.high ? "High water" : "Low water").font(.subheadline.weight(.semibold))
        }
        .foregroundStyle(.white).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .accessibilityElement(children: .ignore).accessibilityLabel("\(next.high ? "High" : "Low") water at \(next.at.hourMinute)")
    }
}

struct TideMedium: View {
    let now: Date
    var body: some View {
        let next = SeaLevel.turns(after: now, count: 2)
        VStack(alignment: .leading, spacing: 6) {
            HStack(alignment: .firstTextBaseline) { Text("\(next[0].high ? "High" : "Low") water \(next[0].at.hourMinute)").font(.title3.bold()).widgetAccentable(); Spacer(); Text("\(next[0].metres.formatted(.number.precision(.fractionLength(1)))) m").font(.title3).monospacedDigit() }
            TideLine(now: now)
            Text("Then \(next[1].high ? "high" : "low") at \(next[1].at.hourMinute)").font(.subheadline)
        }
        .foregroundStyle(.white)
    }
}

struct TideLarge: View {
    let now: Date
    var body: some View {
        let next = SeaLevel.turns(after: now, count: 4), wide = next[0].high ? "The beach is getting smaller" : "The beach is getting wider"
        VStack(alignment: .leading, spacing: 12) {
            Text(wide).font(.title.bold()).tightLines(0.10).widgetAccentable()
            TideLine(now: now, hours: 25)
            Grid(alignment: .leading, verticalSpacing: 7) { ForEach(next, id: \.at) { t in GridRow { Text(t.high ? "High" : "Low").fontWeight(.semibold); Text(t.at.hourMinute).monospacedDigit(); Text("\(t.metres.formatted(.number.precision(.fractionLength(1)))) m").monospacedDigit().frame(maxWidth: .infinity, alignment: .trailing) } } }
        }
        .foregroundStyle(.white)
    }
}

/// What lies behind a tide widget: water up to where it stands now.
struct TideGround: View {
    let now: Date
    var body: some View {
        GeometryReader { room in
            let level = (SeaLevel.metres(now) - 0.3) / 4.9
            ZStack(alignment: .bottom) { Color(red: 0.36, green: 0.30, blue: 0.22); Color(red: 0.02, green: 0.33, blue: 0.40).frame(height: room.size.height * level).overlay(alignment: .top) { Rectangle().fill(.white.opacity(0.75)).frame(height: 2) } }
        }
    }
}

/// Lock Screen, three shapes. The system takes their colour away, so they only have form and weight to speak with.
struct TideRound: View {
    let now: Date
    var body: some View {
        let next = SeaLevel.turns(after: now, count: 1)[0]
        Gauge(value: SeaLevel.metres(now), in: 0.3...5.2) { Image(systemName: next.high ? "arrow.up" : "arrow.down") } currentValueLabel: { Text(SeaLevel.metres(now).formatted(.number.precision(.fractionLength(1)))) }.gaugeStyle(.accessoryCircular)
            .accessibilityLabel("The sea stands at \(SeaLevel.metres(now).formatted(.number.precision(.fractionLength(1)))) metres and is \(next.high ? "rising" : "falling")")
    }
}
struct TideWide: View {
    let now: Date
    var body: some View { let next = SeaLevel.turns(after: now, count: 1)[0]; VStack(alignment: .leading, spacing: 2) { Text("\(next.high ? "High" : "Low") water \(next.at.hourMinute)").font(.headline).widgetAccentable(); TideLine(now: now, ink: .primary) }.frame(maxWidth: .infinity, alignment: .leading) }
}
struct TideWord: View {
    let now: Date
    var body: some View { let next = SeaLevel.turns(after: now, count: 1)[0]; Label("\(next.high ? "High" : "Low") water \(next.at.hourMinute)", systemImage: next.high ? "water.waves.and.arrow.trianglehead.up" : "water.waves.and.arrow.trianglehead.down") }
}
