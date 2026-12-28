import AVFoundation
import Synchronization

/// What the hand asks for, read by the audio thread: which two stations, how much of each, how much noise between them, how loud.
nonisolated struct Wish: Sendable { var a = 0, b = 0, share = 0.0, noise = 0.0, loud = 0.0 }

/// Makes the sound sample by sample. No recordings, so nothing to download and nothing that runs out.
nonisolated final class Maker: Sendable {
    let wish = Mutex(Wish())

    /// State of the sound itself. Only the audio thread touches it.
    private struct Tape { var n = 0.0, seed: UInt64 = 88172645463325252, low = [Double](repeating: 0, count: 8), drop = 0.0, dropHigh = 0.0, now = Wish(), phase = [Double](repeating: 0, count: 8) }

    func node(_ rate: Double) -> AVAudioSourceNode {
        let tape = UnsafeMutablePointer<Tape>.allocate(capacity: 1); tape.initialize(to: Tape())
        nonisolated(unsafe) let t = tape
        return AVAudioSourceNode(format: AVAudioFormat(standardFormatWithSampleRate: rate, channels: 1)!) { @Sendable [self] _, _, count, list in
            if let new = wish.withLockIfAvailable({ $0 }) { t.pointee.now.a = new.a; t.pointee.now.b = new.b; target = (new.share, new.noise, new.loud) }
            let out = UnsafeMutableAudioBufferListPointer(list)
            for i in 0..<Int(count) {
                // glide to what was asked for, so that nothing clicks
                t.pointee.now.share += (target.0 - t.pointee.now.share) * 0.0006; t.pointee.now.noise += (target.1 - t.pointee.now.noise) * 0.0006; t.pointee.now.loud += (target.2 - t.pointee.now.loud) * 0.00025
                let w = t.pointee.now, white = Maker.white(&t.pointee.seed), s = t.pointee.n / rate
                var v = (1 - w.share) * Maker.voice(w.a, s, white, rate, &t.pointee) + w.share * (w.b == w.a ? 0 : Maker.voice(w.b, s, white, rate, &t.pointee))
                v = v * (1 - w.noise) + white * 0.10 * w.noise
                t.pointee.n += 1
                let sample = Float(tanh(v * w.loud))
                for buffer in out { buffer.mData?.assumingMemoryBound(to: Float.self)[i] = sample }
            }
            return noErr
        }
    }

    private var target: (Double, Double, Double) {
        get { goal.withLock { $0 } }
        set { goal.withLock { $0 = newValue } }
    }
    private let goal = Mutex((0.0, 0.0, 0.0))

    private static func white(_ x: inout UInt64) -> Double { x ^= x << 13; x ^= x >> 7; x ^= x << 17; return Double(x % 2_000_001) / 1_000_000 - 1 }

    private static func voice(_ which: Int, _ s: Double, _ white: Double, _ rate: Double, _ t: inout Tape) -> Double {
        func soft(_ i: Int, _ cut: Double) -> Double { t.low[i] += (white - t.low[i]) * cut; return t.low[i] }
        switch which {
        case 0: // rain: hiss, and single drops that ring on the tin
            if Int(t.n) % 240 == 0, abs(white) > 0.55 { t.drop = abs(white); t.dropHigh = 900 + 1500 * abs(sin(t.n)) }
            t.drop *= 0.9975
            return (white - soft(0, 0.25)) * 0.09 * (0.75 + 0.25 * sin(s * 0.11)) + sin(s * t.dropHigh * 6.283) * t.drop * 0.10
        case 1: // chord: five notes, each a hair away from true
            let notes = [110.0, 164.9, 220.4, 277.1, 329.8]
            var v = 0.0
            for i in 0..<5 { t.phase[i] += notes[i] / rate; if t.phase[i] > 1 { t.phase[i] -= 1 }; let x = t.phase[i] * 6.283; v += (sin(x) + 0.35 * sin(2 * x) + 0.12 * sin(3 * x)) * (0.5 + 0.5 * sin(s * (0.05 + 0.013 * Double(i)) + Double(i))) }
            return v * 0.085
        case 2: // sea: a wave rises quickly and runs back slowly
            let turn = (s / 8.5).truncatingRemainder(dividingBy: 1), wave = turn < 0.28 ? turn / 0.28 : pow(1 - (turn - 0.28) / 0.72, 2)
            return soft(1, 0.02 + 0.12 * wave) * (0.25 + 1.1 * wave) * 0.7
        case 3: // train: low rumble and two pairs of wheels over each joint
            let beat = (s / 1.28).truncatingRemainder(dividingBy: 1)
            var knock = 0.0
            for (at, much) in [(0.0, 1.0), (0.11, 0.8), (0.5, 0.45), (0.61, 0.35)] where beat >= at { knock += much * exp(-(beat - at) * 46) }
            return soft(2, 0.012) * 1.5 + soft(3, 0.10) * knock * 1.7
        case 4: // crickets: three of them, never quite together
            var v = 0.0
            for (i, high) in [4150.0, 4480.0, 3890.0].enumerated() { let beat = (s * (2.1 + 0.17 * Double(i)) + 0.3 * Double(i)).truncatingRemainder(dividingBy: 1), chirp = beat < 0.36 ? pow(sin(beat / 0.36 * 9.42478), 2) : 0; v += sin(s * high * 6.283) * chirp * [0.05, 0.03, 0.022][i] }
            return v * 2.2 + soft(4, 0.03) * 0.16
        default: // wind: noise pushed through a slow whistle, a line that knocks on the mast
            let gust = 0.5 + 0.5 * sin(s * 0.23) * sin(s * 0.071 + 1), beat = (s * (0.7 + 0.5 * gust)).truncatingRemainder(dividingBy: 1)
            return soft(5, 0.012 + 0.05 * gust) * (0.4 + 1.1 * gust) + sin(s * 1310 * 6.283) * exp(-beat * 22) * 0.035 * gust
        }
    }
}
