import SwiftUI

// MARK: The part. Copy from here.

/// A colour one can reckon with: how light it is, and what a person would call it.
nonisolated struct PaintTone: Hashable, Sendable {
    let r: Double, g: Double, b: Double
    var color: Color { Color(red: r, green: g, blue: b) }
    var light: Double { 0.2126 * pow(r, 2.2) + 0.7152 * pow(g, 2.2) + 0.0722 * pow(b, 2.2) }
    /// Black or white, whichever can be read on it.
    var ink: Color { light > 0.19 ? .black : .white }
    static func from(hue: Double, strong: Double, bright: Double) -> PaintTone {
        func part(_ n: Double) -> Double { let k = (n + hue * 6).truncatingRemainder(dividingBy: 6); return bright - bright * strong * max(0, min(k, 4 - k, 1)) }
        return PaintTone(r: part(5), g: part(3), b: part(1))
    }
    var words: String {
        let high = max(r, g, b), low = min(r, g, b), far = high - low, shade = high < 0.35 ? "dark " : high > 0.8 && low > 0.45 ? "pale " : ""
        if far < 0.09 { return high < 0.2 ? "black" : high > 0.9 ? "white" : shade + "grey" }
        var h = high == r ? (g - b) / far : high == g ? 2 + (b - r) / far : 4 + (r - g) / far; if h < 0 { h += 6 }
        let names = [(0.35, "red"), (0.75, high < 0.6 ? "brown" : "orange"), (1.15, high < 0.55 ? "olive" : "yellow"), (2.6, "green"), (3.25, "blue green"), (4.25, "blue"), (4.9, "violet"), (5.6, "pink"), (6.1, "red")]
        return shade + (far < 0.25 ? "dusty " : "") + (names.first { h <= $0.0 }?.1 ?? "red")
    }
}

/// A paint chart instead of a rainbow. Slide over the chips; the one under the finger lifts, and what one sees is exactly what one gets.
///
///     PaintChart(tone: $tone)
///     PhotoPaint(picture: image, tone: $tone)      // take it from a photograph, with a glass over the finger
///     PictureColours(image)?.main(6)               // the six colours a picture is made of
///
/// To VoiceOver both are the system's own colour picker. Nothing moves that a finger does not move.
struct PaintChart: View {
    @Binding var tone: PaintTone
    @State private var at: Int?
    static let across = 12, down = 8
    static let chips: [PaintTone] = (0..<across * down).map { i in
        let row = Double(i / across) / Double(down - 1), hue = Double(i % across) / Double(across)
        if i % across == across - 1 { let v = 0.97 - 0.88 * row; return PaintTone(r: v, g: v * 0.99, b: v * 0.97) }
        return .from(hue: hue * 1.06 + 0.005, strong: 0.16 + 0.62 * min(1, row * 1.7), bright: 0.97 - 0.74 * max(0, row - 0.30) / 0.70)
    }

    var body: some View {
        GeometryReader { room in
            let w = room.size.width / Double(PaintChart.across), h = room.size.height / Double(PaintChart.down)
            ZStack(alignment: .topLeading) {
                Canvas { space, _ in for (i, chip) in PaintChart.chips.enumerated() { let box = CGRect(x: w * Double(i % PaintChart.across), y: h * Double(i / PaintChart.across), width: w, height: h).insetBy(dx: 1.5, dy: 1.5); space.fill(Path(roundedRect: box, cornerRadius: 3), with: .color(chip.color)) } }
                if let i = at ?? PaintChart.chips.firstIndex(of: tone) {
                    let up = at == nil ? 1.25 : 1.9
                    RoundedRectangle(cornerRadius: 6).fill(PaintChart.chips[i].color).overlay { RoundedRectangle(cornerRadius: 6).strokeBorder(PaintChart.chips[i].ink, lineWidth: 2) }.frame(width: w * up, height: h * up).position(x: w * (Double(i % PaintChart.across) + 0.5), y: h * (Double(i / PaintChart.across) + 0.5) - (at == nil ? 0 : h * 1.1)).allowsHitTesting(false)
                }
            }
            .contentShape(.rect).gesture(DragGesture(minimumDistance: 0).onChanged { finger in
                let x = min(PaintChart.across - 1, max(0, Int(finger.location.x / w))), y = min(PaintChart.down - 1, max(0, Int(finger.location.y / h))); at = y * PaintChart.across + x; tone = PaintChart.chips[y * PaintChart.across + x]
            }.onEnded { _ in withAnimation(.snappy(duration: 0.2)) { at = nil } })
        }
        .sensoryFeedback(.selection, trigger: at) { $1 != nil }.accessibilityRepresentation { SystemPaint(tone: $tone) }
    }
}

