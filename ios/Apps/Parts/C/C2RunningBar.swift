import SwiftUI

// MARK: The part. Copy from here.

/// The bar that rides above the tabs while something is running. It shows the thing itself, what it is doing and the one press that is needed most.
///
///     TabView { … }.tabViewBottomAccessory {
///         RunningBar("Developer", note: "Turn it at 6:00", figure: "6:24", act: "Pause", symbol: "pause.fill", press: pause, open: { full = true }) { Thumbnail() }
///     }
///
/// When the tab bar shrinks the note goes and the figure stays. VoiceOver reads the bar as one button and the press as a second.
struct RunningBar<Mark: View>: View {
    let title: String, note: String, figure: String, act: String, symbol: String
    let press: () -> Void, open: () -> Void
    let mark: Mark
    @Environment(\.tabViewBottomAccessoryPlacement) private var place

    init(_ title: String, note: String, figure: String = "", act: String, symbol: String, press: @escaping () -> Void, open: @escaping () -> Void, @ViewBuilder mark: () -> Mark) {
        self.title = title; self.note = note; self.figure = figure; self.act = act; self.symbol = symbol; self.press = press; self.open = open; self.mark = mark()
    }

    private var small: Bool { place == .inline }

    var body: some View {
        HStack(spacing: 4) {
            Button(action: open) {
                HStack(spacing: 10) {
                    mark.frame(width: small ? 26 : 34, height: small ? 26 : 34).clipShape(.rect(cornerRadius: small ? 6 : 8)).accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 0) {
                        Text(title).font(.subheadline.weight(.semibold))
                        if !small { Text(note).font(.caption).foregroundStyle(.secondary) }
                    }
                    .lineLimit(1)
                    Spacer(minLength: 4)
                    if !figure.isEmpty { Text(figure).font(.body.weight(.medium)).monospacedDigit().contentTransition(.numericText(countsDown: true)).lineLimit(1).layoutPriority(1) }
                }
                .frame(maxHeight: .infinity).contentShape(.rect)
            }
            .accessibilityHint("Opens it in full")
            Button(act, systemImage: symbol, action: press).labelStyle(.iconOnly).font(.body.weight(.semibold)).contentTransition(.symbolEffect(.replace)).frame(minWidth: 44, minHeight: 44).contentShape(.rect)
        }
        .buttonStyle(.plain).padding(.leading, small ? 10 : 12).padding(.trailing, 4)
        // The bar has one fixed height, so the letters in it stop growing here. The full page has them large.
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
    }
}

// MARK: In use

/// A darkroom. Paper lies in the developer and the picture comes up slowly, in the bar as well.
struct C2Demo: View {
    @Environment(\.dismiss) private var leave
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var tab = Ask.state == "times" ? 1 : 0
    @State private var radio = Ask.state?.hasPrefix("radio") == true
    @State private var full = Ask.state == "full" || Ask.state == "radiofull"
    @State private var start = currentTime() - 52
    @State private var stopped: Double?
    @State private var quiet = false
    @Namespace private var space
    private static let whole = 90.0

    var body: some View {
        TabView(selection: $tab) {
            Tab("Negatives", systemImage: "film", value: 0) { NavigationStack { C2Strips().toolbar { bars }.navigationTitle("Roll 14") } }
            Tab("Times", systemImage: "timer", value: 1) { NavigationStack { C2Times().toolbar { bars }.navigationTitle("Times") } }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
        .tabViewBottomAccessory { bar.matchedTransitionSource(id: "running", in: space) }
        .fullScreenCover(isPresented: $full) { page.navigationTransition(.zoom(sourceID: "running", in: space)) }
        .tint(Color(red: 1, green: 0.34, blue: 0.22)).environment(\.colorScheme, .dark)
        .toolbarVisibility(.hidden, for: .navigationBar)
    }

    @ToolbarContentBuilder private var bars: some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) { WayOut(leave) }
        ToolbarItem(placement: .topBarTrailing) { Menu("What is running", systemImage: "ellipsis") { Picker("What is running", selection: $radio) { Text("A print in the developer").tag(false); Text("The radio").tag(true) } } }
    }

    private func left(_ moment: Date) -> Double { stopped ?? max(0, Self.whole - (Launch.now ?? moment).timeIntervalSince(start)) }
    private func clock(_ s: Double) -> String { Duration.seconds(s.rounded(.up)).formatted(.time(pattern: .minuteSecond)) }
    private func hold() { if let s = stopped { start = currentTime() - (Self.whole - s); stopped = nil } else { let s = left(.now); if s > 0 { stopped = s } else { start = currentTime() } } }

    private var bar: some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let s = left(moment.date)
            if radio {
                RunningBar("Slow strings until two", note: "Night programme, live", act: quiet ? "Play" : "Pause", symbol: quiet ? "play.fill" : "pause.fill", press: { quiet.toggle() }, open: { full = true }) { C2Waves(still: true) }
            } else {
                RunningBar(s > 0 ? "In the developer" : "Now the stop bath", note: s > 0 ? "Rock the tray gently" : "The picture is up", figure: clock(s), act: s == 0 ? "Start again" : stopped == nil ? "Pause" : "Go on", symbol: s == 0 ? "arrow.counterclockwise" : stopped == nil ? "pause.fill" : "play.fill", press: hold, open: { full = true }) { C2Print(come: 1 - s / Self.whole) }
            }
        }
    }

    private var page: some View {
        NavigationStack {
            TimelineView(.periodic(from: .now, by: 1)) { moment in
                let s = left(moment.date)
                VStack(alignment: .leading, spacing: 8) {
                    if radio { C2Waves(still: quiet || calm).frame(maxHeight: .infinity) } else { C2Print(come: 1 - s / Self.whole).padding(10).background(Color(red: 0.86, green: 0.20, blue: 0.13)).frame(maxHeight: .infinity).accessibilityLabel("The print, \(Int((1 - s / Self.whole) * 100)) percent developed") }
                    Text(radio ? "Slow strings until two" : s > 0 ? "\(clock(s)) in the developer" : "Lift it out now").font(.largeTitle.bold()).tracking(-0.5).monospacedDigit().contentTransition(.numericText(countsDown: true)).fixedSize(horizontal: false, vertical: true).padding(.top, 16)
                    Text(radio ? "After that the shipping forecast, and then nothing until six." : s > 0 ? "Rock the tray gently. Judge it by the clock, everything looks too dark in here." : "Let it drip for ten seconds, then into the stop bath.").font(.title3).fixedSize(horizontal: false, vertical: true)
                    Button { if radio { quiet.toggle() } else { hold() } } label: { Text(radio ? (quiet ? "Play" : "Pause") : s == 0 ? "Next print" : stopped == nil ? "Stop the clock" : "Go on").frame(maxWidth: .infinity) }.buttonStyle(.glass).controlSize(.extraLarge).padding(.top, 12)
                }
                .foregroundStyle(Color(red: 1, green: 0.62, blue: 0.52)).padding(24)
            }
            .background(C2Print.dark)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Make it small", systemImage: "chevron.down") { full = false } } }
        }
        .environment(\.colorScheme, .dark)
    }
}

