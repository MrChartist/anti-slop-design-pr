import SwiftUI
import MapKit

// MARK: The part. Copy from here.

/// Where something goes. Two lines and a name, the way they stand on an envelope.
nonisolated struct PostAddress: Equatable, Identifiable, Sendable { var name = "", street = "", town = ""; var id: String { street + town } }

/// An address, written straight onto the envelope. Type a few letters and the places that fit appear below; choose one and it goes up onto the paper.
///
///     @State private var maps = MapAddresses()
///     EnvelopeAddress(to: $address, byHand: $byHand, find: maps.find) { Image("stamp").resizable() }
///
/// `byHand` turns every line into a field of its own, for the farm no map knows. The fields carry the system's address types, so the keyboard offers the person's own.
struct EnvelopeAddress<Stamp: View>: View {
    @Binding var to: PostAddress
    @Binding var byHand: Bool
    let find: (String) async -> [PostAddress]
    let stamp: Stamp
    @State private var word = ""
    @State private var found: [PostAddress] = []
    @Namespace private var lines
    @FocusState private var typing: Bool
    @Environment(\.accessibilityReduceMotion) private var calm
    private let ink = Color(red: 0.16, green: 0.10, blue: 0.06)

    init(to: Binding<PostAddress>, byHand: Binding<Bool>, word: String = "", find: @escaping (String) async -> [PostAddress], @ViewBuilder stamp: () -> Stamp) { _to = to; _byHand = byHand; _word = State(initialValue: word); self.find = find; self.stamp = stamp() }

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            paper
            if !found.isEmpty && to.street.isEmpty && !byHand {
                VStack(alignment: .leading, spacing: 0) {
                    ForEach(found) { place in
                        Button { take(place) } label: {
                            VStack(alignment: .leading, spacing: 1) { Text(place.street).font(.title3.weight(.semibold)).matchedGeometryEffect(id: place.id, in: lines, properties: .position, anchor: .leading); Text(place.town).font(.body).opacity(0.8) }.frame(maxWidth: .infinity, minHeight: 60, alignment: .leading).contentShape(.rect)
                        }
                        .buttonStyle(.plain)
                        if place != found.last { Divider() }
                    }
                }
                .transition(.opacity)
            }
        }
        .animation(calm ? nil : .smooth(duration: 0.45), value: to.street.isEmpty).animation(calm ? nil : .smooth, value: byHand).animation(calm ? nil : .snappy, value: found)
        .sensoryFeedback(.success, trigger: to.id) { $1.count > $0.count + 6 }
        .task(id: word) { guard word.count > 1 else { found = []; return }; try? await Task.sleep(for: .milliseconds(160)); guard !Task.isCancelled else { return }; let all = await find(word); if !Task.isCancelled { found = Array(all.prefix(4)) } }
    }

    private var paper: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top) { Spacer(); stamp.frame(width: 62, height: 78).clipShape(.rect(cornerRadius: 1)).padding(5).background(.white, in: Perforated()).accessibilityHidden(true) }
            line { TextField("Name", text: $to.name, prompt: faint("Name")).textContentType(.name) }
            if byHand {
                line { TextField("Street and number", text: $to.street, prompt: faint("Street and number")).textContentType(.fullStreetAddress) }
                line { TextField("Postcode and town", text: $to.town, prompt: faint("Postcode and town")).textContentType(.addressCityAndState) }
            } else if to.street.isEmpty {
                line { TextField("Street and town", text: $word, prompt: faint("Street, a few letters are enough")).focused($typing).autocorrectionDisabled() }
            } else {
                line { Text(to.street).matchedGeometryEffect(id: to.id, in: lines, properties: .position, anchor: .leading) }
                line { HStack { Text(to.town); Spacer(); Button("Change the address", systemImage: "pencil") { to.street = ""; to.town = ""; typing = true }.labelStyle(.iconOnly).frame(width: 44, height: 44) } }
            }
        }
        .foregroundStyle(ink).tint(ink).environment(\.colorScheme, .light).padding(16)
        .background { ZStack { Color(red: 0.84, green: 0.70, blue: 0.50); EnvelopeSeam().stroke(ink.opacity(0.16), lineWidth: 1) } }.clipShape(.rect(cornerRadius: 4))
    }

    private func faint(_ text: String) -> Text { Text(text).foregroundStyle(ink.opacity(0.62)) }
    private func line(@ViewBuilder _ inside: () -> some View) -> some View {
        inside().font(.title3.weight(.medium)).frame(maxWidth: .infinity, minHeight: 46, alignment: .leading).overlay(alignment: .bottom) { Rectangle().fill(ink.opacity(0.28)).frame(height: 1) }.transition(.opacity)
    }
    private func take(_ place: PostAddress) { typing = false; to.street = place.street; to.town = place.town }
}

