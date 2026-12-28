import SwiftUI

// MARK: The part. Copy from here.

/// A from and a to, as a window laid over a picture of the whole. Pull an end to change it, push the middle to move the window as it is.
///
///     WindowRange(from: $from, to: $to, in: 6...22, step: 0.5, least: 1, says: { hour($0) }) { SkyStrip() }
///         .frame(height: 220)
///
/// What lies behind should be the thing itself: a day, a recording, a year of prices. VoiceOver finds three things: the start, the end and the whole, each going up and down by one step.
struct WindowRange<Ground: View>: View {
    @Binding var from: Double
    @Binding var to: Double
    let all: ClosedRange<Double>, step: Double, least: Double
    let says: (Double) -> String
    let ground: Ground
    @State private var held: (part: Hold, from: Double, to: Double)?
    @Environment(\.accessibilityReduceMotion) private var calm
    nonisolated enum Hold { case start, middle, end }

    init(from: Binding<Double>, to: Binding<Double>, in all: ClosedRange<Double>, step: Double, least: Double, says: @escaping (Double) -> String, @ViewBuilder ground: () -> Ground) {
        _from = from; _to = to; self.all = all; self.step = step; self.least = least; self.says = says; self.ground = ground()
    }

    var body: some View {
        GeometryReader { room in
            let w = room.size.width, one = w / (all.upperBound - all.lowerBound), left = (from - all.lowerBound) * one, right = (to - all.lowerBound) * one
            ZStack(alignment: .topLeading) {
                ground.frame(width: w, height: room.size.height).accessibilityHidden(true)
                Color.black.opacity(0.58).frame(width: max(0, left)); Color.black.opacity(0.58).frame(width: max(0, w - right)).offset(x: right)
                RoundedRectangle(cornerRadius: 14).strokeBorder(.white, lineWidth: held?.part == .middle ? 5 : 3).frame(width: max(20, right - left)).offset(x: left)
                    .contentShape(.rect).gesture(pull(.middle, one)).accessibilityElement().accessibilityLabel("The whole time").accessibilityValue("\(says(from)) to \(says(to))").accessibilityAdjustableAction { nudge(.middle, $0) }
                grip(.start).offset(x: left - 22).gesture(pull(.start, one)).accessibilityLabel("From").accessibilityValue(says(from)).accessibilityAdjustableAction { nudge(.start, $0) }
                grip(.end).offset(x: right - 22).gesture(pull(.end, one)).accessibilityLabel("Until").accessibilityValue(says(to)).accessibilityAdjustableAction { nudge(.end, $0) }
            }
            .clipped()
        }
        .animation(calm ? nil : .snappy(duration: 0.16), value: from).animation(calm ? nil : .snappy(duration: 0.16), value: to)
        .sensoryFeedback(.selection, trigger: from).sensoryFeedback(.selection, trigger: to).sensoryFeedback(.impact(flexibility: .rigid), trigger: to - from == least) { $1 }
    }

    private func grip(_ part: Hold) -> some View {
        Capsule().fill(.white).frame(width: held?.part == part ? 16 : 12, height: 64).overlay { Capsule().fill(.black.opacity(0.35)).frame(width: 2, height: 24) }.frame(width: 44).frame(maxHeight: .infinity).contentShape(.rect).accessibilityElement()
    }
    private func pull(_ part: Hold, _ one: Double) -> some Gesture {
        DragGesture(minimumDistance: 1, coordinateSpace: .global).onChanged { finger in
            let start = held ?? (part, from, to); if held == nil { held = start }
            move(part, start.from, start.to, by: (finger.translation.width / one / step).rounded() * step)
        }.onEnded { _ in withAnimation(calm ? nil : .snappy) { held = nil } }
    }
    private func nudge(_ part: Hold, _ way: AccessibilityAdjustmentDirection) { move(part, from, to, by: way == .increment ? step : -step) }
    private func move(_ part: Hold, _ a: Double, _ b: Double, by: Double) {
        switch part {
        case .start: from = min(b - least, max(all.lowerBound, a + by))
        case .end: to = max(a + least, min(all.upperBound, b + by))
        case .middle: let far = min(all.upperBound - b, max(all.lowerBound - a, by)); from = a + far; to = b + far
        }
    }
}

