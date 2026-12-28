import SwiftUI

// MARK: The part. Copy from here.

extension View {
    /// Explains one small spot. On a wide screen it is a popover whose arrow touches that very spot; on a phone the same content comes as a sheet that is just as tall as its words. One source, one state.
    ///
    ///     Chart().spotNote(shown: $shown, at: rectOfTheStitch) { StitchNote(stitch) }
    ///
    /// `at` is in the coordinates of the view it is put on; leave it out to point at the whole view. VoiceOver moves into the note and, when it closes, back to where it was.
    func spotNote<C: View>(shown: Binding<Bool>, at spot: CGRect? = nil, @ViewBuilder note: @escaping () -> C) -> some View { modifier(SpotNote(shown: shown, spot: spot, note: note)) }
}

private struct SpotNote<Note: View>: ViewModifier {
    @Binding var shown: Bool
    let spot: CGRect?
    let note: () -> Note
    @State private var tall = 300.0
    @Environment(\.horizontalSizeClass) private var width

    init(shown: Binding<Bool>, spot: CGRect?, note: @escaping () -> Note) { _shown = shown; self.spot = spot; self.note = note }

    private var anchor: PopoverAttachmentAnchor { if let spot { return .rect(.rect(spot)) } else { return .rect(.bounds) } }

    func body(content: Content) -> some View {
        content.popover(isPresented: $shown, attachmentAnchor: anchor, arrowEdge: .top) {
            ScrollView { note().fixedSize(horizontal: false, vertical: true).onGeometryChange(for: Double.self) { $0.size.height } action: { tall = $0 } }
                .scrollBounceBehavior(.basedOnSize)
                .frame(width: width == .regular ? 340 : nil, height: width == .regular ? min(tall, 520) : nil)
                .presentationCompactAdaptation(.sheet).presentationDetents([.height(tall + 16)]).presentationDragIndicator(.visible).presentationBackground(.thickMaterial)
        }
    }
}

// MARK: In use

nonisolated private enum D4Sign: String, CaseIterable, Identifiable {
    case ground, star, thumb, together
    var id: String { rawValue }
    var name: String { switch self { case .ground: "Green stitch"; case .star: "White stitch"; case .thumb: "Thumb opening"; case .together: "Two together" } }
    var short: String { switch self { case .ground: "Knit it in green"; case .star: "Knit it in white"; case .thumb: "Six stitches on spare yarn"; case .together: "The tip gets narrower" } }
    var words: String {
        switch self {
        case .ground: "One plain stitch in green. Carry the white yarn behind it and leave it loose, or the mitten will not stretch."
        case .star: "One plain stitch in white. When more than four greens follow, lay the white yarn over the green once at the back, so no finger catches in it."
        case .thumb: "Knit these six stitches with a piece of red yarn, slide them back, and knit them again in green. At the end you pull the red out, and there is the hole for the thumb."
        case .together: "Put the needle through two stitches at once and knit them as one. Here it leans to the side of the tip."
        }
    }
    static func at(_ c: Int, _ r: Int) -> D4Sign {
        let x = abs(c - 12), y = abs(r - 10), high = max(x, y), low = min(x, y)
        if r == 17, (16...21).contains(c) { return .thumb }
        if r < 3, x == 9 + r { return .together }
        if x == 0, y == 0 { return .star }
        if low >= 1, low <= 4, high > low, high <= low + 4, high <= 7 { return .star }
        if x + y == 13 { return .star }
        for corner in [(12, 0), (12, 10), (0, 10)] { let d = abs(x - corner.0) + abs(y - corner.1); if d == 0 || d == 2 { return .star } }
        return .ground
    }
}

/// A knitting chart, knitted from the bottom up. Press a stitch that you do not know.
struct D4Demo: View {
    @State private var done = 16
    @State private var picked: (c: Int, r: Int)? = Ask.state == "open" ? (18, 17) : nil
    @State private var shown = false
    @State private var wide = 400.0

