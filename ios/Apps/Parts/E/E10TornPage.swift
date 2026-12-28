import SwiftUI

// MARK: The part. Copy from here.

/// Where a list has got to.
nonisolated enum TornState: Equatable { case torn, trying, whole }

/// A list that only half arrived. What came is there to be read; where it broke off, the page is torn, and in the gap stand the reason and the way on. When the rest comes, the two edges close.
///
///     TornPage(state, paper: .white) { rowsWeHave } gap: { Text("The afternoon did not arrive."); Button("Try again") { … } } rest: { rowsThatCame }
///
/// Keep what arrived on the screen: a failure is about one part and never the whole page.
/// VoiceOver reads what is there, then the gap, in order. With reduced motion the rest fades in.
struct TornPage<Here: View, Gap: View, Rest: View>: View {
    let state: TornState
    let paper: Color
    let here: Here, gap: Gap, rest: Rest
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ state: TornState, paper: Color, @ViewBuilder here: () -> Here, @ViewBuilder gap: () -> Gap, @ViewBuilder rest: () -> Rest) { self.state = state; self.paper = paper; self.here = here(); self.gap = gap(); self.rest = rest() }

    var body: some View {
        let whole = state == .whole
        VStack(alignment: .leading, spacing: whole ? -1 : 0) {
            here.frame(maxWidth: .infinity, alignment: .leading).padding(.bottom, whole ? 0 : 24).background(paper, in: Torn(depth: whole ? 0 : 15, below: true))
            if !whole { gap.frame(maxWidth: .infinity, alignment: .leading).padding(.vertical, 26).transition(.opacity) }
            Group { if whole { rest.transition(.opacity) } else { Color.clear.frame(height: 84) } }
                .frame(maxWidth: .infinity, alignment: .leading).background(paper, in: Torn(depth: whole ? 0 : 15, below: false)).rotationEffect(.degrees(whole || calm ? 0 : 1.6), anchor: .topLeading)
        }
        .animation(calm ? .easeInOut(duration: 0.25) : .spring(duration: 0.6, bounce: 0.12), value: state)
        .sensoryFeedback(.success, trigger: whole) { $1 }
    }
}

/// One tear, seen from both sides: the edge above and the edge below fit into each other.
private nonisolated struct Torn: Shape {
    var depth: Double
    let below: Bool
    var animatableData: Double { get { depth } set { depth = newValue } }

    static func edge(_ x: Double) -> Double { 0.46 * sin(x * 0.021 + 1.1) + 0.26 * sin(x * 0.067) + 0.16 * sin(x * 0.19 + 2) + 0.12 * sin(x * 0.53) }

    func path(in box: CGRect) -> Path {
        let line = below ? box.maxY - depth : box.minY + depth
        var p = Path()
        p.move(to: CGPoint(x: box.minX, y: below ? box.minY : box.maxY))
        for x in stride(from: 0.0, through: Double(box.width) + 3, by: 3) { p.addLine(to: CGPoint(x: min(box.maxX, box.minX + x), y: line + Torn.edge(x) * depth)) }
        p.addLine(to: CGPoint(x: box.maxX, y: below ? box.minY : box.maxY)); p.closeSubpath()
        return p
    }
}

// MARK: In use

private nonisolated struct E10Boat: Identifiable { let id: String, back: String, note: String }

/// Saturday's boats, on an island with one bar of signal.
struct E10Demo: View {
    @State private var state: TornState = Ask.state == "done" ? .whole : .torn
    @State private var tries = Ask.state == "again" ? 1 : 0
    @State private var ticket = false
    @Environment(\.colorScheme) private var scheme
    @ScaledMetric(relativeTo: .title) private var column = 66.0
    private let morning = [E10Boat(id: "7:10", back: "8:05", note: "No bicycles"), E10Boat(id: "9:40", back: "10:35", note: "Stops at the lighthouse"), E10Boat(id: "12:15", back: "13:10", note: "Small boat, forty seats")]
    private let evening = [E10Boat(id: "14:30", back: "15:25", note: "Stops at the lighthouse"), E10Boat(id: "17:00", back: "17:55", note: "The full one"), E10Boat(id: "19:45", back: "20:40", note: "Last boat home")]

