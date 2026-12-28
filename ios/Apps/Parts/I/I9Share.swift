import SwiftUI
import UniformTypeIdentifiers

// MARK: The part. Copy from here.

/// A view that can be sent: whoever gets it sees a picture of the thing and not a bare link. The picture is only drawn when it is really shared.
///
///     ShareLink(item: Postcard(title: "Lake below the pass") { LakeCard() }, preview: SharePreview("Lake below the pass", image: small))
struct Postcard: Transferable {
    let title: String
    let draw: @MainActor @Sendable () -> UIImage?
    init(title: String, scale: Double = 3, @ViewBuilder card: @escaping @MainActor @Sendable () -> some View) { self.title = title; draw = { let r = ImageRenderer(content: card()); r.scale = scale; return r.uiImage } }
    nonisolated static var transferRepresentation: some TransferRepresentation {
        DataRepresentation(exportedContentType: .jpeg) { card in guard let data = await card.draw()?.jpegData(compressionQuality: 0.9) else { throw CocoaError(.fileWriteUnknown) }; return data }.suggestedFileName { $0.title + ".jpg" }
    }
}

// MARK: In use

struct I9Demo: View {
    @State private var note = "We were here on Sunday. The water is colder than it looks."
    @FocusState private var typing: Bool
    var body: some View {
        let words = note
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                I9Card(note: words).clipShape(.rect(cornerRadius: 6))
                TextField("A line on the back", text: $note, axis: .vertical).font(.title3).focused($typing)
                Text("Sent as one picture, with your line in it. No link, no app needed to look at it.").foregroundStyle(.secondary)
            }
            .padding(20)
        }
        .safeAreaBar(edge: .bottom) { ShareLink(item: Postcard(title: "Lake below the pass") { I9Card(note: words).frame(width: 390) }, preview: SharePreview("Lake below the pass", image: Image(uiImage: Photo.read("lake.webp") ?? UIImage()))) { Label("Send it", systemImage: "square.and.arrow.up").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge).padding(.horizontal, 20).padding(.bottom, 8) }
        .navigationTitle("Lake below the pass").toolbarTitleDisplayMode(.inline)
    }
}

private struct I9Card: View {
    let note: String
    var body: some View {
        VStack(alignment: .leading, spacing: 0) { Color.clear.aspectRatio(1.12, contentMode: .fit).background { Photo("lake.webp").scaledToFill() }.clipped(); Text(note.isEmpty ? " " : note).font(.system(.title3, design: .serif)).foregroundStyle(.black).padding(20).frame(maxWidth: .infinity, alignment: .leading) }.background(.white)
    }
}
