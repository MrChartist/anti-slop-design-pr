import SwiftUI
import AVFoundation

// MARK: The part. Copy from here.

extension View {
    /// Shows one gesture, once. A pale fingertip does the movement on the real thing while a short line points at it. As soon as the person has done it themselves, or has closed it, it is gone for good.
    ///
    ///     Strings(onPluck: { plucked = true })
    ///         .showOnce("pluck", "Draw a finger across the strings", from: UnitPoint(x: 0.2, y: 0.5), to: UnitPoint(x: 0.8, y: 0.45), done: plucked)
    ///
    /// Touches go through it, so the first try already counts. With reduced motion only the line and the words are shown. VoiceOver reads the words; use one mark on a screen, never a tour.
    func showOnce(_ key: String, _ words: String, from: UnitPoint, to: UnitPoint, done: Bool) -> some View { modifier(ShowOnce(key: key, words: words, from: from, to: to, done: done)) }
}

private struct ShowOnce: ViewModifier {
    let words: String, from: UnitPoint, to: UnitPoint, done: Bool
    @AppStorage private var gone: Bool
    @Environment(\.accessibilityReduceMotion) private var calm

    init(key: String, words: String, from: UnitPoint, to: UnitPoint, done: Bool) { self.words = words; self.from = from; self.to = to; self.done = done; _gone = AppStorage(wrappedValue: false, "coach." + key) }

    func body(content: Content) -> some View {
        content
            .overlay { if !gone { GeometryReader { room in mark(room.size) }.transition(.opacity) } }
            .onChange(of: done) { _, now in if now { withAnimation(.easeOut(duration: 0.35)) { gone = true } } }
    }

    private func mark(_ size: CGSize) -> some View {
        let a = CGPoint(x: from.x * size.width, y: from.y * size.height), b = CGPoint(x: to.x * size.width, y: to.y * size.height), middle: Double = (a.x + b.x) / 2
        return ZStack(alignment: .topLeading) {
            CoachLine(a: a, b: b).stroke(.white.opacity(0.85), style: StrokeStyle(lineWidth: 2.5, lineCap: .round, lineJoin: .round, dash: [1, 8])).allowsHitTesting(false).accessibilityHidden(true)
            if !calm { finger(a, b).allowsHitTesting(false).accessibilityHidden(true) }
            HStack(alignment: .top, spacing: 8) {
                Text(words).font(.headline).fixedSize(horizontal: false, vertical: true).padding(.vertical, 12)
                Button("Do not show this again", systemImage: "xmark") { withAnimation(.easeOut(duration: 0.25)) { gone = true } }.labelStyle(.iconOnly).font(.footnote.weight(.bold)).buttonStyle(.plain).frame(width: 44, height: 44).contentShape(.rect)
            }
            .padding(.leading, 18).padding(.trailing, 4).padding(.top, 10)
            .glassEffect(.regular, in: CoachBubble()).frame(maxWidth: 300).position(x: middle, y: max(a.y, b.y) + 78)
        }
    }

    /// The fingertip lands, moves across, lifts, and waits before it shows it again.
    private func finger(_ a: CGPoint, _ b: CGPoint) -> some View {
        Circle().fill(.white.opacity(0.42)).overlay { Circle().strokeBorder(.white.opacity(0.9), lineWidth: 2) }.frame(width: 52, height: 52)
            .keyframeAnimator(initialValue: CoachTouch(), repeating: true) { view, t in
                view.scaleEffect(1.5 - 0.5 * t.press).opacity(t.press).position(x: a.x + (b.x - a.x) * t.way, y: a.y + (b.y - a.y) * t.way)
            } keyframes: { _ in
                KeyframeTrack(\.press) { CubicKeyframe(1, duration: 0.35); LinearKeyframe(1, duration: 1.45); CubicKeyframe(0, duration: 0.35); LinearKeyframe(0, duration: 0.85) }
                KeyframeTrack(\.way) { LinearKeyframe(0, duration: 0.5); CubicKeyframe(1, duration: 1.15); LinearKeyframe(1, duration: 1.35) }
            }
    }
}

nonisolated private struct CoachTouch { var press = 0.0; var way = 0.0 }

nonisolated private struct CoachLine: Shape {
    let a: CGPoint, b: CGPoint
    func path(in r: CGRect) -> Path {
        let turn: Double = atan2(b.y - a.y, b.x - a.x)
        return Path { p in p.move(to: a); p.addLine(to: b); for side in [2.5, -2.5] { p.move(to: b); p.addLine(to: CGPoint(x: b.x + cos(turn + side) * 14, y: b.y + sin(turn + side) * 14)) } }
    }
}

