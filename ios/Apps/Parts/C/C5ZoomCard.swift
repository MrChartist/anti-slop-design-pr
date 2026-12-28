import SwiftUI

// MARK: The part. Copy from here.

/// A card that is already the page, only small. Pressed, it grows into it; dragged down or pinched, the page shrinks back into the very same card.
///
///     ZoomCard(corner: 28) { ShelfCard(thing) } page: { ThingPage(thing) }
///
/// It must stand inside a NavigationStack. Give the card and the page the same ground colour and the join cannot be seen. The system turns the zoom into a fade when motion is reduced, and VoiceOver hears an ordinary link.
struct ZoomCard<Card: View, Page: View>: View {
    var corner = 28.0
    let card: Card
    let page: () -> Page
    @Namespace private var space

    init(corner: Double = 28, @ViewBuilder card: () -> Card, @ViewBuilder page: @escaping () -> Page) { self.corner = corner; self.card = card(); self.page = page }

    var body: some View {
        let corner = corner
        NavigationLink { page().navigationTransition(.zoom(sourceID: "card", in: space)) } label: { card.clipShape(.rect(cornerRadius: corner)).contentShape(.rect(cornerRadius: corner)) }
            .buttonStyle(ZoomCardPress())
            .matchedTransitionSource(id: "card", in: space) { $0.clipShape(.rect(cornerRadius: corner)) }
    }
}

/// The card gives a little under the finger, so it is clear what will grow.
private struct ZoomCardPress: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var calm
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.scaleEffect(configuration.isPressed && !calm ? 0.97 : 1).animation(.snappy(duration: 0.25), value: configuration.isPressed)
    }
}

// MARK: In use

nonisolated private struct C5Thing: Identifiable {
    let id: String, picture: String, ground: Color, dark: Bool, tall: Double, size: Double, free: String, about: String, care: String
    static let all = [
        C5Thing(id: "Violin", picture: "violin.webp", ground: Color(red: 0.05, green: 0.25, blue: 0.22), dark: true, tall: 370, size: 1.12, free: "Free now", about: "Full size, with bow and case. The A string is new.", care: "Loosen the bow when you stop. Never leave it in a car."),
        C5Thing(id: "Pocket watch", picture: "watch.webp", ground: Color(red: 0.93, green: 0.66, blue: 0.68), dark: false, tall: 250, size: 1.05, free: "Free now", about: "For weddings and for being on time. Wind it every evening.", care: "Turn the crown until it resists, about twenty times, and not once more."),
        C5Thing(id: "Teapot", picture: "teapot.webp", ground: Color(red: 0.47, green: 0.72, blue: 0.84), dark: false, tall: 300, size: 1.2, free: "Back on Friday", about: "Pours for six. It has made more birthdays than anybody here.", care: "Warm water and a soft cloth. No machine, please."),
        C5Thing(id: "Dancing shoes", picture: "shoes.webp", ground: Color(red: 0.94, green: 0.74, blue: 0.20), dark: false, tall: 180, size: 1.02, free: "Free now", about: "Size 37, a small heel, silk outside. Indoors only.", care: "Stuff them with paper overnight."),
    ]
    var ink: Color { dark ? .white : Color(white: 0.08) }
}

/// A lending library where one borrows things, not books.
struct C5Demo: View {
    @State private var open = false
    var body: some View {
        ScrollView {
            HStack(alignment: .top, spacing: 12) {
                VStack(spacing: 12) { card(0); card(3) }
                VStack(spacing: 12) { card(1); card(2) }
            }
            .padding(.horizontal, 16).padding(.vertical, 8)
        }
        .navigationTitle("Borrow something").toolbarTitleDisplayMode(.inlineLarge)
        .navigationDestination(isPresented: $open) { C5Page(thing: C5Thing.all[Ask.state == "watch" ? 1 : 0]) }
        .task { if Ask.state != nil { open = true } }
    }
    private func card(_ i: Int) -> some View { let t = C5Thing.all[i]; return ZoomCard { C5Card(thing: t) } page: { C5Page(thing: t) } }
}

private struct C5Card: View {
    let thing: C5Thing
    @ScaledMetric(relativeTo: .headline) private var grow = 1.0
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Photo(thing.picture).scaledToFit().scaleEffect(thing.size).frame(maxWidth: .infinity, maxHeight: .infinity).padding(.top, 14).padding(.horizontal, 8).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 0) { Text(thing.id).font(.headline); Text(thing.free).font(.subheadline) }.padding(14).fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(thing.ink).frame(maxWidth: .infinity, alignment: .leading).frame(height: thing.tall + (grow - 1) * 90).background(thing.ground)
    }
}

private struct C5Page: View {
    let thing: C5Thing
    @State private var mine = false
    private var until: String { (currentTime() + 14 * 86400).formatted(.dateTime.day().month(.wide)) }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Photo(thing.picture).scaledToFit().frame(maxWidth: .infinity).frame(height: 440).accessibilityLabel("The \(thing.id.lowercased())")
                VStack(alignment: .leading, spacing: 8) {
                    Text(thing.id).font(.system(.largeTitle).weight(.bold)).tracking(-0.8).accessibilityAddTraits(.isHeader)
                    Text(thing.about).font(.title3)
                }
                VStack(alignment: .leading, spacing: 4) { Text("Look after it").font(.headline); Text(thing.care) }
                VStack(alignment: .leading, spacing: 4) { Text("Fetch it").font(.headline); Text("At the desk behind the stairs, Tuesday to Saturday, ten to six.") }
            }
            .fixedSize(horizontal: false, vertical: true).frame(maxWidth: 560, alignment: .leading).frame(maxWidth: .infinity).padding(24)
        }
        .safeAreaBar(edge: .bottom) {
            Button { withAnimation(.smooth) { mine.toggle() } } label: { Text(mine ? "Yours until \(until)" : thing.free == "Free now" ? "Borrow it until \(until)" : "Tell me when it is back").contentTransition(.opacity).frame(maxWidth: .infinity) }
                .buttonStyle(.glassProminent).tint(thing.ink).foregroundStyle(thing.ground).controlSize(.extraLarge).padding(.horizontal, 24).padding(.bottom, 8).sensoryFeedback(.success, trigger: mine) { $1 }
        }
        .foregroundStyle(thing.ink).background { thing.ground.ignoresSafeArea() }.environment(\.colorScheme, thing.dark ? .dark : .light)
    }
}
