import SwiftUI

// MARK: The part. Copy from here.

/// Glass for a control that lies on a photograph. Clear glass lets the most picture through, so it always gets a soft shade below it.
///
///     Image(systemName: "heart").frame(width: 52, height: 52).photoGlass(.clear, in: .circle)
///     Text("50 by 70 cm").padding().photoGlass(.regular, in: .capsule)
///     Text("Print it").padding().photoGlass(.tinted(.blue), in: .capsule)
///
/// Before version 26 it falls back to the system material or a solid colour. Reduce Transparency is handled by the system.
nonisolated enum PhotoGlassKind { case clear, regular, tinted(Color) }

struct PhotoGlassLayer<S: Shape>: ViewModifier {
    let kind: PhotoGlassKind, shape: S
    /// Shows what an older system would show.
    var older = false

    func body(content: Content) -> some View {
        if #available(iOS 26.0, *), !older {
            content.contentShape(shape).glassEffect(glass, in: shape).background { if shaded { shape.fill(.black.opacity(0.38)).blur(radius: 9).accessibilityHidden(true) } }
        } else {
            content.contentShape(shape).background { if case .tinted(let c) = kind { shape.fill(c) } else { shape.fill(.regularMaterial) } }
        }
    }
    private var shaded: Bool { if case .clear = kind { true } else { false } }
    @available(iOS 26.0, *) private var glass: Glass {
        switch kind {
        case .clear: Glass.clear.interactive()
        case .regular: Glass.regular.interactive()
        case .tinted(let c): Glass.regular.tint(c).interactive()
        }
    }
}

extension View {
    func photoGlass(_ kind: PhotoGlassKind, in shape: some Shape, older: Bool = false) -> some View { modifier(PhotoGlassLayer(kind: kind, shape: shape, older: older)) }
}

// MARK: In use

/// Choosing a photograph to hang on the wall. The pictures move, the glass stays, so it can be judged over light and dark.
struct A3Demo: View {
    private let prints = [A3Print(file: "place-19.webp", name: "Low tide, evening", price: 34), A3Print(file: "lake.webp", name: "The boathouse", price: 34), A3Print(file: "fern.webp", name: "Fern, third frond", price: 28)]
    @State private var at: String? = "place-19.webp"
    @State private var liked = Set<String>()
    @State private var size = "50 by 70 cm"
    @State private var ordered = false
    @State private var older = Ask.state == "older"
    @ScaledMetric(relativeTo: .title3) private var key = 54.0

    var body: some View {
        let one = prints.first { $0.file == at } ?? prints[0]
        ZStack(alignment: .bottomLeading) {
            GeometryReader { room in
                ScrollView(.horizontal) {
                    HStack(spacing: 0) { ForEach(prints) { p in Photo(p.file).scaledToFill().frame(width: room.size.width, height: room.size.height).clipped().accessibilityLabel(p.name) } }.scrollTargetLayout()
                }
                .scrollTargetBehavior(.paging).scrollPosition(id: $at).scrollIndicators(.hidden)
            }
            .ignoresSafeArea()
            LinearGradient(colors: [.clear, .black.opacity(0.62)], startPoint: UnitPoint(x: 0.5, y: 0.5), endPoint: .bottom).ignoresSafeArea().allowsHitTesting(false)
            controls(one)
        }
        .environment(\.colorScheme, .dark)
        .toolbar { Menu("System", systemImage: "iphone") { Picker("System", selection: $older.animation(.smooth)) { Text("Version 26 and later").tag(false); Text("Older systems").tag(true) } } }
        .alert("This is a sample. Nothing is printed.", isPresented: $ordered) {}
    }

    private func controls(_ one: A3Print) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(one.name).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity).id(one.id).transition(.opacity)
            HStack(spacing: 12) {
                Button { if liked.remove(one.file) == nil { liked.insert(one.file) } } label: {
                    Image(systemName: liked.contains(one.file) ? "heart.fill" : "heart").font(.title3.weight(.semibold)).contentTransition(.symbolEffect(.replace)).frame(width: key, height: key).photoGlass(.clear, in: .circle, older: older)
                }
                .accessibilityLabel("Keep this one").accessibilityAddTraits(liked.contains(one.file) ? .isSelected : [])
                Menu { Picker("Size", selection: $size) { ForEach(["30 by 40 cm", "50 by 70 cm", "70 by 100 cm"], id: \.self) { Text($0) } } } label: {
                    Label(size, systemImage: "aspectratio").font(.headline).padding(.horizontal, 20).frame(minHeight: key).photoGlass(.regular, in: .capsule, older: older)
                }
            }
            Button { ordered = true } label: { Text("Print it for \(one.price) €").font(.title3.weight(.semibold)).padding(.horizontal, 20).padding(.vertical, 8).frame(maxWidth: .infinity, minHeight: 60).photoGlass(.tinted(Color(red: 0.02, green: 0.30, blue: 0.52)), in: .capsule, older: older) }
        }
        .buttonStyle(.plain).foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 12).animation(.smooth, value: at)
        .sensoryFeedback(.selection, trigger: liked)
    }
}

nonisolated private struct A3Print: Identifiable { let file: String, name: String, price: Int; var id: String { file } }