// MARK: In use

/// The chimney sweep needs somebody at home. The strip is the real light of a day in March.
struct H3Demo: View {
    @State private var from = Ask.state == "short" ? 9.0 : 14.0
    @State private var to = Ask.state == "short" ? 10.0 : 18.0
    @State private var told = false
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                Text("The sweep comes on Tuesday").font(.title3).fixedSize(horizontal: false, vertical: true)
                Text("Someone is home from \(clock(from)) to \(clock(to))").font(.largeTitle.bold()).tracking(-0.6).monospacedDigit().contentTransition(calm ? .opacity : .numericText()).fixedSize(horizontal: false, vertical: true).animation(calm ? nil : .snappy, value: from + to * 100)
            }
            .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 24).padding(.vertical, 18)
            WindowRange(from: $from, to: $to, in: 6...22, step: 0.5, least: 1, says: clock) { H3Sky() }.frame(height: 270)
            HStack { ForEach([6.0, 10, 14, 18, 22], id: \.self) { h in Text(clock(h)); if h < 22 { Spacer() } } }.font(.footnote).monospacedDigit().foregroundStyle(.secondary).padding(.horizontal, 10).dynamicTypeSize(...DynamicTypeSize.accessibility1).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 16) {
                Text(to - from <= 1 ? "One hour is the shortest. The sweep walks from roof to roof." : to - from >= 6 ? "Thank you, that is a long time. We ring half an hour before." : "We ring half an hour before.").font(.body).fixedSize(horizontal: false, vertical: true)
                Button { told = true } label: { Text(told ? "Noted in this sample" : "Tell the sweep").font(.headline).frame(maxWidth: .infinity, minHeight: 34) }.buttonStyle(.glassProminent).controlSize(.large).disabled(told)
            }
            .frame(maxWidth: .infinity, alignment: .leading).padding(24)
        }
        .background(Color(.systemBackground)).tint(Color(red: 0.78, green: 0.27, blue: 0.10)).onChange(of: from) { told = false }.onChange(of: to) { told = false }.navigationTitle("The sweep").toolbarTitleDisplayMode(.inline)
    }
    private func clock(_ h: Double) -> String { (Calendar.current.startOfDay(for: currentTime()) + h * 3600).formatted(date: .omitted, time: .shortened) }
}

/// The colours of the sky from six to ten, and the way of the sun over it.
private struct H3Sky: View {
    private static let hours: [(Double, Double, Double, Double)] = [(0, 0.10, 0.15, 0.30), (0.05, 0.42, 0.36, 0.48), (0.10, 0.96, 0.66, 0.46), (0.20, 0.72, 0.85, 0.94), (0.45, 0.36, 0.66, 0.92), (0.65, 0.60, 0.79, 0.92), (0.76, 0.98, 0.74, 0.40), (0.82, 0.78, 0.38, 0.38), (0.90, 0.17, 0.18, 0.36), (1, 0.05, 0.07, 0.17)]
    private static let light = hours.map { Gradient.Stop(color: Color(red: $0.1, green: $0.2, blue: $0.3), location: $0.0) }
    var body: some View {
        Rectangle().fill(LinearGradient(stops: H3Sky.light, startPoint: .leading, endPoint: .trailing)).overlay {
            Canvas { space, size in
                func sun(_ t: Double) -> CGPoint { CGPoint(x: size.width * t, y: size.height * (0.92 - 0.74 * sin((t - 0.06) / 0.74 * .pi))) }
                var way = Path(); way.move(to: sun(0)); for i in 1...80 { way.addLine(to: sun(Double(i) / 80)) }
                space.stroke(way, with: .color(.white.opacity(0.75)), style: StrokeStyle(lineWidth: 1.5, dash: [2, 6]))
                for i in 1...4 { let p = sun(0.06 + 0.148 * Double(i)), r = 9.0; space.fill(Path(ellipseIn: CGRect(x: p.x - r, y: p.y - r, width: 2 * r, height: 2 * r)), with: .color(Color(red: 1, green: 0.97, blue: 0.84))) }
            }
        }
    }
}
