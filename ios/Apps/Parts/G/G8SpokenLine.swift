import SwiftUI

// MARK: The part. Copy from here.

/// One word that was heard: how loud it was said, and what else it could have been.
nonisolated struct SpokenWord: Identifiable, Equatable, Sendable { let id: Int; var text: String; var loud = 0.5; var others: [String] = []; var unsure: Bool { !others.isEmpty } }

/// Speech as it turns into words. A word said loudly arrives heavier; a word the phone is not sure of is underlined, and pressing it offers what it could have been.
///
///     SpokenLine(words: words, chosen: $chosen) { id, text in words[id].text = text }      // feed it from SpeechAnalyzer
///     VoiceRings(level: level, time: seconds)                                               // rings on water, by loudness
///
/// Unsure words are marked by a line as well as by VoiceOver ("may be wrong"). With reduced motion words fade in, and the rings hold still.
struct SpokenLine: View {
    let words: [SpokenWord]
    @Binding var chosen: Int?
    let fix: (Int, String) -> Void
    @State private var own = ""
    @State private var typing = false
    @Namespace private var glass
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            WordFlow(gap: 9, line: 2) { ForEach(words) { word in one(word).transition(calm ? .opacity : AnyTransition(.blurReplace(.downUp))) } }
            if let id = chosen, let word = words.first(where: { $0.id == id }) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Or did you say").font(.headline)
                    GlassEffectContainer(spacing: 10) {
                        WordFlow(gap: 10, line: 10) {
                            ForEach(word.others, id: \.self) { other in option(other) { fix(id, other); close() } }
                            option("Type it", symbol: "keyboard") { own = word.text; typing = true }
                        }
                    }
                }
                .transition(.opacity)
            }
        }
        .animation(calm ? .easeOut(duration: 0.2) : .spring(duration: 0.4, bounce: 0.15), value: words).sensoryFeedback(.selection, trigger: chosen)
        .alert("Which word was it?", isPresented: $typing) { TextField("The word", text: $own).textInputAutocapitalization(.never); Button("Use it") { if let chosen, !own.isEmpty { fix(chosen, own) }; close() }; Button("Cancel", role: .cancel) {} }
    }

    private func close() { withAnimation(calm ? nil : .snappy) { chosen = nil } }
    private func option(_ text: String, symbol: String? = nil, act: @escaping () -> Void) -> some View {
        Button(action: act) { HStack(spacing: 6) { if let symbol { Image(systemName: symbol).accessibilityHidden(true) }; Text(text) }.font(.title3.weight(.semibold)).frame(minHeight: 32) }.buttonStyle(.glass)
    }
    @ViewBuilder private func one(_ word: SpokenWord) -> some View {
        let weight: Font.Weight = word.loud > 0.8 ? .heavy : word.loud > 0.6 ? .bold : word.loud > 0.4 ? .semibold : .medium, text = Text(word.text).font(.largeTitle.weight(weight)).tracking(-0.5)
        if word.unsure {
            Button { withAnimation(calm ? nil : .snappy) { chosen = chosen == word.id ? nil : word.id } } label: { text.overlay(alignment: .bottom) { UnsureLine().stroke(style: StrokeStyle(lineWidth: 2.5, lineCap: .round)).frame(height: 5).offset(y: 2) } }
                .buttonStyle(.plain).frame(minHeight: 44).accessibilityHint("May be wrong. Press for other words")
        } else { text.frame(minHeight: 44) }
    }
}

nonisolated struct UnsureLine: Shape { func path(in r: CGRect) -> Path { Path { p in p.move(to: CGPoint(x: 0, y: r.midY)); for x in stride(from: 1.0, through: Double(r.width), by: 1) { p.addLine(to: CGPoint(x: x, y: r.midY + sin(x / 3.4) * 1.8)) } } } }

/// Words in lines, each view kept whole.
nonisolated struct WordFlow: Layout {
    var gap = 8.0, line = 4.0
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize { spots(subviews, proposal.width ?? .infinity).size }
    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for (view, spot) in zip(subviews, spots(subviews, bounds.width).at) { view.place(at: CGPoint(x: bounds.minX + spot.x, y: bounds.minY + spot.y), proposal: .unspecified) }
    }
    private func spots(_ views: Subviews, _ wide: Double) -> (at: [CGPoint], size: CGSize) {
        var at: [CGPoint] = [], x = 0.0, y = 0.0, tall = 0.0, most = 0.0
        for view in views { let s = view.sizeThatFits(.unspecified); if x > 0, x + s.width > wide { x = 0; y += tall + line; tall = 0 }; at.append(CGPoint(x: x, y: y)); x += s.width + gap; most = max(most, x - gap); tall = max(tall, s.height) }
        return (at, CGSize(width: most, height: y + tall))
    }
}

