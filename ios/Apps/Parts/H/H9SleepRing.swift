import SwiftUI

// MARK: The part. Copy from here.

/// A day as a ring, with midnight at the bottom, and sleep as a quilt that hangs in it. Pull either end, or take the quilt itself and move the whole night.
///
///     SleepRing(from: $asleep, to: $awake, sunrise: 482, sunset: 1012)      // all in minutes since midnight
///
/// The ring wears the light of the day, by the real sunrise and sunset you give it. Ends stop at every quarter of an hour, and the hand feels it.
/// VoiceOver finds two values, "Asleep" and "Awake", each going up and down by a quarter of an hour. Nothing moves by itself.
struct SleepRing: View {
    @Binding var from: Int
    @Binding var to: Int
    var sunrise = 420, sunset = 1140
    var quilt = Color(red: 0.70, green: 0.16, blue: 0.14)
    @State private var held: (part: Hold, from: Int, to: Int, at: Double)?
    @Environment(\.accessibilityReduceMotion) private var calm
    nonisolated enum Hold { case start, whole, end }
    static let thick = 54.0

    var body: some View {
        GeometryReader { room in
            let r = min(room.size.width, room.size.height) / 2 - SleepRing.thick / 2, middle = CGPoint(x: room.size.width / 2, y: room.size.height / 2), long = (to - from + 1440) % 1440
            ZStack {
                Circle().stroke(AngularGradient(stops: sky, center: .center, angle: .degrees(90)), lineWidth: SleepRing.thick).frame(width: r * 2, height: r * 2).position(middle)
                Canvas { space, _ in for h in 0..<24 { let a = SleepRing.angle(h * 60), big = h % 6 == 0, x = cos(a), y = sin(a), near = r - SleepRing.thick / 2 - 14, far = near + (big ? 9 : 5); space.stroke(Path { $0.move(to: CGPoint(x: middle.x + x * near, y: middle.y + y * near)); $0.addLine(to: CGPoint(x: middle.x + x * far, y: middle.y + y * far)) }, with: .color(.primary.opacity(big ? 0.9 : 0.4)), lineWidth: big ? 2.5 : 1.5) } }
                QuiltArc(start: Double(from), long: Double(long), r: r).stroke(quilt, style: StrokeStyle(lineWidth: SleepRing.thick - 6, lineCap: .round))
                ForEach([-14.0, 0, 14], id: \.self) { off in QuiltArc(start: Double(from), long: Double(long), r: r + off).stroke(.white.opacity(0.55), style: StrokeStyle(lineWidth: 1.6, lineCap: .round, dash: [7, 7], dashPhase: off == 0 ? 7 : 0)) }
                knob("moon.zzz.fill", from, r, middle).accessibilityLabel("Asleep").accessibilityValue(SleepRing.clock(from)).accessibilityAdjustableAction { way in from = SleepRing.round(from + (way == .increment ? 15 : -15)) }
                knob("alarm.fill", to, r, middle).accessibilityLabel("Awake").accessibilityValue(SleepRing.clock(to)).accessibilityAdjustableAction { way in to = SleepRing.round(to + (way == .increment ? 15 : -15)) }
            }
            .contentShape(Circle().inset(by: -8)).highPriorityGesture(DragGesture(minimumDistance: 0).onChanged { pull($0, middle, r) }.onEnded { _ in held = nil })
        }
        .aspectRatio(1, contentMode: .fit).sensoryFeedback(.selection, trigger: from).sensoryFeedback(.selection, trigger: to)
    }

    private func knob(_ symbol: String, _ at: Int, _ r: Double, _ middle: CGPoint) -> some View {
        let a = SleepRing.angle(at)
        return Image(systemName: symbol).font(.system(size: 19, weight: .bold)).foregroundStyle(quilt).frame(width: 40, height: 40).background(.white, in: .circle).position(x: middle.x + cos(a) * r, y: middle.y + sin(a) * r).accessibilityElement()
    }

    private func pull(_ finger: DragGesture.Value, _ middle: CGPoint, _ r: Double) {
        func minutes(_ p: CGPoint) -> Double { ((atan2(p.y - middle.y, p.x - middle.x) * 180 / .pi - 90 + 720).truncatingRemainder(dividingBy: 360)) * 4 }
        if held == nil {
            let p = finger.startLocation, m = minutes(p); guard abs(hypot(p.x - middle.x, p.y - middle.y) - r) < 44 else { return }
            func away(_ x: Int) -> Double { let d = abs(m - Double(x)); return min(d, 1440 - d) }
            if min(away(from), away(to)) < 50 { held = (away(from) < away(to) ? .start : .end, from, to, m) } else if (Int(m) - from + 1440) % 1440 < (to - from + 1440) % 1440 { held = (.whole, from, to, m) } else { return }
        }
        guard let held else { return }
        let by = Int(minutes(finger.location) - held.at), a = SleepRing.round(held.from + by), b = SleepRing.round(held.to + by)
        switch held.part {
        case .start: if (to - a + 1440) % 1440 >= 60 { from = a }
        case .end: if (b - from + 1440) % 1440 >= 60 { to = b }
        case .whole: from = a; to = SleepRing.round(a + (held.to - held.from + 1440) % 1440)
        }
    }