/// The small teeth round a stamp.
nonisolated struct Perforated: Shape {
    func path(in room: CGRect) -> Path {
        let r = 2.2, across = Int(room.width / 7), down = Int(room.height / 7); var holes = Path()
        for i in 0...across { let x: Double = room.width * Double(i) / Double(across); for y in [room.minY, room.maxY] { holes.addEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) } }
        for i in 0...down { let y: Double = room.height * Double(i) / Double(down); for x in [room.minX, room.maxX] { holes.addEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2)) } }
        return Path(room).subtracting(holes)
    }
}

/// Where the flaps on the back lie, seen through the paper.
nonisolated struct EnvelopeSeam: Shape {
    func path(in room: CGRect) -> Path { Path { p in p.move(to: .zero); p.addLine(to: CGPoint(x: room.midX, y: room.height * 0.56)); p.addLine(to: CGPoint(x: room.maxX, y: 0)); p.move(to: CGPoint(x: 0, y: room.maxY)); p.addLine(to: CGPoint(x: room.width * 0.40, y: room.height * 0.46)); p.move(to: CGPoint(x: room.maxX, y: room.maxY)); p.addLine(to: CGPoint(x: room.width * 0.60, y: room.height * 0.46)) } }
}

/// Real addresses from Apple's maps, one question at a time.
final class MapAddresses: NSObject, MKLocalSearchCompleterDelegate {
    private let completer = MKLocalSearchCompleter()
    private var waiting: CheckedContinuation<[PostAddress], Never>?

    func find(_ word: String) async -> [PostAddress] {
        give([]); completer.delegate = self; completer.resultTypes = .address
        return await withCheckedContinuation { waiting = $0; completer.queryFragment = word }
    }
    func completerDidUpdateResults(_ completer: MKLocalSearchCompleter) { give(completer.results.map { PostAddress(street: $0.title, town: $0.subtitle) }) }
    func completer(_ completer: MKLocalSearchCompleter, didFailWithError error: any Error) { give([]) }
    private func give(_ all: [PostAddress]) { waiting?.resume(returning: all); waiting = nil }
}

// MARK: In use

/// Poppy seeds go out by post. The places are made up, so the page works without a map or a signal.
struct G5Demo: View {
    @State private var to = Ask.state == "done" ? PostAddress(name: "Mara Lind", street: "Millrace Lane 12", town: "4070 Lower Weir") : PostAddress(name: "Mara Lind")
    @State private var byHand = Ask.state == "hand"
    @State private var sent = false
    @Environment(\.colorScheme) private var scheme
    private let places = [PostAddress(street: "Mill Road 3", town: "4070 Lower Weir"), PostAddress(street: "Millrace Lane 12", town: "4070 Lower Weir"), PostAddress(street: "Old Mill Yard 1", town: "4128 Steps"), PostAddress(street: "Harbour Row 9", town: "7001 Sandhaven"), PostAddress(street: "Station Lane 20", town: "4128 Steps"), PostAddress(street: "Orchard Way 5", town: "4155 Upper Field")]

    var body: some View {
        let dark = scheme == .dark, ready = !to.name.isEmpty && !to.street.isEmpty && !to.town.isEmpty
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text(sent ? "The envelope is ready" : "Where shall the seeds go?").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
                EnvelopeAddress(to: $to, byHand: $byHand, word: Ask.state == "found" ? "Mill" : "") { word in places.filter { ($0.street + " " + $0.town).localizedStandardContains(word) } } stamp: { Photo("poppies.webp").scaledToFill() }
                    .rotationEffect(.degrees(sent ? -2 : 0))
                if sent { Text("A sample. No seeds were ordered and no address was kept.").font(.body) } else {
                    if to.street.isEmpty || byHand { Button(byHand ? "Look it up instead" : "It is not on any map") { withAnimation { byHand.toggle() } }.font(.body.weight(.semibold)).frame(minHeight: 44) }
                    if ready { Button { withAnimation(.bouncy) { sent = true } } label: { Text("Send three packets").font(.headline).frame(maxWidth: .infinity, minHeight: 34) }.buttonStyle(.glassProminent).tint(Color(red: 0.07, green: 0.27, blue: 0.58)).controlSize(.large) }
                }
            }
            .padding(24)
        }
        .scrollDismissesKeyboard(.interactively).sensoryFeedback(.impact(weight: .medium), trigger: sent)
        .background(dark ? Color(red: 0.05, green: 0.12, blue: 0.24) : Color(red: 0.62, green: 0.78, blue: 0.95)).tint(dark ? Color(red: 0.62, green: 0.80, blue: 1) : Color(red: 0.05, green: 0.20, blue: 0.45))
        .toolbar { if sent { Button("Write another", systemImage: "square.and.pencil") { sent = false; to = PostAddress(); byHand = false } } }
    }
}
