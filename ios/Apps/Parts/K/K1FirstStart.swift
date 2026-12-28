import AVFoundation
import SwiftUI

// MARK: The part. Copy from here.

/// A string that can be plucked: it swings where the finger let go and comes to rest. Used here as a first screen that needs no explaining.
struct PluckString: View {
    let thick: Double
    let pluck: () -> Void
    @State private var since: Date?
    @State private var at = 0.5
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        TimelineView(.animation(paused: since == nil)) { t in
            let age = since.map { t.date.timeIntervalSince($0) } ?? 9, swing = calm ? 0 : 9 * exp(-age * 2.4) * sin(age * 74), place = at, wide = thick
            Canvas { space, size in
                var p = Path(); let x = size.width / 2; p.move(to: CGPoint(x: x, y: 0)); p.addQuadCurve(to: CGPoint(x: x, y: size.height), control: CGPoint(x: x + swing * 2, y: size.height * place))
                space.stroke(p, with: .color(.black.opacity(0.35)), lineWidth: wide + 2); space.stroke(p, with: .color(Color(red: 0.97, green: 0.92, blue: 0.80)), lineWidth: wide)
            }
            .onChange(of: age > 2.4) { _, still in if still { since = nil } }
        }
        .contentShape(.rect)
        .gesture(DragGesture(minimumDistance: 0).onChanged { g in if since == nil || Date.now.timeIntervalSince(since ?? .distantPast) > 0.18 { at = min(0.9, max(0.1, g.location.y / 420)); since = .now; pluck() } })
        .accessibilityElement().accessibilityAddTraits(.isButton).accessibilityAction { since = .now; pluck() }
    }
}

/// One plucked note, worked out and not recorded.
@MainActor final class PluckSound {
    private let engine = AVAudioEngine(), player = AVAudioPlayerNode()
    private let format = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)
    func play(_ tone: Double) {
        guard let format else { return }
        if !engine.isRunning { if player.engine == nil { engine.attach(player); engine.connect(player, to: engine.mainMixerNode, format: format) }; try? AVAudioSession.sharedInstance().setCategory(.ambient); guard (try? engine.start()) != nil else { return } }
        let n = 66150, period = Int(44100 / tone); guard period > 1, let b = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(n)), let out = b.floatChannelData?[0] else { return }
        b.frameLength = AVAudioFrameCount(n); var ring = (0..<period).map { _ in Float.random(in: -0.5...0.5) }; for i in 0..<n { let j = i % period, k = (j + 1) % period; out[i] = ring[j] * 0.6; ring[j] = (ring[j] + ring[k]) * 0.4985 }
        player.scheduleBuffer(b, at: nil, options: .interrupts); player.play()
    }
}

// MARK: In use

/// An app that tunes a violin starts with the violin.
struct K1Demo: View {
    @State private var played: Set<Int> = Ask.state == "played" ? [0, 1, 2, 3] : []
    @State private var sound = PluckSound()
    @State private var knocks = 0
    private let names = ["G", "D", "A", "E"], tones = [196.0, 293.7, 440, 659.3]
    var body: some View {
        ZStack(alignment: .bottom) {
            Color(red: 0.13, green: 0.07, blue: 0.05).ignoresSafeArea()
            GeometryReader { room in Photo("violin.webp").scaledToFill().frame(width: room.size.width * 2.3).position(x: room.size.width / 2, y: room.size.height * 0.50) }.ignoresSafeArea().accessibilityHidden(true).overlay { LinearGradient(colors: [.black.opacity(0.1), .black.opacity(0.2), .black.opacity(0.88)], startPoint: .top, endPoint: .bottom).ignoresSafeArea() }
            HStack(spacing: 0) { ForEach(0..<4) { i in PluckString(thick: 5.5 - Double(i) * 1.2) { played.insert(i); knocks += 1; sound.play(tones[i]) }.frame(width: 58).accessibilityLabel("\(names[i]) string") } }.ignoresSafeArea(edges: .top).padding(.bottom, 230)
            VStack(alignment: .leading, spacing: 10) {
                Text(played.isEmpty ? "Pluck a string" : played.count < 4 ? "And the others" : "They are in tune. Is yours?").font(.largeTitle.bold()).tracking(-0.6).contentTransition(.opacity)
                Text(played.count < 4 ? "This one sounds the way yours will." : "Play yours beside the phone. It listens, and says which way to turn the peg.").font(.title3).fixedSize(horizontal: false, vertical: true)
                Button {} label: { Text("Tune mine").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(Color(red: 0.80, green: 0.42, blue: 0.14)).controlSize(.extraLarge).padding(.top, 8)
            }
            .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, alignment: .leading)
        }
        .environment(\.colorScheme, .dark).animation(.smooth, value: played).sensoryFeedback(.impact(flexibility: .rigid, intensity: 0.7), trigger: knocks)
    }
}
