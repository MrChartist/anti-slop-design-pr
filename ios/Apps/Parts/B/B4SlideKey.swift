import SwiftUI

// MARK: The part. Copy from here.

/// A bolt that is pushed across. The act happens only when it arrives; let go before that and it slides home again. `way` runs from 0 to 1 while the finger moves, so the rest of the screen can take part.
///
///     SlideKey("Slide to shut", done: "Shut", symbol: "lock.open.fill", way: $way, finished: $shut) { shutTheDoor() }
///
/// With VoiceOver, Switch Control or a keyboard it is an ordinary button. With reduced motion it returns without a spring.
struct SlideKey: View {
    let title: String, done: String, symbol: String, act: () -> Void
    @Binding var way: Double
    @Binding var finished: Bool
    @State private var from: Double?
    @State private var early = 0
    @ScaledMetric(relativeTo: .title3) private var grown = 68.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ title: String, done: String, symbol: String, way: Binding<Double>, finished: Binding<Bool>, act: @escaping () -> Void) { self.title = title; self.done = done; self.symbol = symbol; _way = way; _finished = finished; self.act = act }

    var body: some View {
        let tall = min(grown, 104), knob = tall - 12
        GeometryReader { room in
            let run: Double = max(1, room.size.width - knob - 12), gone: Double = finished ? run : run * way
            ZStack(alignment: .leading) {
                // the words are wiped away by the bolt, letter by letter
                Text(finished ? done : title).font(.title3.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.6)
                    .padding(.leading, finished ? 20 : knob + 20).padding(.trailing, finished ? knob + 20 : 20).frame(maxWidth: .infinity, maxHeight: .infinity)
                    .mask(alignment: .trailing) { Rectangle().padding(.leading, finished ? 0 : gone + knob * 0.7) }.contentTransition(.opacity)
                Image(systemName: finished ? "checkmark" : symbol).font(.title3.weight(.bold)).contentTransition(.symbolEffect(.replace)).foregroundStyle(.black.opacity(0.84))
                    .frame(width: knob, height: knob).background(.white, in: .circle).contentShape(.circle).offset(x: 6 + gone).gesture(push(run), isEnabled: !finished)
            }
        }
        .frame(height: tall).glassEffect(.regular, in: .capsule)
        .sensoryFeedback(.impact(weight: .light, intensity: 0.5), trigger: Int(way * 7)) { _, _ in from != nil }
        .sensoryFeedback(.success, trigger: finished) { $1 }.sensoryFeedback(.impact(flexibility: .soft), trigger: early)
        .accessibilityElement().accessibilityLabel(finished ? done : title).accessibilityAddTraits(.isButton).accessibilityAction { finish() }
    }

    private func push(_ run: Double) -> some Gesture {
        DragGesture(minimumDistance: 0, coordinateSpace: .global)
            .onChanged { drag in let start = from ?? way; from = start; way = min(1, max(0, start + drag.translation.width / run)) }
            .onEnded { _ in
                from = nil
                if way > 0.88 { finish() } else { if way > 0.05 { early += 1 }; withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.2)) { way = 0 } }
            }
    }
    private func finish() { guard !finished else { return }; withAnimation(calm ? nil : .snappy) { way = 1; finished = true }; act() }
}

// MARK: In use

/// Shutting the hens in for the night. The evening falls as the bolt goes across.
struct B4Demo: View {
    @State private var way: Double = ["half": 0.5, "done": 1.0][Ask.state ?? ""] ?? 0
    @State private var shut = Ask.state == "done"
    @State private var slipped = Ask.state == "back"

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text(shut ? "All eleven are in" : "The hens are still up").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(shut ? "The door opens by itself at half past six." : slipped ? "The door is still open. Push the bolt all the way across." : "The sun goes down at ten to five. The fox knows that too.").font(.title3).fixedSize(horizontal: false, vertical: true)
            SlideKey("Slide to shut the door", done: "The door is shut", symbol: "arrow.right", way: $way, finished: $shut) { slipped = false }.padding(.top, 14)
        }
        .contentTransition(.opacity).foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background {
            ZStack {
                Photo("barn.webp").scaledToFill()
                Color(red: 0.02, green: 0.05, blue: 0.17).opacity(way * 0.74)
                LinearGradient(colors: [.black.opacity(0.5), .clear], startPoint: .top, endPoint: UnitPoint(x: 0.5, y: 0.2))
                LinearGradient(colors: [.clear, .black.opacity(0.82)], startPoint: UnitPoint(x: 0.5, y: 0.42), endPoint: UnitPoint(x: 0.5, y: 0.82))
            }
            .ignoresSafeArea()
        }
        .environment(\.colorScheme, .dark).preferredColorScheme(.dark).animation(.smooth, value: slipped)
        .onChange(of: way) { old, new in if new == 0, old > 0.05, old < 0.95, !shut { slipped = true } }
        .toolbar { if shut { Button("Open the door", systemImage: "door.left.hand.open") { withAnimation(.smooth(duration: 0.6)) { shut = false; way = 0; slipped = false } } } }
    }
}
