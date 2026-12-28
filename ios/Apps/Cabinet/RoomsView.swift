import SwiftUI

/// Three rooms, one below the other. In each the things stand on a ledge and are walked past sideways.
struct RoomsView: View {
    @State private var path: [Thing] = ["thing": "watch", "side": "shoes", "listen": "violin", "facts": "fan"][Launch.screen ?? ""].map { [Thing.named($0)] } ?? []
    @Namespace private var space
    @ScaledMetric(relativeTo: .title) private var big = 32.0

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 44) {
                    ForEach(Thing.rooms, id: \.self) { room in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(room).font(.system(size: big, design: .serif)).tracking(-0.5).padding(.horizontal, 20).accessibilityAddTraits(.isHeader)
                            ledge(Thing.all.filter { $0.room == room })
                        }
                    }
                }
                .padding(.bottom, 30)
            }
            .background(Color.wall)
            .navigationTitle("Cabinet").toolbarTitleDisplayMode(.inlineLarge)
            .navigationDestination(for: Thing.self) { ThingView(thing: $0).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
        }
    }

    private func ledge(_ things: [Thing]) -> some View {
        ScrollView(.horizontal) {
            HStack(alignment: .bottom, spacing: 34) {
                ForEach(things) { thing in
                    NavigationLink(value: thing) {
                        VStack(alignment: .leading, spacing: 18) {
                            Standing(thing: thing, tall: 250).frame(height: 270, alignment: .bottom)
                            VStack(alignment: .leading, spacing: 2) { Text(thing.name).font(.headline); Text(thing.when).font(.subheadline).foregroundStyle(.secondary) }
                        }
                    }
                    .buttonStyle(.plain).matchedTransitionSource(id: thing.id, in: space)
                    .accessibilityElement(children: .combine)
                }
            }
            .padding(.horizontal, 24).scrollTargetLayout()
        }
        .scrollIndicators(.hidden).scrollTargetBehavior(.viewAligned)
        .background(alignment: .top) { Rectangle().fill(LinearGradient(colors: [Color.wallEdge, Color.wallEdge.opacity(0)], startPoint: .top, endPoint: .bottom)).frame(height: 26).offset(y: 270) }
    }
}

/// A thing on a ledge with the soft shadow of its own foot.
struct Standing: View {
    let thing: Thing
    let tall: Double
    var body: some View {
        Photo("\(thing.id).webp").aspectRatio(thing.shape, contentMode: .fit).frame(maxWidth: 292, maxHeight: tall)
            .background(alignment: .bottom) { Ellipse().fill(.black.opacity(0.42)).frame(height: 16).padding(.horizontal, 10).blur(radius: 8).offset(y: 5) }
            .accessibilityHidden(true)
    }
}

nonisolated extension Color {
    static let wall = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.075, green: 0.070, blue: 0.066, alpha: 1) : UIColor(red: 0.905, green: 0.890, blue: 0.862, alpha: 1) })
    static let wallEdge = Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.17, green: 0.158, blue: 0.147, alpha: 1) : UIColor(red: 0.78, green: 0.755, blue: 0.715, alpha: 1) })
}