/// Paper in the bath: first blank, then the darkest parts, then all of it.
private struct C2Print: View {
    let come: Double
    static let dark = Color(red: 0.10, green: 0.012, blue: 0.012)
    var body: some View {
        let c = min(1, max(0, come)), k = c * c * (3 - 2 * c)
        Color.white.overlay { Photo("lake.webp").scaledToFill().grayscale(1).contrast(0.7 + 0.5 * k).opacity(0.03 + 0.97 * k) }
            .clipped().colorMultiply(Color(red: 0.94, green: 0.22, blue: 0.14)).animation(.linear(duration: 1), value: come)
    }
}

private struct C2Waves: View {
    let still: Bool
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 30, paused: still)) { moment in
            let t = still ? 0.8 : moment.date.timeIntervalSinceReferenceDate
            Canvas { space, size in
                let wide: Double = size.width, tall: Double = size.height
                for line in 0..<5 {
                    let n = Double(line), f: Double = 1.6 + n * 0.55, y0: Double = tall * (n + 1) / 6, high: Double = tall * 0.055
                    var way = Path(); way.move(to: CGPoint(x: 0, y: y0))
                    for i in 0...120 {
                        let u: Double = Double(i) / 120, swing: Double = sin(u * f * 12 + t * f * 2)
                        way.addLine(to: CGPoint(x: u * wide, y: y0 + sin(u * .pi) * swing * high))
                    }
                    space.stroke(way, with: .color(Color(red: 1, green: 0.36, blue: 0.24)), lineWidth: max(1, tall / 140))
                }
            }
        }
        .accessibilityHidden(true)
    }
}

/// Strips of film laid on the table, dark where the world was bright.
private struct C2Strips: View {
    private let strips = [["lake.webp", "wood.webp"], ["high.webp", "barn.webp"], ["place-19.webp", "shore.webp"], ["fern.webp", "place-12.webp"], ["poppies.webp", "agave.webp"]]
    var body: some View {
        ScrollView {
            VStack(spacing: 22) {
                ForEach(strips.indices, id: \.self) { i in
                    VStack(spacing: 7) {
                        holes
                        HStack(spacing: 6) { ForEach(strips[i], id: \.self) { file in Color.clear.aspectRatio(1.5, contentMode: .fit).pictureGround(file).grayscale(1).colorInvert().contrast(0.9).clipShape(.rect(cornerRadius: 3)) } }
                        holes
                    }
                    .padding(.vertical, 6).background(.white.opacity(0.16)).colorMultiply(Color(red: 1, green: 0.27, blue: 0.17))
                    .offset(x: i.isMultiple(of: 2) ? -14 : 10).accessibilityElement().accessibilityLabel("Film strip \(i + 1), frames \(i * 2 + 1) and \(i * 2 + 2)")
                }
            }
            .padding(.vertical, 12)
        }
        .background(C2Print.dark)
    }
    private var holes: some View { HStack(spacing: 0) { ForEach(0..<17, id: \.self) { _ in RoundedRectangle(cornerRadius: 1.5).fill(C2Print.dark).frame(width: 9, height: 7).frame(maxWidth: .infinity) } } }
}

private struct C2Times: View {
    var body: some View {
        List {
            Group {
            Section("Paper") { LabeledContent("Developer", value: "1 min 30 s"); LabeledContent("Stop bath", value: "15 s"); LabeledContent("Fixer", value: "2 min"); LabeledContent("Wash", value: "4 min") }
            Section("Film") { LabeledContent("Developer at 20°", value: "9 min 30 s"); LabeledContent("Stop bath", value: "30 s"); LabeledContent("Fixer", value: "5 min") }
            }
            .listRowBackground(Color.white.opacity(0.08))
        }
        .scrollContentBackground(.hidden).background(C2Print.dark)
    }
}
