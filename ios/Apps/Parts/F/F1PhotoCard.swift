import SwiftUI

// MARK: The part. Copy from here.

/// A photograph with its name on a strip of glass. The card measures how light its own picture is behind the strip and sets dark words on a light picture, white words on a dark one.
///
///     PhotoCard(UIImage(named: "agave"), title: "Agave house", detail: "Dry and bright", kept: $kept) { open() }
///
/// The picture moves a little slower than the card while the page scrolls; with reduced motion it stands still.
/// VoiceOver hears one button with name and detail, and a second one to keep it.
struct PhotoCard: View {
    let image: UIImage?
    let title: String, detail: String
    @Binding var kept: Bool
    let open: () -> Void
    @State private var light = false
    @ScaledMetric(relativeTo: .title2) private var tall = 430.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ image: UIImage?, title: String, detail: String, kept: Binding<Bool>, open: @escaping () -> Void) { self.image = image; self.title = title; self.detail = detail; _kept = kept; self.open = open }

    var body: some View {
        let still = calm
        Button(action: open) {
            Color.clear.frame(maxWidth: .infinity).frame(height: min(tall, 620))
                .overlay {
                    if let image {
                        Image(uiImage: image).resizable().scaledToFill()
                            .visualEffect { picture, place in
                                let far: CGFloat = (150 - place.frame(in: .scrollView).minY) * 0.07
                                return picture.scaleEffect(1.16).offset(y: still ? 0 : min(30, max(-30, far)))
                            }
                    }
                }
                .clipShape(.rect(cornerRadius: 34)).contentShape(.rect(cornerRadius: 34))
        }
        .buttonStyle(PressedPicture()).accessibilityLabel("\(title), \(detail)")
        .overlay(alignment: .bottom) { strip }
        .onAppear { light = (image?.lightBehind( CGRect(x: 0.1, y: 0.68, width: 0.8, height: 0.28)) ?? 0) > 0.5 }
    }

    private var strip: some View {
        HStack(alignment: .center, spacing: 12) {
            Button(action: open) {
                VStack(alignment: .leading, spacing: 1) { Text(title).font(.title3.weight(.semibold)); Text(detail).font(.subheadline) }
                    .fixedSize(horizontal: false, vertical: true).multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading).contentShape(.rect)
            }
            .buttonStyle(.plain).accessibilityHidden(true)
            Button(kept ? "Forget \(title)" : "Keep \(title)", systemImage: kept ? "bookmark.fill" : "bookmark") { kept.toggle() }
                .labelStyle(.iconOnly).font(.title3).contentTransition(.symbolEffect(.replace)).frame(width: 44, height: 44).contentShape(.circle).buttonStyle(.plain)
                .sensoryFeedback(.selection, trigger: kept)
        }
        .foregroundStyle(light ? Color.black : Color.white).padding(.leading, 20).padding(.trailing, 8).padding(.vertical, 12)
        .glassEffect(.clear.tint(light ? .white.opacity(0.45) : .black.opacity(0.38)), in: .rect(cornerRadius: 24)).padding(10)
        .environment(\.colorScheme, light ? .light : .dark)
    }
}

private struct PressedPicture: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View { configuration.label.brightness(configuration.isPressed ? -0.06 : 0).scaleEffect(configuration.isPressed ? 0.985 : 1).animation(.snappy(duration: 0.2), value: configuration.isPressed) }
}

private extension UIImage {
    /// How light a part of the picture is: 0 black, 1 white. The part is given in fractions of width and height.
    func lightBehind(_ part: CGRect) -> Double {
        guard let whole = cgImage else { return 0.5 }
        let w = Double(whole.width), h = Double(whole.height), side = 12
        let box = CGRect(x: part.minX * w, y: part.minY * h, width: part.width * w, height: part.height * h)
        guard let cut = whole.cropping(to: box), let page = CGContext(data: nil, width: side, height: side, bitsPerComponent: 8, bytesPerRow: side, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue) else { return 0.5 }
        page.interpolationQuality = .medium; page.draw(cut, in: CGRect(x: 0, y: 0, width: side, height: side))
        guard let dots = page.data?.assumingMemoryBound(to: UInt8.self) else { return 0.5 }
        return (0..<(side * side)).reduce(0.0) { $0 + Double(dots[$1]) } / Double(side * side) / 255
    }
}

// MARK: In use

private nonisolated struct F1House: Identifiable { let id: String, name: String, about: String }

/// Three rooms of a glasshouse, open late.
struct F1Demo: View {
    @State private var kept: Set<String> = ["fern.webp"]
    @State private var chosen: String?
    @State private var spot = ScrollPosition()
    private let rooms = [
        F1House(id: "agave.webp", name: "Agave house", about: "Dry and bright, 24 degrees"),
        F1House(id: "fern.webp", name: "Fern cellar", about: "Dark and wet, bring a jacket"),
        F1House(id: "banana.webp", name: "Banana hall", about: "In fruit until Friday"),
    ]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                Text("Open until nine tonight. The last way in is at half past eight.").font(.title3).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true).padding(.bottom, 4)
                ForEach(rooms) { room in
                    PhotoCard(Photo.read(room.id), title: room.name, detail: room.about, kept: Binding { kept.contains(room.id) } set: { _ in kept.formSymmetricDifference([room.id]) }) { chosen = room.name }
                }
            }
            .padding(.horizontal, 16).padding(.bottom, 24)
        }
        .scrollPosition($spot).navigationTitle("Glasshouse")
        .alert(chosen ?? "", isPresented: Binding { chosen != nil } set: { if !$0 { chosen = nil } }) { Button("Close") {} } message: { Text("From the entrance, turn left and follow the warm air.") }
        .task { if Ask.state == "dark" { try? await Task.sleep(for: .milliseconds(300)); spot.scrollTo(y: 500) } }
    }
}
