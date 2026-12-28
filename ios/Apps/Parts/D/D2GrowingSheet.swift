import SwiftUI

// MARK: The part. Copy from here.

/// A button that grows into its own sheet and takes it back when the sheet closes, so it is never a question where the sheet came from or went.
///
///     GrowingSheet(stops: [.medium]) { Text("Take it out") } sheet: { close in RentForm(done: close) }
///
/// The label can change while the sheet is open; the sheet then shrinks into the new words. The system fades instead of growing when motion is reduced.
struct GrowingSheet<Words: View, Inside: View>: View {
    let stops: Set<PresentationDetent>
    let words: Words
    let inside: (_ close: @escaping () -> Void) -> Inside
    @State private var open: Bool
    @Namespace private var space

    init(stops: Set<PresentationDetent> = [.medium], open: Bool = false, @ViewBuilder words: () -> Words, @ViewBuilder sheet: @escaping (_ close: @escaping () -> Void) -> Inside) {
        self.stops = stops; self.words = words(); inside = sheet; _open = State(initialValue: open)
    }

    var body: some View {
        Button { open = true } label: { words.frame(maxWidth: .infinity) }
            .buttonStyle(.glassProminent).controlSize(.extraLarge)
            .matchedTransitionSource(id: "grow", in: space)
            // A sheet takes over the colour of the letters around its button, so it is set back here.
            .sheet(isPresented: $open) { inside { open = false }.foregroundStyle(Color.primary).presentationDetents(stops).navigationTransition(.zoom(sourceID: "grow", in: space)) }
    }
}

// MARK: In use

/// A boathouse on a lake, and the last boat of the morning.
struct D2Demo: View {
    @State private var hours = 2
    @State private var taken = Ask.state == "done"

    private func back(_ h: Int) -> String { (currentTime() + Double(h) * 3600).formatted(date: .omitted, time: .shortened) }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text(taken ? "Boat 3 is yours" : "One boat is left").font(.system(.largeTitle).weight(.bold)).tracking(-0.8).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
            Text(taken ? "It lies at the end of the landing stage. The oars are inside." : "Boat 3, wooden, for up to three people. The water is five degrees, so everybody wears a vest.").font(.title3).fixedSize(horizontal: false, vertical: true)
            GrowingSheet(stops: [.fraction(0.56), .large], open: Ask.state == "open") {
                Text(taken ? "Be back by \(back(hours))" : "Take it out").foregroundStyle(.black).contentTransition(.opacity)
            } sheet: { close in
                D2Form(hours: $hours, taken: $taken, back: back, close: close)
            }
            .tint(Color(red: 0.98, green: 0.80, blue: 0.22)).padding(.top, 14)
        }
        .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ZStack { Color.clear.pictureGround("lake.webp"); LinearGradient(colors: [.clear, .black.opacity(0.80)], startPoint: UnitPoint(x: 0.5, y: 0.42), endPoint: UnitPoint(x: 0.5, y: 0.9)) }.ignoresSafeArea() }
        .toolbarVisibility(.hidden, for: .tabBar)
        .sensoryFeedback(.success, trigger: taken) { $1 }
    }
}

private struct D2Form: View {
    @Binding var hours: Int
    @Binding var taken: Bool
    let back: (Int) -> String
    let close: () -> Void
    private let reach = [1: "Far enough to float in the middle and row home.", 2: "Far enough for the other shore, with time to get out.", 3: "Far enough for the waterfall at the end of the lake."]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text("How long?").font(.title.bold()).tracking(-0.4).accessibilityAddTraits(.isHeader)
                Picker("How long", selection: $hours) { Text("1 hour").tag(1); Text("2 hours").tag(2); Text("3 hours").tag(3) }.pickerStyle(.segmented).controlSize(.large)
                D2Lake(hours: hours).frame(height: 74)
                Text(reach[hours] ?? "").font(.title3).contentTransition(.opacity)
                LabeledContent("Back by", value: back(hours)).monospacedDigit().contentTransition(.numericText())
                Button { withAnimation(.smooth) { taken = true }; close() } label: { Text("Take it for \((Double(hours) * 9).formatted(.currency(code: "EUR").precision(.fractionLength(0))))").monospacedDigit().contentTransition(.numericText()).frame(maxWidth: .infinity) }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.extraLarge)
            }
            .fixedSize(horizontal: false, vertical: true).animation(.smooth, value: hours).padding(.horizontal, 24).padding(.top, 32).padding(.bottom, 16)
        }
        .scrollBounceBehavior(.basedOnSize).tint(Color(red: 0.0, green: 0.42, blue: 0.45)).sensoryFeedback(.selection, trigger: hours)
    }
}

/// How far one gets: out and back over the lake, seen from above.
private struct D2Lake: View {
    let hours: Int
    var body: some View {
        GeometryReader { room in
            let far: Double = room.size.width * [0.36, 0.66, 0.97][hours - 1]
            ZStack(alignment: .leading) {
                D2Shore().fill(Color(red: 0.20, green: 0.62, blue: 0.64).opacity(0.28))
                Capsule().strokeBorder(.tint, style: StrokeStyle(lineWidth: 2.5, lineCap: .round, dash: [1, 7])).frame(width: far - 16, height: 24).offset(x: 14)
                Image(systemName: "sailboat.fill").font(.title3).foregroundStyle(.tint).padding(4).offset(x: far - 28, y: -12)
            }
            .frame(maxHeight: .infinity)
        }
        .accessibilityHidden(true)
    }
}

nonisolated private struct D2Shore: Shape {
    func path(in r: CGRect) -> Path {
        func at(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: r.minX + x * r.width, y: r.minY + y * r.height) }
        return Path { p in
            p.move(to: at(0, 0.5)); p.addCurve(to: at(0.34, 0.10), control1: at(0.02, 0.02), control2: at(0.20, 0.14)); p.addCurve(to: at(0.72, 0.12), control1: at(0.48, 0.06), control2: at(0.58, 0.26)); p.addCurve(to: at(1, 0.46), control1: at(0.88, -0.04), control2: at(1, 0.16))
            p.addCurve(to: at(0.66, 0.90), control1: at(1, 0.86), control2: at(0.82, 1.02)); p.addCurve(to: at(0.30, 0.94), control1: at(0.52, 0.80), control2: at(0.42, 0.88)); p.addCurve(to: at(0, 0.5), control1: at(0.12, 1.04), control2: at(-0.02, 0.90)); p.closeSubpath()
        }
    }
}