/// A rounded box with a point on its upper edge.
nonisolated private struct CoachBubble: Shape {
    func path(in r: CGRect) -> Path {
        let box = CGRect(x: r.minX, y: r.minY + 10, width: r.width, height: r.height - 10)
        let point = Path { p in p.move(to: CGPoint(x: r.midX - 13, y: box.minY + 1)); p.addQuadCurve(to: CGPoint(x: r.midX, y: r.minY), control: CGPoint(x: r.midX - 4, y: box.minY)); p.addQuadCurve(to: CGPoint(x: r.midX + 13, y: box.minY + 1), control: CGPoint(x: r.midX + 4, y: box.minY)); p.closeSubpath() }
        return Path(roundedRect: box, cornerRadius: min(24, box.height / 2)).union(point)
    }
}

// MARK: In use

/// The four open strings of a violin, to tune one's own by ear.
struct D7Demo: View {
    @State private var struck: [Int: Date] = [:]
    @State private var last: Int?
    @State private var moving = false
    @State private var count = 0
    @State private var before: Double?
    @State private var sound = D7Sound()
    @AppStorage("coach.pluck") private var known = false
    private let names = ["G", "D", "A", "E"]
    private let says = ["The lowest, close to the wall of the room", "A fifth above G", "The one an orchestra tunes to", "Thin and bright, turn the small screw"]

    init() { if Ask.part == "D7" { UserDefaults.standard.set(Ask.state != nil, forKey: "coach.pluck") } }

    var body: some View {
        VStack(spacing: 0) {
            GeometryReader { room in
                let grid = D7Neck(size: room.size)
                TimelineView(.animation(minimumInterval: 1 / 60, paused: !moving)) { moment in
                    Canvas { space, size in D7Neck(size: size).draw(space, ages: struck.mapValues { Ask.state == "played" ? 0.12 : moment.date.timeIntervalSince($0) }, last: last) }
                }
                .contentShape(.rect)
                .gesture(DragGesture(minimumDistance: 0).onChanged { drag in cross(drag.location, grid) }.onEnded { _ in before = nil })
                .accessibilityChildren { HStack { ForEach(names.indices, id: \.self) { i in Button("\(names[i]) string") { pluck(i) } } } }
            }
            .showOnce("pluck", "Draw a finger across the strings", from: UnitPoint(x: 0.17, y: 0.46), to: UnitPoint(x: 0.83, y: 0.42), done: count > 1)
            VStack(alignment: .leading, spacing: 4) {
                Text(last.map { "This is \(names[$0])" } ?? "Tune by ear").font(.largeTitle.bold()).tracking(-0.6).contentTransition(.opacity).accessibilityAddTraits(.isHeader)
                Text(last.map { says[$0] } ?? "Pluck a string here, then yours, and turn the peg until the two are one.").font(.title3).contentTransition(.opacity).frame(maxWidth: .infinity, minHeight: 58, alignment: .topLeading)
            }
            .fixedSize(horizontal: false, vertical: true).foregroundStyle(.white).padding(.horizontal, 24).padding(.top, 8).padding(.bottom, 16)
        }
        .background { D7Neck.varnish.ignoresSafeArea() }
        .toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar).preferredColorScheme(.dark)
        .toolbar { if known { ToolbarItem(placement: .topBarTrailing) { Button("Show me again how", systemImage: "hand.point.up.left") { count = 0; withAnimation { known = false } } } } }
        .sensoryFeedback(.impact(flexibility: .rigid, intensity: 0.7), trigger: count) { $1 > $0 }
        .task(id: count) { guard count > 0 else { return }; moving = true; try? await Task.sleep(for: .seconds(3)); if !Task.isCancelled { moving = false } }
        .task { if Ask.state == "played" { struck = [1: .now, 2: .now]; last = 2 } }
    }

    /// A string sounds when the finger passes over it, or lands on it.
    private func cross(_ at: CGPoint, _ neck: D7Neck) {
        let x: Double = at.x, v: Double = min(1, max(0, at.y / neck.size.height))
        for i in 0..<4 { let s = neck.x(i, v); if let b = before { if (b < s) != (x < s) { pluck(i) } } else if abs(x - s) < 20 { pluck(i) } }
        before = x
    }
    private func pluck(_ i: Int) { struck[i] = .now; withAnimation(.smooth(duration: 0.2)) { last = i }; count += 1; sound.pluck(i) }
}

