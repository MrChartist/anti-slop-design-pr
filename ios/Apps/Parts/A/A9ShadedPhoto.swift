import SwiftUI

// MARK: The part. Copy from here.

/// A photograph with words on it. It looks at the part of the picture that lies behind the words, and lays exactly as much shade there as white words need, in a dark tone taken from the picture itself. A dark picture gets none.
///
///     ShadedPhoto(picture) { Text("The agave in May").font(.largeTitle.bold()) }
///
/// Measured again when the text grows or the space changes. Aims at 5 to 1 on the brightest places. The picture is hidden from VoiceOver: say in the words, or in a label, what it shows.
struct ShadedPhoto<Words: View>: View {
    let picture: UIImage, shaded: Bool, words: Words
    @State private var room = CGSize.zero
    @State private var tall = 0.0
    @State private var shade = PhotoShade(tone: .black, much: 0)

    init(_ picture: UIImage, shaded: Bool = true, @ViewBuilder words: () -> Words) { self.picture = picture; self.shaded = shaded; self.words = words() }

    var body: some View {
        Color.clear
            .overlay { Image(uiImage: picture).resizable().scaledToFill().accessibilityHidden(true) }
            .overlay(alignment: .bottom) { cover.opacity(shaded ? 1 : 0).animation(.smooth, value: shaded) }
            .overlay(alignment: .bottomLeading) { words.foregroundStyle(.white).onGeometryChange(for: Double.self) { $0.size.height } action: { tall = $0; measure() } }
            .clipped()
            .onGeometryChange(for: CGSize.self) { $0.size } action: { room = $0; measure() }
    }

    /// Full strength behind the words, then a long soft end above them.
    private var cover: some View {
        let ink = shade.tone, much = shade.much
        return VStack(spacing: 0) {
            LinearGradient(stops: [.init(color: ink.opacity(0), location: 0), .init(color: ink.opacity(much * 0.16), location: 0.3), .init(color: ink.opacity(much * 0.62), location: 0.68), .init(color: ink.opacity(much), location: 1)], startPoint: .top, endPoint: .bottom).frame(height: 170)
            ink.opacity(much).frame(height: tall)
        }
        .allowsHitTesting(false).accessibilityHidden(true)
    }
    private func measure() { if room.width > 0, tall > 0, let found = PhotoShade.measure(picture, room: room, tall: tall) { shade = found } }
}

nonisolated struct PhotoShade {
    let tone: Color, much: Double

    /// Reads the strip behind the words as 24 by 24 small squares and takes nearly the brightest of them.
    static func measure(_ picture: UIImage, room: CGSize, tall: Double) -> PhotoShade? {
        guard let image = picture.cgImage else { return nil }
        let w = Double(image.width), h = Double(image.height), k = max(room.width / w, room.height / h)
        let seen = CGSize(width: room.width / k, height: room.height / k), strip = min(seen.height, tall / k)
        let part = CGRect(x: (w - seen.width) / 2, y: (h + seen.height) / 2 - strip, width: seen.width, height: strip)
        guard let piece = image.cropping(to: part) else { return nil }
        let n = 24
        var raw = [UInt8](repeating: 0, count: n * n * 4)
        raw.withUnsafeMutableBytes { bytes in
            let small = CGContext(data: bytes.baseAddress, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
            small?.interpolationQuality = .medium; small?.draw(piece, in: CGRect(x: 0, y: 0, width: n, height: n))
        }
        var lights: [Double] = [], sum = SIMD3<Double>(0, 0, 0)
        for i in stride(from: 0, to: raw.count, by: 4) {
            let c = SIMD3<Double>(Double(raw[i]), Double(raw[i + 1]), Double(raw[i + 2])) / 255
            sum += c; lights.append((c * c * SIMD3<Double>(0.2126, 0.7152, 0.0722)).sum().squareRoot())
        }
        lights.sort()
        let bright = lights[lights.count * 94 / 100], tone = sum / Double(lights.count) * 0.22
        let dark = (tone * tone * SIMD3<Double>(0.2126, 0.7152, 0.0722)).sum().squareRoot(), wanted = 0.41
        let much = bright <= wanted ? 0 : min(0.94, (bright - wanted) / max(0.05, bright - dark))
        return PhotoShade(tone: Color(red: tone.x, green: tone.y, blue: tone.z), much: much)
    }
}

// MARK: In use

/// A diary with one picture and a few lines for each day, some pictures bright and some dark. Swipe through the days.
struct A9Demo: View {
    private let days = [
        A9Day(file: "agave.webp", title: "It has a new leaf", text: "The fifth since spring. I still have not found out what it wants, and it does well."),
        A9Day(file: "buns.webp", title: "Last one under the glass", text: "Ten minutes before closing. The woman behind me wanted it too, so we shared."),
        A9Day(file: "place-19.webp", title: "Nobody on the beach", text: "Low tide at six. The stones are green on one side only."),
        A9Day(file: "soup.webp", title: "Pumpkin, again", text: "With the end of Monday’s bread, fried in butter."),
    ]
    @State private var at: String? = "agave.webp"
    @State private var shaded = Ask.state != "bare"

    var body: some View {
        GeometryReader { room in
            ScrollView(.horizontal) {
                HStack(spacing: 0) { ForEach(days) { day in page(day).frame(width: room.size.width, height: room.size.height) } }.scrollTargetLayout()
            }
            .scrollTargetBehavior(.paging).scrollPosition(id: $at).scrollIndicators(.hidden)
        }
        .ignoresSafeArea().environment(\.colorScheme, .dark)
        .task { if let day = ["dark": "buns.webp", "sea": "place-19.webp"][Ask.state ?? ""] { try? await Task.sleep(for: .milliseconds(50)); at = day } }
        .toolbar { Toggle("Shade below the words", systemImage: "circle.bottomhalf.filled", isOn: $shaded) }
    }

    private func page(_ day: A9Day) -> some View {
        ShadedPhoto(Photo.read(day.file) ?? UIImage(), shaded: shaded) {
            VStack(alignment: .leading, spacing: 6) {
                Text(day.title).font(.largeTitle.bold()).tracking(-0.6)
                Text(day.text).font(.title3)
            }
            .fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 24).padding(.top, 8).padding(.bottom, 56).dynamicTypeSize(...DynamicTypeSize.accessibility4)
        }
    }
}

nonisolated private struct A9Day: Identifiable { let file: String, title: String, text: String; var id: String { file } }
