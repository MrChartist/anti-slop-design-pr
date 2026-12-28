import SwiftUI

// MARK: The part. Copy from here.

/// A row that is still on its way: grey bars exactly where its words will stand, in a slow wave from the first row to the last. When `ready`, the words take the place of the bars.
///
///     ComingRow(ready: roll != nil, order: i) { PictureRow(roll[i]) } stand: { PictureRow(.sample) }
///     // and for the picture inside the row:
///     photo.develops(ready: loaded, tone: item.tone, order: i)
///
/// `stand` is the same row with sample words, so nothing jumps. The bars are Apple's own `.redacted`.
/// VoiceOver skips the bars; say "Loading" once, above the list. With reduced motion nothing waves.
struct ComingRow<Real: View, Stand: View>: View {
    let ready: Bool
    let order: Int
    @ViewBuilder let real: Real
    @ViewBuilder let stand: Stand
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ZStack(alignment: .leading) {
            if ready { real.transition(.opacity) } else {
                TimelineView(.animation(minimumInterval: 1 / 30, paused: calm)) { at in
                    let wave = calm ? 0.75 : 0.70 + 0.30 * sin(at.date.timeIntervalSinceReferenceDate * 2.6 - Double(order) * 0.75)
                    stand.redacted(reason: .placeholder).opacity(wave)
                }
                .accessibilityHidden(true).transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.5).delay(calm ? 0 : Double(order) * 0.11), value: ready)
    }
}

extension View {
    /// A picture that comes up like one in a developing tray: first its main colour, then shapes, then all of it.
    func develops(ready: Bool, tone: Color, order: Int = 0) -> some View { modifier(Develops(ready: ready, tone: tone, order: order)) }
}

private struct Develops: ViewModifier {
    let ready: Bool
    let tone: Color
    let order: Int
    @State private var up = false
    @Environment(\.accessibilityReduceMotion) private var calm

    func body(content: Content) -> some View {
        content.saturation(up || calm ? 1 : 0.1).contrast(up || calm ? 1 : 0.45).blur(radius: up || calm ? 0 : 12, opaque: true)
            .overlay { tone.opacity(up ? 0 : 1) }
            .onAppear { guard ready else { return }; withAnimation(calm ? .easeInOut(duration: 0.3) : .easeOut(duration: 1.5).delay(0.15 + Double(order) * 0.16)) { up = true } }
    }
}

// MARK: In use

private nonisolated struct E8Frame: Identifiable { let id: Int, file: String, name: String, note: String, tone: Color }

/// A film comes back from the lab. The light in the dark room is red until the pictures are fixed.
struct E8Demo: View {
    @State private var ready = false
    @State private var round = 0
    @Environment(\.colorScheme) private var scheme
    private let roll = [
        E8Frame(id: 1, file: "place-19.webp", name: "Low water", note: "Half a second, on a stone", tone: Color(red: 0.55, green: 0.47, blue: 0.60)),
        E8Frame(id: 2, file: "banana.webp", name: "The office plant", note: "Through the glass door", tone: Color(red: 0.62, green: 0.50, blue: 0.40)),
        E8Frame(id: 3, file: "barn.webp", name: "Hay barn", note: "Grey day, one stop over", tone: Color(red: 0.42, green: 0.45, blue: 0.40)),
        E8Frame(id: 4, file: "poppies.webp", name: "Against the sun", note: "Should not have worked", tone: Color(red: 0.36, green: 0.42, blue: 0.62)),
        E8Frame(id: 5, file: "wood.webp", name: "Somebody is home", note: "Handheld, a fifteenth", tone: Color(red: 0.24, green: 0.18, blue: 0.15)),
        E8Frame(id: 6, file: "agave.webp", name: "Agave, too close", note: "Wide open", tone: Color(red: 0.60, green: 0.64, blue: 0.60)),
    ]

    private var ground: Color {
        if !ready { return Color(red: 0.38, green: 0.03, blue: 0.04) }
        return scheme == .dark ? Color(red: 0.08, green: 0.08, blue: 0.09) : Color(red: 0.95, green: 0.95, blue: 0.96)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Roll 12").font(.largeTitle.bold()).tracking(-0.6).accessibilityAddTraits(.isHeader)
                    Text(ready ? "Six of thirty-six came out" : "In the bath, a few seconds more").font(.title3).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true)
                }
                ForEach(roll) { f in
                    ComingRow(ready: ready, order: f.id - 1) {
                        row(f.name, f.note) { Photo(f.file).scaledToFill().develops(ready: ready, tone: f.tone, order: f.id - 1) }
                    } stand: {
                        row("Name of it", "What was written down") { f.tone.unredacted() }
                    }
                }
            }
            .padding(.horizontal, 20).padding(.vertical, 10).frame(maxWidth: .infinity, alignment: .leading)
        }
        .foregroundStyle(ready ? Color.primary : .white)
        .background { ground.ignoresSafeArea() }
        .animation(.easeInOut(duration: 0.9), value: ready)
        .toolbar { if ready { Button("Develop again", systemImage: "arrow.counterclockwise") { ready = false; round += 1 } } }
        .task(id: round) { guard Ask.state != "loading" else { return }; try? await Task.sleep(for: .seconds(round == 0 ? 1.8 : 3)); if !Task.isCancelled { ready = true } }
        .sensoryFeedback(.success, trigger: ready) { $1 }
    }

    private func row(_ name: String, _ note: String, @ViewBuilder picture: () -> some View) -> some View {
        HStack(spacing: 16) {
            Color.clear.frame(width: 128, height: 96).overlay { picture() }.clipShape(.rect(cornerRadius: 4)).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) { Text(name).font(.headline); Text(note).font(.subheadline).opacity(0.75) }.fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
        }
    }
}
