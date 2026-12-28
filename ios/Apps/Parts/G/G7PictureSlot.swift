import SwiftUI
import PhotosUI
import AVFoundation

// MARK: The part. Copy from here.

/// How a picture lies in its frame: how much larger than it has to be, and how far off the middle, in widths of the frame.
nonisolated struct PictureCrop: Equatable { var zoom = 1.0, x = 0.0, y = 0.0 }

/// A picture that is cropped in the very place it is for. Move and pinch it there; while a finger is on it, what will be cut off shows faintly outside the frame.
///
///     PictureSlot(picture: image, crop: $crop).aspectRatio(1.2, contentMode: .fit)
///     let finished = PictureSlot.cut(image, crop, to: CGSize(width: 1200, height: 1000))
///
/// VoiceOver makes it larger and smaller by swiping up and down, and moves it with named actions. Nothing here travels by itself, so reduced motion needs no other version.
struct PictureSlot: View {
    let picture: UIImage
    @Binding var crop: PictureCrop
    @State private var touched: Bool
    @State private var from: PictureCrop?

    init(picture: UIImage, crop: Binding<PictureCrop>, touched: Bool = false) { self.picture = picture; _crop = crop; _touched = State(initialValue: touched) }

    var body: some View {
        GeometryReader { room in
            let frame = room.size, big = PictureSlot.size(picture.size, crop.zoom, frame)
            ZStack {
                Image(uiImage: picture).resizable().frame(width: big.width, height: big.height).offset(x: crop.x * frame.width, y: crop.y * frame.width).opacity(touched ? 0.34 : 0)
                Image(uiImage: picture).resizable().frame(width: big.width, height: big.height).offset(x: crop.x * frame.width, y: crop.y * frame.width).frame(width: frame.width, height: frame.height).clipped()
                if touched { Thirds().stroke(.white.opacity(0.75), lineWidth: 1).transition(.opacity) }
            }
            .frame(width: frame.width, height: frame.height).contentShape(.rect)
            .highPriorityGesture(DragGesture().onChanged { pull in let old = begin(); crop.x = old.x + pull.translation.width / frame.width; crop.y = old.y + pull.translation.height / frame.width }.onEnded { _ in end(frame) })
            .simultaneousGesture(MagnifyGesture().onChanged { pinch in let old = begin(); crop.zoom = min(6, max(0.7, old.zoom * pinch.magnification)) }.onEnded { _ in end(frame) })
            .accessibilityElement().accessibilityLabel("Your picture").accessibilityValue("\(Int(crop.zoom * 100)) percent").accessibilityAddTraits(.isImage)
            .accessibilityAdjustableAction { way in crop.zoom *= way == .increment ? 1.15 : 1 / 1.15; end(frame) }
            .accessibilityAction(named: "Move left") { crop.x -= 0.1; end(frame) }.accessibilityAction(named: "Move right") { crop.x += 0.1; end(frame) }
            .accessibilityAction(named: "Move up") { crop.y -= 0.1; end(frame) }.accessibilityAction(named: "Move down") { crop.y += 0.1; end(frame) }
        }
        .sensoryFeedback(.impact(flexibility: .soft), trigger: touched)
    }

    private func begin() -> PictureCrop { if let from { return from }; from = crop; withAnimation(.smooth(duration: 0.2)) { touched = true }; return crop }
    /// Let go: the picture comes back until it covers the frame again.
    private func end(_ frame: CGSize) {
        from = nil; var kept = crop; kept.zoom = min(5, max(1, kept.zoom)); let big = PictureSlot.size(picture.size, kept.zoom, frame)
        let far: Double = (big.width / frame.width - 1) / 2, deep: Double = (big.height - frame.height) / frame.width / 2
        kept.x = min(far, max(-far, kept.x)); kept.y = min(deep, max(-deep, kept.y)); withAnimation(.snappy) { crop = kept; touched = false }
    }
    static func size(_ picture: CGSize, _ zoom: Double, _ frame: CGSize) -> CGSize { let k: Double = max(frame.width / picture.width, frame.height / picture.height) * zoom; return CGSize(width: picture.width * k, height: picture.height * k) }
    /// The finished picture, cut to size.
    static func cut(_ picture: UIImage, _ crop: PictureCrop, to frame: CGSize) -> UIImage {
        let big = size(picture.size, crop.zoom, frame), corner = CGPoint(x: (frame.width - big.width) / 2 + crop.x * frame.width, y: (frame.height - big.height) / 2 + crop.y * frame.width)
        return UIGraphicsImageRenderer(size: frame).image { _ in picture.draw(in: CGRect(origin: corner, size: big)) }
    }
}

nonisolated struct Thirds: Shape { func path(in r: CGRect) -> Path { Path { p in for i in 1...2 { let x: Double = r.width * Double(i) / 3, y: Double = r.height * Double(i) / 3; p.move(to: CGPoint(x: x, y: 0)); p.addLine(to: CGPoint(x: x, y: r.height)); p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: r.width, y: y)) } } } }

/// The system's own camera. Ask `CameraDoor.now` first: the app needs a sentence for "Privacy, Camera Usage Description", and the person may have said no.
struct CameraShot: UIViewControllerRepresentable {
    let taken: (UIImage?) -> Void
    func makeUIViewController(context: Context) -> UIImagePickerController { let eye = UIImagePickerController(); eye.sourceType = .camera; eye.delegate = context.coordinator; return eye }
    func updateUIViewController(_ eye: UIImagePickerController, context: Context) {}
    func makeCoordinator() -> Hand { Hand(taken: taken) }
    final class Hand: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let taken: (UIImage?) -> Void
        init(taken: @escaping (UIImage?) -> Void) { self.taken = taken }
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) { taken(info[.originalImage] as? UIImage) }
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) { taken(nil) }
    }
}
enum CameraDoor {
    case open, refused, missing
    static var now: CameraDoor {
        guard UIImagePickerController.isSourceTypeAvailable(.camera), Bundle.main.object(forInfoDictionaryKey: "NSCameraUsageDescription") != nil else { return .missing }
        let said = AVCaptureDevice.authorizationStatus(for: .video); return said == .denied || said == .restricted ? .refused : .open
    }
}

