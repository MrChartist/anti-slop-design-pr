import SwiftUI

// MARK: The part. Copy from here.

/// An empty screen that shows the place where something will be. Large picture above, plain words and at most two buttons below, all on one left edge.
///
///     EmptyPlace("Nothing lent yet", text: "Hang up the first thing.") { Image("hook").missing(.brown) } acts: { Button("Hang up a thing") { … } }
///
/// Three kinds need three texts: the first time (what this place is for), cleared (that it is a good thing), no result (what was looked for, and the nearest thing there is).
/// The picture is hidden from VoiceOver, the words are read as one. With large text the picture gives way and the words scroll.
struct EmptyPlace<Picture: View, Acts: View>: View {
    let title: String, text: String
    let picture: Picture
    let acts: Acts
    @Environment(\.dynamicTypeSize) private var type

    init(_ title: String, text: String, @ViewBuilder picture: () -> Picture, @ViewBuilder acts: () -> Acts) { self.title = title; self.text = text; self.picture = picture(); self.acts = acts() }

    var body: some View {
        if type.isAccessibilitySize { ScrollView { VStack(alignment: .leading, spacing: 20) { picture.frame(height: 200).frame(maxWidth: .infinity); words }.padding(24) } } else {
            VStack(alignment: .leading, spacing: 28) { picture.frame(maxWidth: .infinity, maxHeight: .infinity); words }.padding(.horizontal, 24).padding(.bottom, 24)
        }
    }
    private var words: some View {
        VStack(alignment: .leading, spacing: 8) {
            VStack(alignment: .leading, spacing: 8) { Text(title).font(.largeTitle.bold()).tracking(-0.6).contentTransition(.opacity); Text(text).font(.title3).contentTransition(.opacity) }
                .fixedSize(horizontal: false, vertical: true).accessibilityElement(children: .combine)
            ViewThatFits(in: .horizontal) { HStack(spacing: 12) { acts }; VStack(alignment: .leading, spacing: 12) { acts } }.controlSize(.large).padding(.top, 12)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

extension View {
    /// Only the outline of a thing, filled with one colour: the mark it leaves on the wall when it is gone.
    func missing(_ color: Color) -> some View { overlay { color }.mask { self } }
}

// MARK: In use

/// What a household lends to its neighbours hangs on one wall. What is out leaves its outline.
struct E9Demo: View {
    nonisolated enum Kind: String, CaseIterable, Identifiable { case first = "First time", cleared = "Everything is back", nothing = "No result"; var id: String { rawValue } }
    @State private var kind: Kind = Ask.state == "cleared" ? .cleared : Ask.state == "none" ? .nothing : .first
    @State private var hung = 0
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let dark = scheme == .dark, ink: Color = dark ? .white : Color(red: 0.16, green: 0.11, blue: 0.02)
        Group {
            switch kind {
            case .first:
                EmptyPlace(hung == 0 ? "The wall is still bare" : hung < 4 ? "\(hung) of four" : "That is a good wall", text: hung == 0 ? "Hang up what you would lend. When somebody borrows it, its outline stays, so you know what is missing." : "Take a thing down when somebody borrows it. Its outline keeps the place.") { wall(hung) } acts: {
                    if hung < 4 { Button { withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.3)) { hung += 1 } } label: { Text(hung == 0 ? "Hang up the first thing" : "Hang up one more").foregroundStyle(.white) }.buttonStyle(.glassProminent) }
                }
            case .cleared:
                EmptyPlace("Everything is back", text: "Nobody owes you anything and nothing is late. The teapot came home last, on Sunday.") { wall(4) } acts: { Button("Lend something out") { kind = .first; hung = 4 }.buttonStyle(.glass) }
            case .nothing:
                EmptyPlace("No kettle on this wall", text: "Nothing here is called “kettle”. The nearest thing is the teapot, and it is at home.") { E9Thing(file: "teapot.webp", home: true, mark: .clear).padding(34) } acts: {
                    Button { kind = .cleared } label: { Text("Lend the teapot").foregroundStyle(.white) }.buttonStyle(.glassProminent); Button("Show all") { kind = .cleared }.buttonStyle(.glass)
                }
            }
        }
        .foregroundStyle(ink).tint(dark ? Color(red: 0.55, green: 0.33, blue: 0.05) : Color(red: 0.24, green: 0.16, blue: 0.03))
        .background { (dark ? Color(red: 0.19, green: 0.14, blue: 0.05) : Color(red: 0.97, green: 0.78, blue: 0.30)).ignoresSafeArea() }
        .animation(calm ? nil : .smooth, value: kind)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("Kind of empty", systemImage: "ellipsis") { Picker("Kind of empty", selection: $kind) { ForEach(Kind.allCases) { Text($0.rawValue).tag($0) } }.pickerStyle(.inline) } } }
        .sensoryFeedback(.impact(weight: .medium), trigger: hung) { $1 > $0 }
    }

    /// Four hooks; the first `n` have something on them.
    private func wall(_ n: Int) -> some View {
        let mark = scheme == .dark ? Color(red: 0.33, green: 0.25, blue: 0.10) : Color(red: 0.85, green: 0.63, blue: 0.16)
        return GeometryReader { room in
            let w = room.size.width, h = room.size.height
            E9Thing(file: "violin.webp", home: n > 0, mark: mark).frame(width: w * 0.36, height: h * 0.86).rotationEffect(.degrees(-4)).position(x: w * 0.17, y: h * 0.47)
            E9Thing(file: "teapot.webp", home: n > 1, mark: mark).frame(width: w * 0.52, height: h * 0.34).position(x: w * 0.66, y: h * 0.20)
            E9Thing(file: "watch.webp", home: n > 2, mark: mark).frame(width: w * 0.25, height: h * 0.32).position(x: w * 0.50, y: h * 0.56)
            E9Thing(file: "shoes.webp", home: n > 3, mark: mark).frame(width: w * 0.48, height: h * 0.24).position(x: w * 0.74, y: h * 0.84)
        }
    }
}

private struct E9Thing: View {
    let file: String, home: Bool, mark: Color
    var body: some View {
        ZStack {
            Photo(file).scaledToFit().missing(mark)
            if home { Photo(file).scaledToFit().transition(.scale(scale: 1.12).combined(with: .opacity)) }
        }
    }
}
