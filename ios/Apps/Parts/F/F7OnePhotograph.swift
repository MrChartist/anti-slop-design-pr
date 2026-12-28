import SwiftUI

// MARK: The part. Copy from here.

/// A picture in a page that comes forward when it is pressed: from exactly where it lies to the whole screen, and back.
///
///     OnePhotograph(UIImage(named: "bay"), words: "The bay at low water")
///
/// In front: pinch or press twice to come closer, move it about, pull it down to put it back, or send it. The page shows through as soon as it is pulled.
/// VoiceOver hears a picture that is also a button, then Close and Share; the escape gesture closes too. With reduced motion it fades.
struct OnePhotograph: View {
    let image: UIImage?
    let words: String
    let shape: Double
    private let opens: Bool
    @State private var open = false
    @State private var away = false
    @State private var place = CGRect.zero
    private let zoom: Double

    init(_ image: UIImage?, words: String, shape: Double = 1.5, open: Bool = false, zoom: Double = 1) { self.image = image; self.words = words; self.shape = shape; self.zoom = zoom; opens = open }

    var body: some View {
        if let image {
            Button { show(true) } label: { Color.clear.aspectRatio(shape, contentMode: .fit).overlay { Image(uiImage: image).resizable().scaledToFill() }.clipShape(.rect(cornerRadius: 12)).contentShape(.rect) }
                .buttonStyle(.plain).opacity(away ? 0 : 1)
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { place = $0 }
                .accessibilityLabel(words).accessibilityAddTraits(.isImage).accessibilityHint("Fills the screen")
                .fullScreenCover(isPresented: $open) { PhotoInFront(image: image, words: words, from: place, zoom: zoom, away: $away) { show(false) }.presentationBackground(.clear) }
                .task { if opens { try? await Task.sleep(for: .milliseconds(900)); show(true) } }
        }
    }
    /// The cover itself comes and goes at once; the picture does the moving.
    private func show(_ on: Bool) { var quiet = Transaction(); quiet.disablesAnimations = true; withTransaction(quiet) { open = on } }
}

private struct PhotoInFront: View {
    let image: UIImage
    let words: String
    let from: CGRect
    @Binding var away: Bool
    let close: () -> Void
    @State private var up = false
    @State private var zoom: Double
    @State private var spot = CGSize.zero
    @State private var pull = CGSize.zero
    @State private var before: (zoom: Double, spot: CGSize)?
    @Environment(\.accessibilityReduceMotion) private var calm

    init(image: UIImage, words: String, from: CGRect, zoom: Double, away: Binding<Bool>, close: @escaping () -> Void) { self.image = image; self.words = words; self.from = from; _away = away; self.close = close; _zoom = State(initialValue: zoom) }

    var body: some View {
        GeometryReader { room in
            let big = up || calm, gone = min(1, max(0, Double(pull.height) / 420)), corner = big ? CGFloat(gone * 60) : 12
            let size: CGSize = big ? fit(room.size) : from.size, at: CGPoint = big ? CGPoint(x: room.size.width / 2, y: room.size.height / 2) : CGPoint(x: from.midX, y: from.midY)
            let shift: CGSize = up ? CGSize(width: spot.width + pull.width, height: spot.height + pull.height) : .zero, grown = up ? CGFloat(zoom * (1 - gone * 0.35)) : 1
            ZStack {
                Color.black.opacity(up ? 1 - gone * 0.85 : 0)
                Image(uiImage: image).resizable().scaledToFill()
                    .frame(width: size.width, height: size.height).clipShape(.rect(cornerRadius: corner))
                    .scaleEffect(grown).offset(shift).position(at)
                    .opacity(calm && !up ? 0 : 1).accessibilityLabel(words).accessibilityAddTraits(.isImage).accessibilityZoomAction { act in withAnimation(.smooth) { zoom = act.direction == .zoomIn ? min(5, zoom * 1.5) : max(1, zoom / 1.5); spot = kept(room.size) } }
            }
            .contentShape(.rect)
            .gesture(SpatialTapGesture(count: 2).onEnded { tap in withAnimation(calm ? nil : .spring(duration: 0.4, bounce: 0.1)) { if zoom > 1.01 { zoom = 1; spot = .zero } else { grow(from: (1, .zero), to: 2.6, at: tap.location, room.size); spot = kept(room.size) } } })
            .simultaneousGesture(DragGesture(minimumDistance: 8).onChanged { hand in move(hand.translation) }.onEnded { hand in letGo(hand, room.size) })
            .simultaneousGesture(MagnifyGesture().onChanged { pinch in
                if before == nil { before = (zoom, spot) }
                if let before { pull = .zero; grow(from: before, to: min(6, max(0.6, before.zoom * Double(pinch.magnification))), at: pinch.startLocation, room.size) }
            }.onEnded { _ in before = nil; withAnimation(.spring(duration: 0.4, bounce: 0.15)) { zoom = min(5, max(1, zoom)); spot = kept(room.size) } })
        }
        .ignoresSafeArea()
        .overlay { bars.opacity(up && pull == .zero && zoom < 1.01 ? 1 : 0).animation(.easeInOut(duration: 0.2), value: zoom < 1.01 && pull == .zero) }
        .accessibilityAction(.escape) { putBack() }
        .onAppear { away = true; withAnimation(calm ? .easeInOut(duration: 0.25) : .spring(duration: 0.46, bounce: 0.12)) { up = true } }
        .onDisappear { away = false }
    }

