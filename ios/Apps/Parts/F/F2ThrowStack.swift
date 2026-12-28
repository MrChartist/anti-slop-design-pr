import SwiftUI

// MARK: The part. Copy from here.

/// A pile to decide through: throw right for yes, left for no, and take the last one back.
///
///     ThrowStack(pictures, answers: $answers, yes: "Keep", no: "Leave") { Print($0) } end: { Text("That was all") }
///
/// `answers` holds one `Bool` per thrown card and is the only truth: remove its last value and the card flies back from where it went.
/// Cards turn about the point where the finger holds them. The three buttons do the same for VoiceOver, a keyboard, or a full hand. With reduced motion cards fade instead of fly.
struct ThrowStack<Item: Identifiable, Card: View, End: View>: View {
    let items: [Item]
    @Binding var answers: [Bool]
    let yes: String, no: String
    let card: (Item) -> Card
    let end: End
    @State private var drag: CGSize
    @State private var above = true
    @State private var flew: [Double] = []
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ items: [Item], answers: Binding<[Bool]>, yes: String, no: String, drag: CGSize = .zero, @ViewBuilder card: @escaping (Item) -> Card, @ViewBuilder end: () -> End) {
        self.items = items; _answers = answers; self.yes = yes; self.no = no; self.card = card; self.end = end(); _drag = State(initialValue: drag)
    }

    var body: some View {
        let now = answers.count, lean = max(-1, min(1, drag.width / 130))
        VStack(spacing: 26) {
            ZStack {
                if now >= items.count { end.transition(.opacity) }
                ForEach(Array(items.enumerated()).filter { $0.offset > now - 3 && $0.offset < now + 4 }, id: \.element.id) { i, item in
                    let deep = i - now
                    card(item)
                        .scaleEffect(1 - 0.045 * under(deep, lean)).offset(y: 15 * under(deep, lean))
                        .rotationEffect(.degrees(turn(i, now)), anchor: .center).offset(place(i, now))
                        .opacity(deep > 2 ? 0 : calm && deep < 0 ? 0 : 1).zIndex(Double(-i))
                        .allowsHitTesting(deep == 0).accessibilityElement(children: .combine).accessibilityValue("\(i + 1) of \(items.count)").accessibilityHidden(deep != 0)
                        .gesture(hand)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            GlassEffectContainer(spacing: 12) {
                HStack(spacing: 12) {
                    Button { throwIt(false) } label: { Text(no).frame(maxWidth: .infinity) }.buttonStyle(.glass).scaleEffect(1 + max(0, -lean) * 0.07).disabled(now >= items.count)
                    Button("Take the last one back", systemImage: "arrow.uturn.backward") { back() }.labelStyle(.iconOnly).buttonStyle(.glass).buttonBorderShape(.circle).disabled(now == 0)
                    Button { throwIt(true) } label: { Text(yes).frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).scaleEffect(1 + max(0, lean) * 0.07).disabled(now >= items.count)
                }
                .controlSize(.extraLarge).font(.headline)
            }
        }
        .sensoryFeedback(.selection, trigger: abs(lean) >= 1) { $1 }.sensoryFeedback(.impact(flexibility: .soft), trigger: answers.count)
    }

    private var hand: some Gesture {
        DragGesture()
            .onChanged { drag = $0.translation; above = $0.startLocation.y < 240 }
            .onEnded { let far = $0.predictedEndTranslation.width; if abs(far) > 170, abs($0.translation.width) > 30 { throwIt(far > 0, y: $0.predictedEndTranslation.height) } else { withAnimation(.spring(duration: 0.4, bounce: 0.35)) { drag = .zero } } }
    }
    /// How deep a card lies in the pile. The ones below come up while the top one is being pulled away.
    private func under(_ deep: Int, _ lean: Double) -> Double { deep > 0 ? Double(deep) - abs(lean) : 0 }
    private func turn(_ i: Int, _ now: Int) -> Double {
        if i == now { return calm ? 0 : drag.width / 17 * (above ? 1 : -1) }
        if i < now, !calm { return answers[i] ? 24 : -24 }
        return calm ? 0 : Double(i * 37 % 5 - 2) * 0.7
    }
    private func place(_ i: Int, _ now: Int) -> CGSize {
        if i == now { return CGSize(width: drag.width, height: drag.height) }
        if i < now, !calm { return CGSize(width: answers[i] ? 620 : -620, height: flew.indices.contains(i) ? flew[i] : 40) }
        return .zero
    }
    private func throwIt(_ good: Bool, y: Double = 40) {
        guard answers.count < items.count else { return }
        while flew.count < answers.count { flew.append(40) }
        flew = Array(flew.prefix(answers.count)) + [max(-300, min(300, y))]
        withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.55, bounce: 0.08)) { answers.append(good); drag = .zero }
    }
    private func back() { guard !answers.isEmpty else { return }; withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.55, bounce: 0.18)) { drag = .zero; _ = answers.removeLast() } }
}

