import AVFoundation
import CoreLocation
import SwiftUI

/// The run that is going on: measured from the phone's place, held against an earlier run on the same way.
@Observable final class Runner {
    var runs: [Run] = [] { didSet { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(runs), forKey: "runs") } } }
    var way = Way.all[0]
    var going = false
    var held = false
    var refused = false
    var metres = 0.0
    var seconds = 0.0
    var pace = 0.0
    var last: Run?
    private var splits: [Double] = []
    private var work: Task<Void, Never>?
    private var clockwork: Task<Void, Never>?
    private var since: Date?
    private var stored = 0.0
    private var walk: CLBackgroundActivitySession?
    private let voice = AVSpeechSynthesizer()

    init() {
        guard let s = Launch.screen else { runs = UserDefaults.standard.data(forKey: "runs").flatMap { try? JSONDecoder().decode([Run].self, from: $0) } ?? []; return }
        guard s != "first", s != "noweek" else { return }
        runs = Run.sample(currentTime())
        if ["running", "behind", "paused", "arm", "hill"].contains(s) { going = true; held = s == "paused"; metres = s == "hill" ? 2820 : s == "behind" ? 1180 : 2410; seconds = s == "behind" ? 424 : s == "hill" ? 968 : 806; pace = s == "hill" ? 366 : s == "behind" ? 361 : 329 }
        if s == "run" { last = Run(way: "canal", on: currentTime(), metres: 5000, splits: [341, 332, 362, 340, 322]) }
    }

    /// The latest earlier run on this way is what one runs against.
    var rival: Run? { runs.filter { $0.way == way.id && $0.on < currentTime() - 3600 }.max { $0.on < $1.on } }
    /// Seconds ahead of the earlier run at this place; below zero, behind.
    var ahead: Double? { rival.map { $0.second(at: metres) - seconds } }
    var next: Way.Mark? { way.marks.first { $0.at > metres } }
    var under: Way.Mark? { way.marks.last { $0.at <= metres && metres - $0.at < 450 } }

    /// `still` runs without moving, to see how it works.
    func start(still: Bool = false) {
        metres = 0; seconds = 0; stored = 0; pace = 0; splits = []; going = true; held = false; refused = false; since = .now; last = nil
        clockwork = Task { while !Task.isCancelled { if let since, !held { seconds = stored + Date.now.timeIntervalSince(since); if still { let speed = 1000 / (322 + 26 * sin(seconds / 9)); pace = 1000 / speed; move(speed * 0.1 * 12) } }; try? await Task.sleep(for: .milliseconds(100)) } }
        guard !still else { return }
        walk = CLBackgroundActivitySession()
        work = Task {
            var before: CLLocation?, lately: [(Date, Double)] = []
            do {
                for try await here in CLLocationUpdate.liveUpdates(.fitness) {
                    if here.authorizationDenied { refused = true; stop(); return }
                    // a place that is only roughly known would add metres nobody ran
                    guard let place = here.location, place.horizontalAccuracy > 0, place.horizontalAccuracy < 25 else { continue }
                    if held { before = nil; lately = []; continue }
                    if let old = before { let d = place.distance(from: old); guard d > 3 else { continue }; move(d); lately.append((place.timestamp, metres)); lately.removeAll { place.timestamp.timeIntervalSince($0.0) > 25 }; if let a = lately.first, let b = lately.last, b.1 - a.1 > 15 { pace = b.0.timeIntervalSince(a.0) / (b.1 - a.1) * 1000 } }
                    before = place
                }
            } catch {}
        }
    }
    func hold() { if let since { stored += Date.now.timeIntervalSince(since) }; since = nil; held = true }
    func goOn() { since = .now; held = false }

    func finish() {
        guard metres > 50 else { stop(); return }
        let done = Run(way: way.id, on: currentTime(), metres: metres, splits: splits + [seconds - splits.reduce(0, +)].filter { $0 > 1 })
        stop(); runs.append(done); last = done
    }
    func stop() { going = false; held = false; since = nil; work?.cancel(); clockwork?.cancel(); walk?.invalidate(); walk = nil }

    private func move(_ d: Double) {
        let was = metres; metres += d
        if Int(metres / 1000) > Int(was / 1000) { splits.append(seconds - splits.reduce(0, +)); say("\(Int(metres / 1000)) kilometres. " + standing) }
        if let m = way.marks.first(where: { $0.at - 200 > was && $0.at - 200 <= metres }) { say("\(m.what) in two hundred metres. \(m.how)") }
        if metres >= way.metres, was < way.metres { finish() }
    }
    var standing: String {
        guard let a = ahead, let rival else { return "The first time on this way." }
        let day = rival.on.formatted(.dateTime.weekday(.wide)), n = Int(abs(a).rounded())
        return n < 2 ? "Side by side with \(day)." : "\(n) seconds \(a > 0 ? "ahead of" : "behind") \(day)."
    }
    private func say(_ words: String) { guard Launch.screen == nil else { return }; try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .voicePrompt, options: [.duckOthers]); voice.speak(AVSpeechUtterance(string: words)) }
}
