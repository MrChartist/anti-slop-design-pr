import SwiftUI
import AVFoundation

/// One thing fills the screen in a dark room. The finger is the lamp, two fingers come closer.
struct ThingView: View {
    let thing: Thing
    @Environment(Shelf.self) private var shelf
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.dynamicTypeSize) private var size
    @State private var held: CGPoint?
    @State private var near = 1.0
    @State private var began = 1.0
    @State private var facts = Launch.screen == "facts"
    @State private var voice = Voice()

    var body: some View {
        GeometryReader { space in
            TimelineView(.animation(minimumInterval: 1 / 60, paused: calm || held != nil || Launch.screen != nil)) { moment in
                let s = moment.date.timeIntervalSinceReferenceDate * 0.6, lamp = held ?? (calm || Launch.screen != nil ? resting : CGPoint(x: sin(s) * 1.0, y: -0.62 + cos(s * 0.7) * 0.25)), hang = CGPoint(x: space.size.width * (0.5 + lamp.x / 2.4), y: space.size.height * (middle + lamp.y / 2.4))
                ZStack {
                    Color(red: 0.035, green: 0.032, blue: 0.03)
                    RadialGradient(colors: [Color(red: 1, green: 0.88, blue: 0.68).opacity(0.17), .clear], center: UnitPoint(x: hang.x / space.size.width, y: hang.y / space.size.height), startRadius: 0, endRadius: 330)
                    Lit(thing: thing, lamp: lamp).scaleEffect(near).rotation3DEffect(.degrees(calm ? 0 : lamp.x * -5), axis: (0, 1, 0), perspective: 0.4).rotation3DEffect(.degrees(calm ? 0 : lamp.y * 4), axis: (1, 0, 0), perspective: 0.4)
                        .padding(.horizontal, thing.shape > 1 ? 14 : 40).frame(maxHeight: space.size.height * 0.62).position(x: space.size.width / 2, y: space.size.height * middle)
                    Circle().fill(Color(red: 1, green: 0.96, blue: 0.88)).frame(width: 15, height: 15).shadow(color: Color(red: 1, green: 0.84, blue: 0.56), radius: 14).shadow(color: Color(red: 1, green: 0.84, blue: 0.56).opacity(0.7), radius: 38).position(hang).accessibilityHidden(true)
                }
            }
            .contentShape(.rect)
            .gesture(DragGesture(minimumDistance: 4).onChanged { held = CGPoint(x: (($0.location.x) / space.size.width - 0.5) * 2.4, y: ($0.location.y / space.size.height - middle) * 2.4) })
            .simultaneousGesture(MagnifyGesture().onChanged { near = min(3.5, max(1, began * $0.magnification)) }.onEnded { _ in began = near; if near < 1.08 { withAnimation(.smooth) { near = 1; began = 1 } } })
            .onTapGesture(count: 2) { withAnimation(calm ? nil : .smooth) { near = near > 1 ? 1 : 2.2; began = near } }
        }
        .ignoresSafeArea()
        .overlay(alignment: .bottomLeading) { words }
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) { Button(shelf.has(thing) ? "Take off my shelf" : "Put on my shelf", systemImage: shelf.has(thing) ? "bookmark.fill" : "bookmark") { shelf.toggle(thing) } }
            ToolbarItem(placement: .topBarTrailing) { Button("What it is", systemImage: "info") { facts = true } }
        }
        .toolbarVisibility(.hidden, for: .tabBar)
        .preferredColorScheme(.dark)
        .sheet(isPresented: $facts) { FactsView(thing: thing) }
        .sensoryFeedback(.impact(weight: .light), trigger: shelf.things)
        .onAppear { if Launch.screen == "side" { held = CGPoint(x: 1.0, y: 0.1) }; if Launch.screen == "listen" { voice.show(thing.tell, at: 96) } }
        .onDisappear { voice.stop() }
    }

    /// How far down the thing hangs. Very large words need the room below it.
    private var middle: Double { size.isAccessibilitySize ? 0.38 : 0.44 }
    private var resting: CGPoint { CGPoint(x: -0.85, y: -0.6) }

    private var words: some View {
        VStack(alignment: .leading, spacing: 12) {
            if voice.text.isEmpty {
                Text(thing.name).font(.system(.largeTitle, design: .serif))
                Text(thing.look).font(.body).foregroundStyle(.white.opacity(0.82)).fixedSize(horizontal: false, vertical: true)
            } else {
                Text(voice.painted).font(.system(.title2, design: .serif)).lineSpacing(3).frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true)
            }
            Button(voice.speaking ? "Stop" : "Listen", systemImage: voice.speaking ? "stop.fill" : "play.fill") { voice.speaking ? voice.stop() : voice.say(thing.tell) }.buttonStyle(.glass).controlSize(.large)
        }
        .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 14)
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .background(alignment: .bottom) { LinearGradient(colors: [.clear, .black.opacity(0.75)], startPoint: .top, endPoint: .bottom).padding(.top, -60).ignoresSafeArea().allowsHitTesting(false) }
    }
}

/// Reads aloud and shows the words as they are said, so it also works in a loud room.
@Observable final class Voice: NSObject, AVSpeechSynthesizerDelegate {
    var text = ""
    var said = 0
    var speaking = false
    @ObservationIgnored private let synth = AVSpeechSynthesizer()

    override init() { super.init(); synth.delegate = self }

    func say(_ words: String) {
        text = words; said = 0; speaking = true
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
        let speech = AVSpeechUtterance(string: words); speech.rate = 0.46; synth.speak(speech)
    }
    func show(_ words: String, at place: Int) { let all = Array(words); text = words; said = all[min(place, all.count)...].firstIndex(of: " ") ?? all.count; speaking = true }
    func stop() { synth.stopSpeaking(at: .word); speaking = false; text = "" }

    /// The sentence being said, white up to the word that is spoken now.
    var painted: AttributedString {
        let all = Array(text), at = min(said, all.count), start = (all[..<at].lastIndex { ".:".contains($0) }).map { $0 + 1 } ?? 0, end = (all[at...].firstIndex { ".:".contains($0) }).map { $0 + 1 } ?? all.count
        let first = all[start..<at].firstIndex { $0 != " " } ?? at
        var before = AttributedString(String(all[first..<at])), after = AttributedString(first == at ? String(all[at..<end]).trimmingCharacters(in: .whitespaces) : String(all[at..<end]))
        before.foregroundColor = .white; after.foregroundColor = .white.opacity(0.42)
        return before + after
    }

    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, willSpeakRangeOfSpeechString range: NSRange, utterance: AVSpeechUtterance) { let end = range.location + range.length; Task { @MainActor in self.said = end } }
    nonisolated func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) { Task { @MainActor in self.speaking = false; self.text = "" } }
}

struct FactsView: View {
    let thing: Thing
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            List {
                Section { LabeledContent("Made", value: thing.when); LabeledContent("By", value: thing.by); LabeledContent("Of", value: thing.of); LabeledContent("Size", value: thing.size) }
                Section { Text(thing.tell) } footer: { Text("Photograph and facts: The Metropolitan Museum of Art, free for anybody to use. The light is worked out from the photograph.") }
            }
            .navigationTitle(thing.name).toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
        .presentationDetents([.medium, .large])
    }
}