// MARK: In use

/// A notice for the village board. The picture goes straight onto the notice.
struct G7Demo: View {
    @State private var picture: UIImage? = ["choose", "refused", "camera"].contains(Ask.state) ? nil : Photo.read("barn.webp")
    @State private var crop = PictureCrop(zoom: 1.25, x: 0, y: Ask.state == "crop" ? 0.05 : 0)
    @State private var picked: PhotosPickerItem?
    @State private var library = false
    @State private var camera = false
    @State private var trying = Ask.state == "camera"
    @State private var refused = Ask.state == "refused"
    @State private var hung = false
    @ScaledMetric(relativeTo: .largeTitle) private var big = 74.0
    @Environment(\.colorScheme) private var scheme
    @Environment(\.openURL) private var openURL

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("Barn dance").font(.system(size: big, weight: .black)).fontWidth(.compressed).tracking(-1).lineLimit(1).minimumScaleFactor(0.5).padding(.bottom, 8)
                place.zIndex(-1)
                Text("Saturday from seven, in the old hay barn. Bring a chair and something to drink from.").font(.title2.weight(.bold)).fontWidth(.condensed).fixedSize(horizontal: false, vertical: true).padding(.top, 14)
            }
            .foregroundStyle(.white).padding(20).background(Color(red: 0.76, green: 0.15, blue: 0.11)).rotationEffect(.degrees(hung ? -1.2 : 0), anchor: .top).padding(.horizontal, 24).padding(.vertical, 16)
            Text(hung ? "Hung up in this sample only. No board has seen it." : picture == nil ? "The notice needs a picture." : "Move the picture with one finger, pinch it with two.").font(.body).fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 24)
        }
        .background(scheme == .dark ? Color(red: 0.10, green: 0.12, blue: 0.13) : Color(red: 0.85, green: 0.87, blue: 0.86)).tint(scheme == .dark ? Color(red: 1, green: 0.62, blue: 0.56) : Color(red: 0.60, green: 0.10, blue: 0.07))
        .toolbar {
            if picture != nil {
                ToolbarItem(placement: .bottomBar) { Menu("Other picture", systemImage: "photo.on.rectangle") { sources } }
                ToolbarSpacer(.flexible, placement: .bottomBar)
                ToolbarItem(placement: .bottomBar) { Button(hung ? "Take it down" : "Hang it up") { withAnimation(.bouncy) { hung.toggle() } }.buttonStyle(.glassProminent).tint(Color(red: 0.66, green: 0.12, blue: 0.08)) }
            }
        }
        .toolbar(.hidden, for: .tabBar).sensoryFeedback(.impact, trigger: hung)
        .photosPicker(isPresented: $library, selection: $picked, matching: .images)
        .onChange(of: picked) { _, item in Task { if let data = try? await item?.loadTransferable(type: Data.self), let image = UIImage(data: data) { put(image) } } }
        .fullScreenCover(isPresented: $camera) { CameraShot { image in camera = false; if let image { put(image) } }.ignoresSafeArea() }
    }

    @ViewBuilder private var sources: some View {
        Button("Choose from your photographs", systemImage: "photo") { library = true }
        Button("Take one now", systemImage: "camera") { switch CameraDoor.now { case .open: camera = true; case .refused: refused = true; picture = nil; case .missing: trying = true; picture = nil } }
    }

    @ViewBuilder private var place: some View {
        if let picture { PictureSlot(picture: picture, crop: $crop, touched: Ask.state == "crop").aspectRatio(1.12, contentMode: .fit) } else if trying {
            Color.clear.aspectRatio(1.12, contentMode: .fit).overlay { Photo("high.webp").scaledToFill() }.clipped().overlay(alignment: .bottom) {
                VStack(spacing: 8) {
                    Text("A sample view, no camera here").font(.footnote.weight(.semibold)).padding(.horizontal, 12).padding(.vertical, 6).background(.black.opacity(0.6), in: .capsule)
                    Button { if let image = Photo.read("high.webp") { put(image) } } label: { Circle().fill(.white).padding(5).overlay { Circle().stroke(.white, lineWidth: 3) }.frame(width: 66, height: 66) }.buttonStyle(.plain).accessibilityLabel("Take the picture")
                }
                .padding(12)
            }
        } else {
            VStack(alignment: .leading, spacing: 8) {
                if refused {
                    Text("The camera is switched off for this app").font(.title3.weight(.bold)); Text("You can still choose a picture you have.").font(.body)
                    Button("Open Settings") { if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) } }.font(.body.weight(.semibold)).underline().frame(minHeight: 44)
                }
                Spacer(minLength: 0)
                Button { library = true } label: { Label("Choose a picture", systemImage: "photo").font(.title3.weight(.semibold)).frame(minHeight: 48) }
                if !refused { Button { trying = true } label: { Label("Take one now", systemImage: "camera").font(.title3.weight(.semibold)).frame(minHeight: 48) } }
            }
            .tint(.white).padding(18).frame(maxWidth: .infinity, minHeight: 280, alignment: .topLeading).overlay { Rectangle().stroke(.white.opacity(0.8), style: StrokeStyle(lineWidth: 2, dash: [9, 7])) }
        }
    }

    private func put(_ image: UIImage) { withAnimation { picture = image; crop = PictureCrop(); trying = false; refused = false; hung = false } }
}