    private var sky: [Gradient.Stop] {
        let up = Double(sunrise) / 1440, down = Double(sunset) / 1440, night = Color(red: 0.08, green: 0.10, blue: 0.22), rose = Color(red: 0.96, green: 0.58, blue: 0.42), day = Color(red: 0.52, green: 0.78, blue: 0.96)
        return [.init(color: night, location: 0), .init(color: night, location: up - 0.07), .init(color: rose, location: up), .init(color: day, location: up + 0.07), .init(color: day, location: down - 0.08), .init(color: rose, location: down), .init(color: night, location: down + 0.07), .init(color: night, location: 1)]
    }
    nonisolated static func angle(_ minutes: Int) -> Double { (90 + Double(minutes) / 4) * .pi / 180 }
    nonisolated static func round(_ minutes: Int) -> Int { ((minutes + 2887) / 15 * 15) % 1440 }
    static func clock(_ minutes: Int) -> String { (Calendar.current.startOfDay(for: Date(timeIntervalSince1970: 1_780_000_000)) + Double(minutes) * 60).formatted(date: .omitted, time: .shortened) }
}

nonisolated struct QuiltArc: Shape {
    var start: Double, long: Double, r: Double
    func path(in room: CGRect) -> Path { Path { $0.addArc(center: CGPoint(x: room.midX, y: room.midY), radius: r, startAngle: .degrees(90 + start / 4), endAngle: .degrees(90 + (start + long) / 4), clockwise: false) } }
}

// MARK: In use

/// Setting the night before a normal working day in winter.
struct H9Demo: View {
    @State private var from = Ask.state == "short" ? 45 : 1365
    @State private var to = Ask.state == "short" ? 345 : 420
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm
    private let sunrise = 482, sunset = 1012

    var body: some View {
        let long = (to - from + 1440) % 1440, dark = scheme == .dark
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Text("Tonight").font(.largeTitle.bold()).tracking(-0.6).accessibilityAddTraits(.isHeader)
                SleepRing(from: $from, to: $to, sunrise: sunrise, sunset: sunset).overlay {
                    VStack(spacing: 0) {
                        Text("\(long / 60) h\(long % 60 == 0 ? "" : " \(long % 60) min")").font(.largeTitle.bold()).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth: 186).contentTransition(calm ? .opacity : .numericText(value: Double(long)))
                        Text(long < 360 ? "a short night" : long > 570 ? "a long night" : "a good night").font(.body)
                    }
                    .animation(calm ? nil : .snappy(duration: 0.2), value: long).dynamicTypeSize(...DynamicTypeSize.accessibility1).allowsHitTesting(false).accessibilityElement(children: .combine)
                }
                VStack(spacing: 0) {
                    line("Asleep", $from); Divider(); line("Awake", $to)
                }
                Text(to < sunrise ? "It gets light at \(SleepRing.clock(sunrise)), \(sunrise - to) minutes after you wake." : "It is light when you wake.").font(.body).fixedSize(horizontal: false, vertical: true)
            }
            .padding(24)
        }
        .toolbar { Button("As every weekday", systemImage: "arrow.counterclockwise") { from = 1365; to = 420 } }
        .background(dark ? Color(red: 0.13, green: 0.10, blue: 0.11) : Color(red: 0.96, green: 0.82, blue: 0.76)).tint(dark ? Color(red: 1, green: 0.62, blue: 0.54) : Color(red: 0.62, green: 0.13, blue: 0.11))
    }

    private func line(_ name: String, _ minutes: Binding<Int>) -> some View {
        let zero = Calendar.current.startOfDay(for: currentTime())
        return DatePicker(name, selection: Binding { zero + Double(minutes.wrappedValue) * 60 } set: { let c = Calendar.current.dateComponents([.hour, .minute], from: $0); minutes.wrappedValue = (c.hour ?? 0) * 60 + (c.minute ?? 0) }, displayedComponents: .hourAndMinute).font(.title3).frame(minHeight: 54)
    }
}