    var body: some View {
        let dark = scheme == .dark, paper = dark ? Color(red: 0.90, green: 0.62, blue: 0.30) : Color(red: 1, green: 0.76, blue: 0.42)
        ScrollView {
            TornPage(state, paper: paper) {
                VStack(alignment: .leading, spacing: 0) {
                    Text("Saturday’s boats").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).padding(.top, 24).padding(.bottom, 6).padding(.horizontal, 24).accessibilityAddTraits(.isHeader)
                    boats(morning)
                }
                .foregroundStyle(.black)
            } gap: {
                VStack(alignment: .leading, spacing: 8) {
                    Text(tries == 0 ? "The afternoon did not arrive" : "Still no signal").font(.title2.bold()).contentTransition(.opacity)
                    Text(tries == 0 ? "The connection broke off half way. The morning above is right, and your ticket opens without a connection." : "We keep trying by ourselves and tell you when the afternoon is here. At the landing stage the signal is better.").contentTransition(.opacity)
                    ViewThatFits(in: .horizontal) { HStack(spacing: 12) { buttons }; VStack(alignment: .leading, spacing: 12) { buttons } }.controlSize(.large).padding(.top, 10)
                }
                .fixedSize(horizontal: false, vertical: true).foregroundStyle(.white).padding(.horizontal, 24)
            } rest: { boats(evening).foregroundStyle(.black).padding(.bottom, 24) }
            .padding(.bottom, 40)
        }
        .background { (dark ? Color(red: 0.05, green: 0.10, blue: 0.17) : Color(red: 0.10, green: 0.22, blue: 0.36)).ignoresSafeArea() }
        .tint(Color(red: 0.86, green: 0.36, blue: 0.10))
        .toolbar { if state == .whole { Button("Tear it again", systemImage: "arrow.counterclockwise") { state = .torn; tries = 0 } } }
        .sheet(isPresented: $ticket) {
            VStack(alignment: .leading, spacing: 6) { Text("One person, there and back").font(.title2.bold()); Text("Any boat on Saturday. Kept on this phone.").foregroundStyle(.secondary) }.frame(maxWidth: .infinity, alignment: .leading).padding(24).presentationDetents([.height(190), .medium]).presentationDragIndicator(.visible)
        }
        .sensoryFeedback(.error, trigger: tries) { $1 > $0 }
    }

    @ViewBuilder private var buttons: some View {
        Button { again() } label: { HStack(spacing: 8) { if state == .trying { ProgressView().tint(.white) }; Text(state == .trying ? "Trying" : "Try again") } }.buttonStyle(.borderedProminent).disabled(state == .trying)
        Button("Show my ticket") { ticket = true }.buttonStyle(.bordered).tint(.white)
    }
    private func boats(_ list: [E10Boat]) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(list) { b in
                HStack(alignment: .firstTextBaseline, spacing: 16) {
                    Text(b.id).font(.title.weight(.bold)).fontWidth(.condensed).monospacedDigit().frame(minWidth: column, alignment: .leading)
                    VStack(alignment: .leading, spacing: 2) { Text("Arrives \(b.back)").font(.body.weight(.medium)).monospacedDigit(); Text(b.note).font(.subheadline).opacity(0.75) }
                }
                .fixedSize(horizontal: false, vertical: true).padding(.vertical, 12).accessibilityElement(children: .combine)
            }
        }
        .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading)
    }
    /// The first try fails, the second gets through.
    private func again() {
        state = .trying
        Task { try? await Task.sleep(for: .seconds(1.3)); if tries == 0 { tries = 1; state = .torn } else { state = .whole } }
    }
}