/// Rings that run over water towards you, higher the louder it is.
struct VoiceRings: View, Animatable {
    nonisolated var level: Double
    let time: Double
    nonisolated var animatableData: Double { get { level } set { level = newValue } }
    var body: some View {
        Canvas { space, size in
            for i in 0..<13 {
                let t = (Double(i) + (time * 0.9).truncatingRemainder(dividingBy: 1)) / 13, y: Double = size.height * t * t, half: Double = size.width * (0.10 + 0.62 * t), high: Double = level * (2 + 13 * t)
                var ring = Path()
                for k in 0...60 { let u = Double(k) / 30 - 1, x: Double = size.width / 2 + u * half, soft = 1 - u * u, p = CGPoint(x: x, y: y + sin(u * 9 + time * 7 + Double(i)) * high * soft + u * u * 6 * t); if k == 0 { ring.move(to: p) } else { ring.addLine(to: p) } }
                space.stroke(ring, with: .color(.white.opacity((0.10 + 0.62 * level) * sin(t * .pi))), lineWidth: 0.8 + 2.2 * t)
            }
        }
        .accessibilityHidden(true)
    }
}

// MARK: In use

/// A note about birds, spoken at the lake with cold hands.
struct G8Demo: View {
    private static let all = [("Two", 0.9), ("herons", 0.85), ("by", 0.3), ("the", 0.3), ("lower", 0.5), ("weir", 0.6), ("at", 0.3), ("ten", 0.75), ("past", 0.4), ("seven,", 0.7), ("one", 0.65), ("of", 0.3), ("them", 0.3), ("with", 0.4), ("a", 0.3), ("fish", 0.95)]
        .enumerated().map { i, w in SpokenWord(id: i, text: w.0, loud: w.1, others: w.0 == "weir" ? ["wear", "where", "pier"] : w.0 == "seven," ? ["eleven,"] : []) }
    @State private var words: [SpokenWord] = Ask.state == nil ? [] : Ask.state == "listening" ? Array(G8Demo.all.prefix(9)) : G8Demo.all
    @State private var listening = Ask.state == nil || Ask.state == "listening"
    @State private var level = Ask.state == "listening" ? 0.7 : 0.0
    @State private var chosen: Int? = Ask.state == "fix" ? 5 : nil
    @State private var turn = 0
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 10) {
                    Text(words.isEmpty ? "Say what you see" : "Seen at the lake").font(.title3.weight(.semibold))
                    SpokenLine(words: words, chosen: $chosen) { id, text in words[id].text = text; words[id].others = [] }
                }
                .padding(.horizontal, 24).padding(.top, 8).frame(maxWidth: .infinity, alignment: .leading)
            }
            .scrollBounceBehavior(.basedOnSize)
            VStack(alignment: .leading, spacing: 10) {
                Button { if listening { listening = false } else { words = []; chosen = nil; turn += 1; listening = true } } label: { Label(listening ? "Stop" : "Say it again", systemImage: listening ? "stop.fill" : "mic.fill").font(.title3.weight(.semibold)).contentTransition(.symbolEffect(.replace)).frame(maxWidth: .infinity, minHeight: 46) }.buttonStyle(.glass)
                Text("A sample voice. The microphone is off.").font(.footnote.weight(.medium)).frame(maxWidth: .infinity)
            }
            .padding(.horizontal, 24).padding(.bottom, 10)
        }
        .foregroundStyle(.white).tint(.white)
        .background {
            ZStack(alignment: .bottom) {
                Color.black.overlay { Photo("lake.webp").scaledToFill() }.clipped()
                LinearGradient(colors: [.black.opacity(0.74), .black.opacity(0.60), .black.opacity(0.12)], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.74))
                TimelineView(.animation(minimumInterval: 1 / 30, paused: calm || !listening)) { moment in VoiceRings(level: level, time: calm ? 0.4 : moment.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1000)).containerRelativeFrame(.vertical) { tall, _ in tall * 0.30 } }
            }
            .ignoresSafeArea()
        }
        .environment(\.colorScheme, .dark).toolbar(.hidden, for: .tabBar).sensoryFeedback(.impact(weight: .medium), trigger: listening)
        .task(id: turn) { await hear() }.onChange(of: listening) { if !listening { withAnimation(.easeOut(duration: 0.8)) { level = 0 } } }
    }

    private func hear() async {
        guard Ask.state == nil || turn > 0 else { return }
        try? await Task.sleep(for: .milliseconds(700))
        for word in G8Demo.all { guard listening, !Task.isCancelled else { return }; words.append(word); withAnimation(.easeOut(duration: 0.18)) { level = word.loud }; try? await Task.sleep(for: .milliseconds(word.text.hasSuffix(",") ? 520 : 240)); withAnimation(.easeIn(duration: 0.2)) { level = 0.12 } }
        listening = false
    }
}