    private var cell: CGSize { CGSize(width: wide / 25, height: wide / 25 * 0.84) }
    private func box(_ at: (c: Int, r: Int)) -> CGRect { CGRect(x: Double(at.c) * cell.width, y: Double(at.r) * cell.height, width: cell.width, height: cell.height) }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                D4Chart(done: done, picked: picked.map(box)).frame(height: cell.height * 21)
                    .onGeometryChange(for: Double.self) { $0.size.width } action: { wide = $0 }
                    .contentShape(.rect).gesture(SpatialTapGesture().onEnded { tap in open(Int(tap.location.x / cell.width), Int(tap.location.y / cell.height)) })
                    .accessibilityElement().accessibilityLabel("Chart with a star, 21 rows. \(done) rows are knitted.")
                    .spotNote(shown: $shown, at: picked.map(box)) { D4Note(sign: picked.map { D4Sign.at($0.c, $0.r) } ?? .ground, place: picked.map { "Row \(21 - $0.r), stitch \(25 - $0.c)" } ?? "") }
                Text("What the stitches mean").font(.title2.bold()).tracking(-0.3).accessibilityAddTraits(.isHeader).padding(.horizontal, 20).padding(.top, 26).padding(.bottom, 6)
                ForEach(D4Sign.allCases) { s in
                    Button { let first = ["ground": (12, 5), "star": (12, 10), "thumb": (18, 17), "together": (3, 0)][s.id] ?? (12, 10); open(first.0, first.1) } label: {
                        HStack(spacing: 16) {
                            D4Stitches(signs: [s]).frame(width: 34, height: 30).accessibilityHidden(true)
                            VStack(alignment: .leading, spacing: 1) { Text(s.name).font(.headline); Text(s.short).font(.subheadline).foregroundStyle(.secondary) }
                            Spacer(minLength: 0)
                        }
                        .padding(.vertical, 10).contentShape(.rect)
                    }
                    .buttonStyle(.plain).padding(.horizontal, 20)
                }
            }
            .padding(.bottom, 12)
        }
        .safeAreaBar(edge: .bottom) {
            Button { withAnimation(.snappy) { done = done < 21 ? done + 1 : 0 } } label: { Text(done < 21 ? "Row \(done + 1) is done" : "Start the other mitten").monospacedDigit().contentTransition(.numericText()).frame(maxWidth: .infinity) }
                .buttonStyle(.glassProminent).tint(Color(red: 0.76, green: 0.15, blue: 0.13)).controlSize(.extraLarge).padding(.horizontal, 20).padding(.bottom, 8)
        }
        .navigationTitle("Left mitten, the back").toolbarTitleDisplayMode(.inline)
        .sensoryFeedback(.impact(weight: .light), trigger: done).sensoryFeedback(.selection, trigger: shown) { $1 }
        .onChange(of: shown) { _, now in if !now { picked = nil } }
        .task { if picked != nil { try? await Task.sleep(for: .milliseconds(900)); shown = true } }
    }
    private func open(_ c: Int, _ r: Int) { guard (0..<25).contains(c), (0..<21).contains(r) else { return }; picked = (c, r); shown = true }
}

private struct D4Note: View {
    let sign: D4Sign, place: String
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            D4Stitches(signs: sign == .thumb ? [.ground, .thumb, .thumb, .thumb, .ground] : sign == .together ? [.ground, .ground, .together, .star, .ground] : sign == .star ? [.ground, .star, .star, .star, .ground] : [.star, .ground, .ground, .ground, .star]).frame(height: 78).frame(maxWidth: .infinity).clipShape(.rect(cornerRadius: 14)).accessibilityHidden(true).padding(.bottom, 8)
            Text(sign.name).font(.title2.bold()).tracking(-0.3).accessibilityAddTraits(.isHeader)
            Text(sign.words).lineHeight(.multiple(factor: 1.3))
            Text(place).font(.subheadline).foregroundStyle(.secondary).monospacedDigit()
        }
        .padding(.horizontal, 24).padding(.top, 30).padding(.bottom, 14)
    }
}