    private var bars: some View {
        VStack(alignment: .leading) {
            HStack {
                Button("Close", systemImage: "xmark") { putBack() }
                Spacer()
                ShareLink(item: Image(uiImage: image), preview: SharePreview(words, image: Image(uiImage: image)))
            }
            .labelStyle(.iconOnly).font(.title3).buttonStyle(.glass).buttonBorderShape(.circle).controlSize(.large)
            Spacer()
            Text(words).font(.body).fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(.white).padding(.horizontal, 20).padding(.vertical, 8).environment(\.colorScheme, .dark)
    }

    private func fit(_ room: CGSize) -> CGSize { let k = min(room.width / max(1, image.size.width), room.height / max(1, image.size.height)); return CGSize(width: image.size.width * k, height: image.size.height * k) }
    private func putBack() { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.38, bounce: 0.08)) { up = false; pull = .zero; spot = .zero; zoom = 1 } completion: { away = false; close() } }

    /// Grows about the point under the fingers, so that point stays where it is.
    private func grow(from old: (zoom: Double, spot: CGSize), to new: Double, at p: CGPoint, _ room: CGSize) {
        let k = CGFloat(new / old.zoom), x = p.x - room.width / 2, y = p.y - room.height / 2
        zoom = new; spot = CGSize(width: x - (x - old.spot.width) * k, height: y - (y - old.spot.height) * k)
    }
    /// Never further than its own edge.
    private func kept(_ room: CGSize) -> CGSize {
        let full = fit(room), x = max(0, (full.width * CGFloat(zoom) - room.width) / 2), y = max(0, (full.height * CGFloat(zoom) - room.height) / 2)
        return CGSize(width: min(x, max(-x, spot.width)), height: min(y, max(-y, spot.height)))
    }
    private func move(_ way: CGSize) {
        guard before == nil else { return }
        if zoom < 1.01 { if way.height > 0 || pull != .zero { pull = CGSize(width: way.width * 0.6, height: max(-20, way.height)) } } else { pull = way }
    }
    private func letGo(_ hand: DragGesture.Value, _ room: CGSize) {
        if zoom < 1.01, hand.predictedEndTranslation.height > 220, pull.height > 20 { putBack(); return }
        let end = CGSize(width: spot.width + (zoom > 1.01 ? hand.predictedEndTranslation.width : 0), height: spot.height + (zoom > 1.01 ? hand.predictedEndTranslation.height : 0))
        withAnimation(.spring(duration: 0.45, bounce: 0.1)) { pull = .zero; spot = end; spot = kept(room) }
    }
}

// MARK: In use

/// One page of a walking diary.
struct F7Demo: View {
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text("Day six, the sea").font(.largeTitle.bold()).tracking(-0.6).accessibilityAddTraits(.isHeader)
                Text("We heard it an hour before we saw it. The path drops through heather, and then there is nothing left to walk on.")
                OnePhotograph(Photo.read("place-19.webp"), words: "The bay at low water, a little after four", open: ["open", "close"].contains(Ask.state), zoom: Ask.state == "close" ? 2.4 : 1)
                Text("Nobody else was there. We ate the last of the bread on the flat stone at the left and stayed until our feet were cold.")
                HStack(spacing: 12) {
                    OnePhotograph(Photo.read("shore.webp"), words: "The other beach, next morning", shape: 0.8)
                    OnePhotograph(Photo.read("lake.webp"), words: "Day one, to compare", shape: 0.8)
                }
                Text("Eleven kilometres, most of them down.").foregroundStyle(.secondary)
            }
            .font(.title3).lineSpacing(3).fixedSize(horizontal: false, vertical: true).padding(.horizontal, 22).padding(.vertical, 10)
        }
        .navigationTitle("Photographs").toolbarTitleDisplayMode(.inline)
        .background { (scheme == .dark ? Color(red: 0.09, green: 0.08, blue: 0.12) : Color(red: 0.95, green: 0.94, blue: 0.97)).ignoresSafeArea() }
    }
}