// MARK: In use

private nonisolated struct F2Print: Identifiable { let id: String, words: String }

/// Which of the year's pictures go into next year's calendar.
struct F2Demo: View {
    @State private var answers: [Bool] = Ask.state == "end" ? [true, false, true, true, false, true, true, true] : Ask.state == "yes" ? [true, false] : []
    @Environment(\.colorScheme) private var scheme
    private let prints = [
        F2Print(id: "high.webp", words: "The upper hut, October"), F2Print(id: "bread.webp", words: "First loaves that worked"), F2Print(id: "poppies.webp", words: "Behind the station"), F2Print(id: "lake.webp", words: "Ten minutes before the rain"),
        F2Print(id: "soup.webp", words: "Lentils, again"), F2Print(id: "place-12.webp", words: "The arch from above"), F2Print(id: "fern.webp", words: "By the spring"), F2Print(id: "barn.webp", words: "Hay barn, no hay"),
    ]
    var body: some View {
        let kept = zip(prints, answers).filter { $0.1 }.map { $0.0 }, left = prints.count - answers.count
        VStack(alignment: .leading, spacing: 18) {
            VStack(alignment: .leading, spacing: 2) {
                Text(left == 0 ? "\(kept.count) for the calendar" : "Is this a month?").font(.largeTitle.bold()).tracking(-0.6).contentTransition(.opacity).accessibilityAddTraits(.isHeader)
                Text(left == 0 ? "Six are needed. The rest stay in the box." : "\(kept.count) kept, \(left) still to look at").font(.title3).foregroundStyle(.secondary).monospacedDigit().contentTransition(.numericText())
            }
            .fixedSize(horizontal: false, vertical: true)
            ThrowStack(prints, answers: $answers, yes: "Keep", no: "Leave", drag: Ask.state == "yes" ? CGSize(width: 104, height: 18) : .zero) { p in
                VStack(alignment: .leading, spacing: 0) {
                    Color.clear.overlay { Photo(p.id).scaledToFill() }.clipped()
                    Text(p.words).font(.body.weight(.medium)).foregroundStyle(.black).lineLimit(2).padding(.top, 14).padding(.bottom, 4)
                }
                .padding(14).aspectRatio(0.80, contentMode: .fit).background(.white, in: .rect(cornerRadius: 3)).compositingGroup().shadow(color: .black.opacity(0.16), radius: 5, y: 3)
            } end: {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12), count: 3), spacing: 12) {
                    ForEach(kept) { p in Color.clear.aspectRatio(0.8, contentMode: .fit).overlay { Photo(p.id).scaledToFill() }.clipped().padding(6).background(.white).accessibilityLabel(p.words) }
                }
                .frame(maxHeight: .infinity, alignment: .top)
            }
        }
        .padding(.horizontal, 20).padding(.bottom, 10)
        .background { (scheme == .dark ? Color(red: 0.12, green: 0.13, blue: 0.17) : Color(red: 0.78, green: 0.81, blue: 0.88)).ignoresSafeArea() }
        .tint(scheme == .dark ? Color(red: 0.34, green: 0.46, blue: 0.90) : Color(red: 0.13, green: 0.22, blue: 0.50))
    }
}
