import SwiftUI
import AVFoundation
import MediaPlayer

@Observable final class Radio {
    /// Where the needle stands. Whole numbers are stations, everything between is noise.
    var needle = 0.0 { didSet { tell() } }
    var playing = false { didSet { tell() } }
    var saved: Set<String> = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(Array(saved), forKey: "saved") } } }
    var sleepAt: Date?
    var trouble: String?

    @ObservationIgnored private let maker = Maker()
    @ObservationIgnored private let engine = AVAudioEngine()
    @ObservationIgnored private var ready = false
    @ObservationIgnored private var sleeper: Task<Void, Never>?

    init() { saved = Set(UserDefaults.standard.stringArray(forKey: "saved") ?? []) }

    var index: Int { min(Station.all.count - 1, max(0, Int(needle.rounded()))) }
    var station: Station { Station.all[index] }
    /// 0 when the needle stands on a station, 1 in the middle of nowhere.
    var noise: Double { min(1, max(0, (abs(needle - needle.rounded()) - 0.12) / 0.30)) }

    func toggle() { playing ? pause() : play() }

    func play() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback); try session.setActive(true)
            if !ready { let node = maker.node(session.sampleRate > 0 ? session.sampleRate : 48000); engine.attach(node); engine.connect(node, to: engine.mainMixerNode, format: nil); remote(); ready = true }
            try engine.start(); playing = true; trouble = nil
        } catch { trouble = "Something else is using the speaker." }
        info()
    }

    func pause() { playing = false; info(); Task { try? await Task.sleep(for: .seconds(0.6)); if !playing { engine.pause() } } }

    func sleep(_ minutes: Int?) {
        sleeper?.cancel(); sleepAt = minutes.map { currentTime() + Double($0) * 60 }
        guard let minutes else { return }
        sleeper = Task { try? await Task.sleep(for: .seconds(minutes * 60)); if !Task.isCancelled { pause(); sleepAt = nil } }
    }

    func step(_ by: Int) { withAnimation(.smooth(duration: 0.7)) { needle = Double((index + by + Station.all.count) % Station.all.count) }; info() }

    private func tell() {
        let a = Int(needle.rounded(.down)).clamped(to: 0...Station.all.count - 1), b = min(a + 1, Station.all.count - 1), share = needle - Double(a)
        let new = Wish(a: Station.all[a].kind.voice, b: Station.all[b].kind.voice, share: min(1, max(0, (share - 0.3) / 0.4)), noise: noise, loud: playing ? 0.9 : 0)
        maker.wish.withLock { $0 = new }
    }

    /// Lock Screen, headphones and the car.
    private func remote() {
        let centre = MPRemoteCommandCenter.shared()
        centre.playCommand.addTarget { [weak self] _ in Task { @MainActor in self?.play() }; return .success }
        centre.pauseCommand.addTarget { [weak self] _ in Task { @MainActor in self?.pause() }; return .success }
        centre.nextTrackCommand.addTarget { [weak self] _ in Task { @MainActor in self?.step(1) }; return .success }
        centre.previousTrackCommand.addTarget { [weak self] _ in Task { @MainActor in self?.step(-1) }; return .success }
    }

    func info() {
        MPNowPlayingInfoCenter.default().nowPlayingInfo = [MPMediaItemPropertyTitle: station.name.flat, MPMediaItemPropertyArtist: "Aloud", MPNowPlayingInfoPropertyIsLiveStream: true, MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0]
    }
}

nonisolated extension Station.Kind { var voice: Int { switch self { case .rain: 0; case .chord: 1; case .sea: 2; case .train: 3; case .crickets: 4; case .wind: 5 } } }
nonisolated extension Int { func clamped(to range: ClosedRange<Int>) -> Int { Swift.min(range.upperBound, Swift.max(range.lowerBound, self)) } }
nonisolated extension String { var flat: String { replacingOccurrences(of: "\n", with: " ") } }