/// The whole chart. Knitted rows are wool, the others only marks on paper.
private struct D4Chart: View {
    let done: Int, picked: CGRect?
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        Canvas { space, size in
            let w: Double = size.width / 25, h: Double = size.height / 21, line: Double = Double(21 - done) * h
            space.fill(Path(CGRect(x: 0, y: line, width: size.width, height: size.height - line)), with: .color(D4Wool.gap))
            for r in 0..<21 {
                for c in 0..<25 {
                    let box = CGRect(x: Double(c) * w, y: Double(r) * h, width: w, height: h), sign = D4Sign.at(c, r)
                    if r >= 21 - done { D4Wool.stitch(space, box, sign) } else if sign != .ground {
                        let ink: Color = sign == .thumb ? D4Wool.red : .primary.opacity(sign == .together ? 0.9 : 0.42), mark = box.insetBy(dx: w * 0.27, dy: h * 0.22)
                        if sign == .together { space.stroke(Path { $0.move(to: CGPoint(x: mark.minX, y: mark.maxY)); $0.addLine(to: CGPoint(x: mark.maxX, y: mark.minY)) }, with: .color(ink), lineWidth: 2) } else { space.fill(Path(ellipseIn: mark), with: .color(ink)) }
                    }
                }
            }
            if let picked { space.stroke(Path(roundedRect: picked.insetBy(dx: -4, dy: -4), cornerRadius: 6), with: .color(.white), lineWidth: 5); space.stroke(Path(roundedRect: picked.insetBy(dx: -4, dy: -4), cornerRadius: 6), with: .color(D4Wool.red), lineWidth: 3) }
        }
        .background(scheme == .dark ? Color(white: 0.11) : Color(red: 0.91, green: 0.95, blue: 0.93))
    }
}

private struct D4Stitches: View {
    let signs: [D4Sign]
    var body: some View {
        Canvas { space, size in
            space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(D4Wool.gap))
            let h: Double = size.height, w: Double = signs.count == 1 ? size.width : h * 1.12, left: Double = (size.width - w * Double(signs.count)) / 2
            // The row goes on to both sides, in green.
            var x = left; while x > 0 { x -= w; D4Wool.stitch(space, CGRect(x: x, y: 0, width: w, height: h), .ground) }
            var y = left + w * Double(signs.count); while y < size.width { D4Wool.stitch(space, CGRect(x: y, y: 0, width: w, height: h), .ground); y += w }
            for (i, s) in signs.enumerated() { D4Wool.stitch(space, CGRect(x: left + Double(i) * w, y: 0, width: w, height: h), s) }
        }
        .clipShape(.rect(cornerRadius: 6))
    }
}

/// One knitted stitch is two fat drops that lean on each other.
nonisolated private enum D4Wool {
    static let gap = Color(red: 0.02, green: 0.16, blue: 0.14), green = Color(red: 0.05, green: 0.36, blue: 0.30), white = Color(red: 0.95, green: 0.96, blue: 0.94), red = Color(red: 0.84, green: 0.16, blue: 0.14)
    static func stitch(_ space: GraphicsContext, _ b: CGRect, _ sign: D4Sign) {
        let ink = sign == .star ? white : sign == .thumb ? red : green
        for side in [-1.0, 1.0] {
            let lean: Double = sign == .together ? 0.22 : 0
            let leg = drop(b, side, lean)
            space.fill(leg, with: .color(ink)); if side > 0 { space.fill(leg, with: .color(.black.opacity(sign == .star ? 0.10 : 0.20))) }
        }
        if sign == .together { space.stroke(Path { $0.move(to: CGPoint(x: b.minX + b.width * 0.2, y: b.maxY - b.height * 0.12)); $0.addLine(to: CGPoint(x: b.maxX - b.width * 0.16, y: b.minY + b.height * 0.14)) }, with: .color(white), style: StrokeStyle(lineWidth: max(1.5, b.width * 0.1), lineCap: .round)) }
    }
    private static func drop(_ b: CGRect, _ side: Double, _ lean: Double) -> Path {
        func at(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: b.midX + (side * x + lean * (0.5 - y)) * b.width, y: b.minY + y * b.height) }
        return Path { p in p.move(to: at(0.02, 1.16)); p.addCurve(to: at(0.40, -0.02), control1: at(0.02, 0.62), control2: at(0.16, 0.10)); p.addCurve(to: at(0.02, 1.16), control1: at(0.62, 0.36), control2: at(0.44, 0.84)); p.closeSubpath() }
    }
}
