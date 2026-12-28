import SwiftUI

// MARK: The part. Copy from here.

/// Asks before something is gone for good. It shows the very things that will be lost and moves apart what stays, so that nobody has to imagine it from a sentence.
///
///     .sheet(isPresented: $asking) {
///         HarmSheet("Delete this album?", lost: ("Only here, gone for good", only), kept: ("Also on the family shelf, these stay", others), yes: "Delete the album", no: "Keep it", act: delete) { Thumbnail($0) }
///     }
///
/// Keep `yes` as a full sentence with its thing in it, never "OK". For small harm use the system's `confirmationDialog`. VoiceOver reads both groups with their number before it reaches the buttons.
struct HarmSheet<Thing: Identifiable, Small: View>: View {
    let question: String, lost: (words: String, things: [Thing]), kept: (words: String, things: [Thing]), yes: String, no: String
    let act: () -> Void
    let small: (Thing) -> Small
    @State private var parted = false
    @State private var tall = 420.0
    @Namespace private var space
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ question: String, lost: (String, [Thing]), kept: (String, [Thing]), yes: String, no: String, act: @escaping () -> Void, @ViewBuilder small: @escaping (Thing) -> Small) {
        self.question = question; self.lost = (words: lost.0, things: lost.1); self.kept = (words: kept.0, things: kept.1); self.yes = yes; self.no = no; self.act = act; self.small = small
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                Text(question).font(.title.bold()).tracking(-0.4).accessibilityAddTraits(.isHeader)
                VStack(alignment: .leading, spacing: 18) {
                    group(lost.words, lost.things, big: true, warn: true)
                    if !kept.things.isEmpty { group(kept.words, kept.things, big: false, warn: false) }
                }
                VStack(spacing: 10) {
                    Button(role: .destructive) { dismiss(); act() } label: { Text(yes).frame(maxWidth: .infinity) }.buttonStyle(.borderedProminent).tint(Color(red: 0.76, green: 0.10, blue: 0.10))
                    Button(role: .cancel) { dismiss() } label: { Text(no).frame(maxWidth: .infinity) }.buttonStyle(.bordered).tint(Color.primary)
                }
                .buttonBorderShape(.capsule).controlSize(.extraLarge)
            }
            .fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.top, 34).padding(.bottom, 12)
            .onGeometryChange(for: Double.self) { $0.size.height } action: { tall = $0 }
        }
        .scrollBounceBehavior(.basedOnSize).presentationDetents([.height(tall)]).presentationDragIndicator(.visible).presentationBackground(.thickMaterial)
        .task { guard !parted else { return }; try? await Task.sleep(for: .milliseconds(calm ? 0 : 450)); withAnimation(calm ? nil : .spring(duration: 0.7, bounce: 0.18)) { parted = true } }
        .sensoryFeedback(.warning, trigger: parted) { $1 }
    }

    /// Before the sheet has settled both groups lie together; then the ones that stay move down and grow smaller.
    private func group(_ words: String, _ things: [Thing], big: Bool, warn: Bool) -> some View {
        let wide: Double = big || !parted ? 92 : 50
        return VStack(alignment: .leading, spacing: 8) {
            Text(words).font(.headline).foregroundStyle(warn ? AnyShapeStyle(Color(red: 0.80, green: 0.14, blue: 0.12)) : AnyShapeStyle(.secondary))
            LazyVGrid(columns: [GridItem(.adaptive(minimum: wide, maximum: wide), spacing: 8)], alignment: .leading, spacing: 8) {
                ForEach(things) { t in small(t).frame(width: wide, height: wide).clipShape(.rect(cornerRadius: wide * 0.16)) }
            }
            .opacity(warn || !parted ? 1 : 0.75).offset(y: warn || parted ? 0 : -26).accessibilityElement(children: .ignore).accessibilityLabel("\(things.count) pictures")
        }
    }
}

// MARK: In use

nonisolated private struct D3Shot: Identifiable { let id: String; let elsewhere: Bool }

/// An album from a week by the sea. Most of it lies in a second place as well, three pictures do not.
struct D3Demo: View {
    @State private var asking = false
    @State private var gone = Ask.state == "gone"
    @State private var small = false
    @State private var cover = "place-12.webp"
    private let shots = [D3Shot(id: "place-12.webp", elsewhere: true), D3Shot(id: "shore.webp", elsewhere: false), D3Shot(id: "place-19.webp", elsewhere: true), D3Shot(id: "poppies.webp", elsewhere: false), D3Shot(id: "lake.webp", elsewhere: true), D3Shot(id: "jelly.webp", elsewhere: false), D3Shot(id: "soup.webp", elsewhere: true), D3Shot(id: "high.webp", elsewhere: true)]

    var body: some View {
        Group {
            if gone {
                ContentUnavailableView { Label("The album is gone", systemImage: "photo.stack") } description: { Text("Five of its pictures are still on the family shelf. Three existed only here.") } actions: { Button("Show the sample again") { withAnimation { gone = false } }.buttonStyle(.bordered) }
            } else { album }
        }
        .navigationTitle(gone ? "" : "Week by the sea").toolbarTitleDisplayMode(.inline)
        .toolbar { if !gone { ToolbarItem(placement: .topBarTrailing) { Menu("More", systemImage: "ellipsis") { Button("Forget the cover", systemImage: "rectangle.slash") { small = true }; Button("Delete this album", systemImage: "trash", role: .destructive) { asking = true } } } } }
        .confirmationDialog("The first picture becomes the cover again. No picture is lost.", isPresented: $small, titleVisibility: .visible) { Button("Forget the cover") { withAnimation { cover = shots[0].id } } }
        .sheet(isPresented: $asking) {
            HarmSheet("Delete “Week by the sea”?", lost: ("Three are only here. They go for good.", shots.filter { !$0.elsewhere }), kept: ("Five are also on the family shelf. They stay there.", shots.filter(\.elsewhere)), yes: "Delete the album", no: "Keep it", act: { withAnimation(.smooth) { gone = true } }) { s in Color.clear.pictureGround(s.id) }
        }
        .task { if Ask.state == "ask" { asking = true } }
    }

    private var album: some View {
        ScrollView {
            VStack(spacing: 3) {
                Color.clear.frame(height: 380).pictureGround(cover)
                    .overlay(alignment: .bottomLeading) { VStack(alignment: .leading, spacing: 2) { Text("Eight pictures").font(.title2.bold()); Text("June, the four of us") }.foregroundStyle(.white).padding(20).frame(maxWidth: .infinity, alignment: .leading).background { LinearGradient(colors: [.clear, .black.opacity(0.66)], startPoint: .top, endPoint: .bottom) } }
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 3), count: 3), spacing: 3) {
                    ForEach(shots) { s in
                        Button { withAnimation(.smooth) { cover = s.id } } label: { Color.clear.aspectRatio(1, contentMode: .fit).pictureGround(s.id).contentShape(.rect) }.buttonStyle(.plain).accessibilityLabel("Make picture \((shots.firstIndex { $0.id == s.id } ?? 0) + 1) the cover")
                    }
                }
            }
        }
        .ignoresSafeArea(edges: .top)
    }
}
