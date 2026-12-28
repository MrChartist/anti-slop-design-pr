import SwiftUI

// MARK: The part. Copy from here.

/// The system's glass buttons in three kinds with one size. The prominent one can take its colour from the photograph it lies on, so it belongs to the picture and still carries white words.
///
///     Button("Start walking") { start() }.glassKey(.prominent(GlassTint.from(picture)))
///     Button("The way there") { map() }.glassKey(.plain)
///     Button("Keep", systemImage: "bookmark") { keep() }.glassKey(.round)
///
/// All three are Apple's own styles, so pressing, VoiceOver, Reduce Transparency and large text are already right. Put neighbours in one `GlassEffectContainer`.
nonisolated enum GlassKeyKind { case prominent(Color), plain, round }

extension View {
    @ViewBuilder func glassKey(_ kind: GlassKeyKind) -> some View {
        switch kind {
        case .prominent(let tint): buttonStyle(.glassProminent).buttonBorderShape(.capsule).controlSize(.extraLarge).tint(tint)
        case .plain: buttonStyle(.glass).buttonBorderShape(.capsule).controlSize(.extraLarge)
        case .round: buttonStyle(.glass).buttonBorderShape(.circle).controlSize(.extraLarge).labelStyle(.iconOnly)
        }
    }
}

nonisolated enum GlassTint {
    /// The strongest colour in the lower half of a picture, darkened until white can be read on it.
    static func from(_ picture: UIImage?) -> Color {
        let plain = Color(red: 0.16, green: 0.30, blue: 0.42), n = 20
        guard let image = picture?.cgImage, let half = image.cropping(to: CGRect(x: 0, y: image.height / 3, width: image.width, height: image.height * 2 / 3)) else { return plain }
        var raw = [UInt8](repeating: 0, count: n * n * 4)
        raw.withUnsafeMutableBytes { bytes in
            let small = CGContext(data: bytes.baseAddress, width: n, height: n, bitsPerComponent: 8, bytesPerRow: n * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
            small?.interpolationQuality = .medium; small?.draw(half, in: CGRect(x: 0, y: 0, width: n, height: n))
        }
        var best = SIMD3<Double>(0.16, 0.30, 0.42), most = 0.0
        for i in stride(from: 0, to: raw.count, by: 4) {
            let c = SIMD3<Double>(Double(raw[i]), Double(raw[i + 1]), Double(raw[i + 2])) / 255
            let top = c.max(), low = c.min(), strength = top > 0.18 ? (top - low) / top * top.squareRoot() : 0
            if strength > most { most = strength; best = c }
        }
        while light(best) > 0.15 { best = best * 0.96 }
        return Color(red: best.x, green: best.y, blue: best.z)
    }
    private static func light(_ c: SIMD3<Double>) -> Double { 0.2126 * pow(c.x, 2.2) + 0.7152 * pow(c.y, 2.2) + 0.0722 * pow(c.z, 2.2) }
}

// MARK: In use

/// Choosing today's walk. Each picture gives its own colour to the button that starts it.
struct B2Demo: View {
    private let walks = [
        B2Walk(file: "place-12.webp", name: "Along the cliff to the arch", text: "Two hours, most of it on grass. Steps down to the beach at the end."),
        B2Walk(file: "high.webp", name: "Up to the log hut", text: "Three hours. There is water at the hut, but nothing to eat."),
        B2Walk(file: "lake.webp", name: "Once round the lake", text: "An hour and a half, flat all the way. The boathouse sells soup."),
    ]
    @State private var at = ["high": 1, "lake": 2][Ask.state ?? ""] ?? 0
    @State private var kept = Set<Int>()
    @State private var since: Date?
    @State private var asking = false
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let walk = walks[at]
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text(walk.name).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(since.map { "You set off at \($0.formatted(date: .omitted, time: .shortened))." } ?? walk.text).font(.title3).fixedSize(horizontal: false, vertical: true)
            GlassEffectContainer(spacing: 12) {
                VStack(spacing: 12) {
                    HStack(spacing: 12) {
                        Button { asking = true } label: { Text("The way there").font(.headline).lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth: .infinity) }.glassKey(.plain)
                        Button(kept.contains(at) ? "Kept" : "Keep", systemImage: kept.contains(at) ? "bookmark.fill" : "bookmark") { if kept.remove(at) == nil { kept.insert(at) } }.glassKey(.round)
                        Button("Another walk", systemImage: "arrow.right") { withAnimation(calm ? .easeInOut(duration: 0.2) : .smooth(duration: 0.6)) { at = (at + 1) % walks.count; since = nil } }.glassKey(.round)
                    }
                    Button { withAnimation(.smooth) { since = since == nil ? currentTime() : nil } } label: { Text(since == nil ? "Start walking" : "I am back").font(.title3.weight(.semibold)).contentTransition(.opacity).frame(maxWidth: .infinity) }.glassKey(.prominent(GlassTint.from(Photo.read(walk.file))))
                }
            }
            .padding(.top, 14)
        }
        .foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ZStack { Photo(walk.file).scaledToFill().id(at).transition(.opacity); LinearGradient(colors: [.clear, .black.opacity(0.80)], startPoint: UnitPoint(x: 0.5, y: 0.40), endPoint: UnitPoint(x: 0.5, y: 0.85)) }.ignoresSafeArea() }
        .environment(\.colorScheme, .dark).sensoryFeedback(.selection, trigger: kept).sensoryFeedback(.success, trigger: since) { $1 != nil }
        .alert("The bus stops at the gate", isPresented: $asking) {} message: { Text("Every half hour from the station. The path starts behind the shelter.") }
    }
}

nonisolated private struct B2Walk { let file: String, name: String, text: String }