/// The system's picker, for VoiceOver and for exact numbers.
struct SystemPaint: View {
    @Binding var tone: PaintTone
    @Environment(\.self) private var around
    var body: some View { ColorPicker("Colour", selection: Binding { tone.color } set: { let c = $0.resolve(in: around); tone = PaintTone(r: Double(c.red), g: Double(c.green), b: Double(c.blue)) }, supportsOpacity: false) }
}

/// A photograph to take a colour from.
struct PhotoPaint: View {
    let picture: UIImage
    @Binding var tone: PaintTone
    @State private var spot: CGPoint?
    @State private var colours: PictureColours?
    init(picture: UIImage, tone: Binding<PaintTone>, spot: CGPoint? = nil) { self.picture = picture; _tone = tone; _spot = State(initialValue: spot) }

    var body: some View {
        GeometryReader { room in
            let k = max(room.size.width / picture.size.width, room.size.height / picture.size.height), big = CGSize(width: picture.size.width * k, height: picture.size.height * k), dx = (big.width - room.size.width) / 2, dy = (big.height - room.size.height) / 2
            ZStack(alignment: .topLeading) {
                Image(uiImage: picture).resizable().frame(width: big.width, height: big.height).offset(x: -dx, y: -dy)
                if let spot {
                    let at = CGPoint(x: spot.x * room.size.width, y: spot.y * room.size.height), lens = 112.0
                    Color.clear.frame(width: lens, height: lens).overlay { Image(uiImage: picture).resizable().interpolation(.none).frame(width: big.width * 4, height: big.height * 4).offset(x: (big.width / 2 - dx - at.x) * 4, y: (big.height / 2 - dy - at.y) * 4) }
                        .clipShape(.circle).overlay { Circle().stroke(tone.color, lineWidth: 12); Circle().stroke(.white, lineWidth: 2).padding(-6); Circle().fill(.white).frame(width: 5, height: 5) }
                        .position(x: min(room.size.width - 66, max(66, at.x)), y: at.y < 150 ? at.y + 92 : at.y - 92).allowsHitTesting(false)
                    Circle().stroke(.white, lineWidth: 2).frame(width: 14, height: 14).position(at).allowsHitTesting(false)
                }
            }
            .frame(width: room.size.width, height: room.size.height, alignment: .topLeading).clipped().contentShape(.rect)
            .gesture(DragGesture(minimumDistance: 0).onChanged { finger in
                let x = min(1, max(0, finger.location.x / room.size.width)), y = min(1, max(0, finger.location.y / room.size.height)); spot = CGPoint(x: x, y: y)
                if let found = colours?.at((x * room.size.width + dx) / big.width, (y * room.size.height + dy) / big.height) { tone = found }
            })
        }
        .task { colours = PictureColours(picture) }.sensoryFeedback(.selection, trigger: tone.words).accessibilityRepresentation { SystemPaint(tone: $tone) }
    }
}

/// A small copy of a picture whose colours can be asked for.
nonisolated struct PictureColours {
    private let wide: Int, high: Int, bytes: [UInt8]
    init?(_ image: UIImage, wide: Int = 160) {
        guard let picture = image.cgImage else { return nil }
        let high = max(1, wide * picture.height / max(1, picture.width)); var bytes = [UInt8](repeating: 0, count: wide * high * 4)
        let drawn = bytes.withUnsafeMutableBytes { raw -> Bool in
            guard let page = CGContext(data: raw.baseAddress, width: wide, height: high, bitsPerComponent: 8, bytesPerRow: wide * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return false }
            page.draw(picture, in: CGRect(x: 0, y: 0, width: wide, height: high)); return true
        }
        guard drawn else { return nil }; self.wide = wide; self.high = high; self.bytes = bytes
    }
    func at(_ x: Double, _ y: Double) -> PaintTone { let i = (min(high - 1, max(0, Int(y * Double(high)))) * wide + min(wide - 1, max(0, Int(x * Double(wide))))) * 4; return PaintTone(r: Double(bytes[i]) / 255, g: Double(bytes[i + 1]) / 255, b: Double(bytes[i + 2]) / 255) }
    /// The colours there is most of, each clearly different from the ones before.
    func main(_ many: Int) -> [PaintTone] {
        var boxes: [Int: (n: Int, r: Int, g: Int, b: Int)] = [:]
        for i in stride(from: 0, to: bytes.count, by: 4) { let r = Int(bytes[i]), g = Int(bytes[i + 1]), b = Int(bytes[i + 2]), key = r / 43 * 36 + g / 43 * 6 + b / 43; let old = boxes[key] ?? (0, 0, 0, 0); boxes[key] = (old.n + 1, old.r + r, old.g + g, old.b + b) }
        var out: [PaintTone] = []
        for box in boxes.values.sorted(by: { $0.n > $1.n }) {
            let n = Double(box.n) * 255, tone = PaintTone(r: Double(box.r) / n, g: Double(box.g) / n, b: Double(box.b) / n)
            if out.allSatisfy({ abs($0.r - tone.r) + abs($0.g - tone.g) + abs($0.b - tone.b) > 0.42 }) { out.append(tone) }; if out.count == many { break }
        }
        return out
    }
}

