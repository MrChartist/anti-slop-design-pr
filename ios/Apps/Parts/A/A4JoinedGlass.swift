import SwiftUI

// MARK: The part. Copy from here.

/// Two pieces of glass that run together when one is drawn to the other, and part again when it is drawn back. Use it when joining is what really happens: two listeners, two devices, two accounts.
///
///     GlassMeet("Listen together", joined: $together) { Text("You") } other: { Text("Jo") }
///
/// VoiceOver gets one switch with an ordinary press. With reduced motion the pieces change place without travelling.
struct GlassMeet<A: View, B: View>: View {
    @Binding var joined: Bool
    let name: String
    let one: A, other: B
    @State private var pull: Double
    @State private var wide = 0.0
    @ScaledMetric(relativeTo: .headline) private var grown = 78.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, joined: Binding<Bool>, pull: Double = 0, @ViewBuilder one: () -> A, @ViewBuilder other: () -> B) { self.name = name; _joined = joined; _pull = State(initialValue: pull); self.one = one(); self.other = other() }

    var body: some View {
        let size = min(grown, 118), far = max(0, wide - 2 * size), way = min(far + 10, max(0, (joined ? far + 10 : 0) + pull))
        GlassEffectContainer(spacing: 44) {
            ZStack(alignment: .leading) {
                piece(one, size).offset(x: way / 2)
                piece(other, size).offset(x: wide - size - way / 2)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 }
        .contentShape(.rect)
        .gesture(DragGesture(minimumDistance: 4).onChanged { drag in pull = abs(drag.translation.width) * 2 * (joined ? -1 : 1) }.onEnded { _ in
            let turn = abs(pull) > far * 0.42
            withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.22)) { if turn { joined.toggle() }; pull = 0 }
        })
        .sensoryFeedback(.impact(flexibility: .soft), trigger: joined)
        .accessibilityElement().accessibilityLabel(name).accessibilityValue(joined ? "On" : "Off").accessibilityAddTraits(.isButton).accessibilityAction { joined.toggle() }
    }
    private func piece(_ what: some View, _ size: Double) -> some View { what.font(.headline).lineLimit(1).minimumScaleFactor(0.6).padding(6).frame(width: size, height: size).glassEffect(.regular.interactive(), in: .circle) }
}

/// One glass key that splits in several, and closes to one again.
///
///     GlassSplit("Listen", symbol: "play.fill", open: $playing, pieces: [GlassPiece("Back", "gobackward.15") { back() }, …])
struct GlassSplit: View {
    let title: String, symbol: String
    @Binding var open: Bool
    let pieces: [GlassPiece]
    @Namespace private var glass
    @ScaledMetric(relativeTo: .title3) private var tall = 60.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ title: String, symbol: String, open: Binding<Bool>, pieces: [GlassPiece]) { self.title = title; self.symbol = symbol; _open = open; self.pieces = pieces }

    var body: some View {
        GlassEffectContainer(spacing: 22) {
            HStack(spacing: 14) {
                if open {
                    ForEach(pieces) { p in
                        Button(action: p.act) { Image(systemName: p.symbol).font(.title3.weight(.semibold)).frame(maxWidth: .infinity, minHeight: tall).contentShape(.capsule) }
                            .glassEffect(.regular.interactive(), in: .capsule).glassEffectID(p.id, in: glass).accessibilityLabel(p.id)
                    }
                } else {
                    Button { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.55, bounce: 0.25)) { open = true } } label: { Label(title, systemImage: symbol).font(.title3.weight(.semibold)).frame(maxWidth: .infinity, minHeight: tall).contentShape(.capsule) }
                        .glassEffect(.regular.interactive(), in: .capsule).glassEffectID(pieces[pieces.count / 2].id, in: glass)
                }
            }
        }
        .buttonStyle(.plain).sensoryFeedback(.impact(flexibility: .soft, intensity: 0.7), trigger: open)
    }
}

struct GlassPiece: Identifiable { let id: String, symbol: String, act: () -> Void; init(_ name: String, _ symbol: String, act: @escaping () -> Void) { id = name; self.symbol = symbol; self.act = act } }

// MARK: In use

/// An audio walk through a fern house for two people. Draw one circle to the other and both hear the same.
struct A4Demo: View {
    @State private var together = Ask.state == "open"
    @State private var playing = Ask.state == "open"
    @State private var second = 48

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            GlassMeet("Listen together with Jo", joined: $together, pull: Ask.state == "near" ? 178 : 0) { Text("You") } other: { Text("Jo") }
            Text(together ? "You both hear the same" : "Draw the circles together to share the sound").font(.subheadline.weight(.medium)).padding(.horizontal, 14).padding(.vertical, 8).background(.black.opacity(0.5), in: .capsule).padding(.top, 12).contentTransition(.opacity)
            Spacer(minLength: 40)
            Text("How a fern unrolls").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text("Stand by the pond and look for the tight brown curls near the ground.").font(.title3).fixedSize(horizontal: false, vertical: true).padding(.top, 6)
            Text(playing ? "\(second / 60):\(String(format: "%02d", second % 60)) of 3:10" : "Three minutes").font(.subheadline.monospacedDigit()).contentTransition(.numericText(value: Double(second))).padding(.top, 10)
            GlassSplit("Listen", symbol: "play.fill", open: $playing, pieces: [
                GlassPiece("Back 15 seconds", "gobackward.15") { withAnimation { second = max(0, second - 15) } },
                GlassPiece("Pause", "pause.fill") { withAnimation(.spring(duration: 0.5, bounce: 0.2)) { playing = false } },
                GlassPiece("Forward 15 seconds", "goforward.15") { withAnimation { second = min(190, second + 15) } },
            ])
            .padding(.top, 16)
        }
        .foregroundStyle(.white).padding(.horizontal, 24).padding(.vertical, 12).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ZStack { Photo("fern.webp").scaledToFill(); LinearGradient(stops: [.init(color: .black.opacity(0.35), location: 0), .init(color: .clear, location: 0.35), .init(color: .black.opacity(0.8), location: 1)], startPoint: .top, endPoint: .bottom) }.ignoresSafeArea() }
        .environment(\.colorScheme, .dark)
        .task(id: playing) { while playing, second < 190 { try? await Task.sleep(for: .seconds(1)); if Task.isCancelled { return }; withAnimation { second += 1 } } }
        .animation(.smooth, value: together)
    }
}