/// The neck seen from the player's side: black wood, four strings from thick to thin, the bridge below.
nonisolated private struct D7Neck {
    let size: CGSize
    static let varnish = Color(red: 0.55, green: 0.20, blue: 0.05)
    func x(_ i: Int, _ v: Double) -> Double { let spread: Double = 0.105 + 0.055 * v; return size.width * (0.5 + (Double(i) - 1.5) * spread) }

    func draw(_ space: GraphicsContext, ages: [Int: Double], last: Int?) {
        let w: Double = size.width, h: Double = size.height
        let wood = Path { p in p.move(to: CGPoint(x: w * 0.27, y: 0)); p.addLine(to: CGPoint(x: w * 0.73, y: 0)); p.addLine(to: CGPoint(x: w * 0.79, y: h * 0.76)); p.addQuadCurve(to: CGPoint(x: w * 0.21, y: h * 0.76), control: CGPoint(x: w * 0.5, y: h * 0.79)); p.closeSubpath() }
        space.fill(wood, with: .color(Color(red: 0.075, green: 0.06, blue: 0.055)))
        let bridge = Path { p in p.move(to: CGPoint(x: w * 0.18, y: h * 0.945)); p.addQuadCurve(to: CGPoint(x: w * 0.82, y: h * 0.945), control: CGPoint(x: w * 0.5, y: h * 0.905)); p.addLine(to: CGPoint(x: w * 0.84, y: h * 0.965)); p.addQuadCurve(to: CGPoint(x: w * 0.16, y: h * 0.965), control: CGPoint(x: w * 0.5, y: h * 0.93)); p.closeSubpath() }
        space.fill(bridge, with: .color(Color(red: 0.90, green: 0.73, blue: 0.48)))
        let end = 0.935, thick = [4.6, 3.6, 2.7, 1.7]
        for i in 0..<4 {
            let age: Double = ages[i] ?? 99, wide: Double = 15 * exp(-1.9 * age), now: Double = wide * sin(age * 62)
            let ink = i == 3 ? Color(red: 0.98, green: 0.84, blue: 0.52) : Color(red: 0.86, green: 0.87, blue: 0.88)
            if wide > 0.4 { var blur = bow(i, wide, end); blur.addPath(bow(i, -wide, end)); space.stroke(bow(i, wide * 0.55, end), with: .color(ink.opacity(0.30)), lineWidth: thick[i]); space.stroke(bow(i, -wide * 0.55, end), with: .color(ink.opacity(0.30)), lineWidth: thick[i]); space.stroke(blur, with: .color(ink.opacity(0.45)), lineWidth: 1) }
            space.stroke(bow(i, wide > 0.4 ? now : 0, end), with: .color(ink), lineWidth: thick[i])
        }
    }
    /// A string that is pushed out in its middle.
    private func bow(_ i: Int, _ out: Double, _ end: Double) -> Path {
        Path { p in
            p.move(to: CGPoint(x: x(i, 0), y: 0))
            for n in 1...40 { let u: Double = Double(n) / 40, v: Double = u * end; p.addLine(to: CGPoint(x: x(i, v) + sin(u * .pi) * out, y: v * size.height)) }
        }
    }
}

/// Four plucked strings, worked out once each at their exact pitch: seven overtones, the high ones die away first.
private final class D7Sound {
    private let engine = AVAudioEngine()
    private var players: [AVAudioPlayerNode] = []
    private var tones: [Int: AVAudioPCMBuffer] = [:]
    private let pitch = [196.0, 293.66, 440.0, 659.26]

    func pluck(_ i: Int) {
        guard let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1) else { return }
        if players.isEmpty {
            for _ in pitch { let one = AVAudioPlayerNode(); engine.attach(one); engine.connect(one, to: engine.mainMixerNode, format: format); players.append(one) }
            try? AVAudioSession.sharedInstance().setCategory(.ambient)
        }
        if !engine.isRunning { try? engine.start() }
        guard engine.isRunning, let tone = tones[i] ?? make(pitch[i], format) else { return }
        tones[i] = tone; players[i].scheduleBuffer(tone, at: nil, options: .interrupts); players[i].play()
    }
    private func make(_ hertz: Double, _ format: AVAudioFormat) -> AVAudioPCMBuffer? {
        let count = 88200
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(count)), let out = buffer.floatChannelData?[0] else { return nil }
        buffer.frameLength = AVAudioFrameCount(count)
        for n in 0..<count {
            let t: Double = Double(n) / 44100, turn: Double = 2 * .pi * hertz * t
            var v = 0.0
            for k in 1...7 { let over = Double(k); v += sin(turn * over) * exp(-t * (1.4 + 0.9 * over)) / over }
            let rise: Double = min(1, t * 300), fall: Double = min(1, Double(count - n) / 8000)
            out[n] = Float(v * rise * fall * 0.28)
        }
        return buffer
    }
}