// MARK: In use

/// A front door that needs new paint.
struct H6Demo: View {
    nonisolated enum Way: String, CaseIterable { case chart = "Chart", photo = "Photograph", few = "Six" }
    @State private var way: Way = Ask.state == "photo" ? .photo : Ask.state == "six" ? .few : .chart
    @State private var tone = Ask.state == "photo" ? PaintTone(r: 0.80, g: 0.16, b: 0.09) : PaintChart.chips[31]
    @State private var six: [PaintTone] = []
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            H6Door(tone: tone).frame(maxHeight: .infinity)
            Text("A \(tone.words) door").font(.title.bold()).fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24)
            Picker("Where the colour comes from", selection: $way) { ForEach(Way.allCases, id: \.self) { Text($0.rawValue).tag($0) } }.pickerStyle(.segmented).padding(.horizontal, 24)
            Group {
                switch way {
                case .chart: PaintChart(tone: $tone).padding(.horizontal, 24)
                case .photo: if let picture = Photo.read("poppies.webp") { PhotoPaint(picture: picture, tone: $tone, spot: Ask.state == "photo" ? CGPoint(x: 0.60, y: 0.44) : nil).clipShape(.rect(cornerRadius: 12)).padding(.horizontal, 24) }
                case .few: swatches.padding(.horizontal, 24)
                }
            }
            .frame(height: 280)
        }
        .padding(.bottom, 10).background(Color(.systemBackground)).ignoresSafeArea(edges: .top).animation(.smooth(duration: 0.25), value: way)
        .toolbar { SystemPaint(tone: $tone).labelsHidden() }.toolbar(.hidden, for: .tabBar)
        .task { six = Photo.read("poppies.webp").flatMap { PictureColours($0) }?.main(6) ?? [] }
    }

    /// Painted strips, the way they are tried out on a wall.
    private var swatches: some View {
        HStack(spacing: 10) {
            ForEach(six, id: \.self) { one in
                Button { tone = one } label: { UnevenRoundedRectangle(topLeadingRadius: 4, bottomLeadingRadius: 22, bottomTrailingRadius: 14, topTrailingRadius: 6).fill(one.color).overlay(alignment: .top) { if one == tone { Image(systemName: "checkmark").font(.title3.bold()).foregroundStyle(one.ink).padding(.top, 14) } }.padding(.bottom, one == tone ? 0 : 34).contentShape(.rect) }
                    .buttonStyle(.plain).accessibilityLabel(one.words).accessibilityAddTraits(one == tone ? .isSelected : [])
            }
        }
        .animation(.snappy, value: tone).sensoryFeedback(.selection, trigger: tone)
    }
}

/// The door itself, in a plastered wall.
private struct H6Door: View {
    let tone: PaintTone
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        GeometryReader { room in
            let h = room.size.height * 0.80, w = h * 0.47, edge = tone.light > 0.5 ? 0.16 : 0.30
            ZStack(alignment: .bottom) {
                scheme == .dark ? Color(red: 0.24, green: 0.23, blue: 0.22) : Color(red: 0.88, green: 0.85, blue: 0.80)
                Rectangle().fill(scheme == .dark ? Color(white: 0.15) : Color(white: 0.62)).frame(height: room.size.height * 0.05)
                ZStack {
                    Rectangle().fill(tone.color)
                    VStack(spacing: w * 0.09) {
                        HStack(spacing: w * 0.09) { ForEach(0..<2, id: \.self) { _ in Rectangle().fill(Color(red: 0.16, green: 0.20, blue: 0.24)).overlay(alignment: .topLeading) { Rectangle().fill(.white.opacity(0.22)).frame(width: w * 0.12).rotationEffect(.degrees(24)).offset(x: w * 0.06) }.clipped() } }.frame(height: h * 0.20)
                        ForEach(0..<2, id: \.self) { _ in HStack(spacing: w * 0.09) { ForEach(0..<2, id: \.self) { _ in Rectangle().fill(.black.opacity(0.07)).overlay { Rectangle().strokeBorder(LinearGradient(colors: [.black.opacity(edge), .white.opacity(0.28)], startPoint: .topLeading, endPoint: .bottomTrailing), lineWidth: 2.5) } } } }
                    }
                    .padding(w * 0.12)
                    Circle().fill(Color(red: 0.86, green: 0.70, blue: 0.36)).frame(width: w * 0.09).offset(x: w * 0.41, y: h * 0.06)
                }
                .frame(width: w, height: h).padding([.horizontal, .top], w * 0.05).background(.white.opacity(scheme == .dark ? 0.75 : 1)).padding(.bottom, room.size.height * 0.05)
            }
        }
        .accessibilityElement().accessibilityLabel("The door in \(tone.words)")
    }
}
