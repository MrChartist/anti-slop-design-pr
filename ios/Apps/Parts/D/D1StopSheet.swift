import SwiftUI
import MapKit

// MARK: The part. Copy from here.

/// Where a sheet rests.
nonisolated enum SheetStop: Hashable { case peek, half, full }

extension View {
    /// A sheet that never leaves: it peeks, stands half way or fills the screen, and what lies behind it can still be touched. `covered` tells how much of the screen it takes, so that a map can keep its middle in the part one sees.
    ///
    ///     Map(position: $camera).safeAreaPadding(.bottom, covered)
    ///         .stopSheet(shown: $shown, stop: $stop, covered: $covered) { stop in WaysList(all: stop != .peek) }
    ///
    /// The grabber can be adjusted with VoiceOver, and a press on it goes to the next stop. Set `shown` to false before leaving the page.
    func stopSheet<C: View>(shown: Binding<Bool>, stop: Binding<SheetStop>, covered: Binding<Double>, peek: Double = 92, half: Double = 0.46, @ViewBuilder content: @escaping (SheetStop) -> C) -> some View {
        modifier(StopSheet(shown: shown, stop: stop, covered: covered, peek: peek, half: half, inside: content))
    }
}

private struct StopSheet<Inside: View>: ViewModifier {
    @Binding var shown: Bool
    @Binding var stop: SheetStop
    @Binding var covered: Double
    @ScaledMetric(relativeTo: .headline) private var grow = 1.0
    let peek: Double, half: Double
    let inside: (SheetStop) -> Inside

    init(shown: Binding<Bool>, stop: Binding<SheetStop>, covered: Binding<Double>, peek: Double, half: Double, inside: @escaping (SheetStop) -> Inside) { _shown = shown; _stop = stop; _covered = covered; self.peek = peek; self.half = half; self.inside = inside }

    func body(content: Content) -> some View {
        let low = PresentationDetent.height(peek * grow), middle = PresentationDetent.fraction(half)
        let chosen = Binding<PresentationDetent> { stop == .peek ? low : stop == .half ? middle : .large } set: { stop = $0 == low ? .peek : $0 == middle ? .half : .full }
        content.sheet(isPresented: $shown) {
            inside(stop)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                .onGeometryChange(for: Double.self) { $0.size.height } action: { tall in if stop != .full { covered = tall } }
                .presentationDetents([low, middle, .large], selection: chosen).presentationDragIndicator(.visible)
                .presentationBackgroundInteraction(.enabled(upThrough: middle)).interactiveDismissDisabled()
        }
    }
}

// MARK: In use

nonisolated private struct D1Way: Identifiable, Hashable {
    let id: String, symbol: String, steps: String, words: String, north: Double, east: Double
    var at: CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: north, longitude: east) }
    static let all = [
        D1Way(id: "Wooden stairs", symbol: "figure.stairs", steps: "142 steps, handrail on the left", words: "The usual way. The bottom step is a high one.", north: 50.62235, east: -2.27515),
        D1Way(id: "Quiet cove", symbol: "figure.walk", steps: "Steep path, 90 metres down", words: "Loose stones after rain. Hardly anybody before ten.", north: 50.62170, east: -2.27260),
        D1Way(id: "Far end", symbol: "figure.hiking", steps: "Flat, but 25 minutes along the beach", words: "Only when the water is going out. There is no way up at the far end.", north: 50.62560, east: -2.29000),
    ]
}

/// Ways down to one beach, on a live map.
struct D1Demo: View {
    @Environment(\.dismiss) private var leave
    @State private var shown = true
    @State private var stop: SheetStop = ["peek": .peek, "full": .full][Ask.state ?? ""] ?? .half
    @State private var covered = 92.0
    @State private var way: D1Way? = D1Way.all[0]
    @State private var camera: MapCameraPosition = .region(D1Demo.near(CLLocationCoordinate2D(latitude: 50.6232, longitude: -2.2800), 0.016))

    var body: some View {
        Map(position: $camera, selection: $way) {
            ForEach(D1Way.all) { w in Marker(w.id, systemImage: w.symbol, coordinate: w.at).tint(Color(red: 0.0, green: 0.36, blue: 0.52)).tag(w) }
        }
        .mapStyle(.hybrid(elevation: .realistic, pointsOfInterest: .excludingAll)).mapControls { }
        .safeAreaPadding(.bottom, covered)
        .toolbarTitleDisplayMode(.inline).navigationBarBackButtonHidden()
        .toolbar { ToolbarItem(placement: .topBarLeading) { Button("Back to the parts", systemImage: "chevron.left") { shown = false; leave() } } }
        .stopSheet(shown: $shown, stop: $stop, covered: $covered) { stop in D1Ways(way: $way, stop: stop) }
        .onChange(of: way) { _, w in
            guard let w else { return }
            withAnimation(.smooth(duration: 0.8)) { camera = .region(Self.near(w.at, 0.008)) }
            if stop == .peek { stop = .half }
        }
    }
    private static func near(_ at: CLLocationCoordinate2D, _ wide: Double) -> MKCoordinateRegion { MKCoordinateRegion(center: at, span: MKCoordinateSpan(latitudeDelta: wide, longitudeDelta: wide)) }
}

private struct D1Ways: View {
    @Binding var way: D1Way?
    let stop: SheetStop
    private var low: String { (Calendar.current.date(bySettingHour: 15, minute: 10, second: 0, of: currentTime()) ?? currentTime()).formatted(date: .omitted, time: .shortened) }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 1) { Text("Three ways down").font(.title2.bold()).tracking(-0.3).accessibilityAddTraits(.isHeader); Text("Lowest water at \(low)").foregroundStyle(.secondary) }.padding(.top, 24).padding(.bottom, 14)
                if stop != .peek {
                    ForEach(D1Way.all) { w in
                        Button { way = w } label: {
                            HStack(alignment: .firstTextBaseline, spacing: 14) {
                                Image(systemName: w.symbol).font(.title3).frame(width: 30).foregroundStyle(w == way ? AnyShapeStyle(.tint) : AnyShapeStyle(.secondary))
                                VStack(alignment: .leading, spacing: 2) { Text(w.id).font(.headline); Text(w.steps).font(.subheadline).foregroundStyle(.secondary); if w == way { Text(w.words).font(.subheadline).padding(.top, 2) } }
                                Spacer(minLength: 0)
                            }
                            .padding(.vertical, 12).contentShape(.rect)
                        }
                        .buttonStyle(.plain).accessibilityAddTraits(w == way ? .isSelected : []).overlay(alignment: .top) { Divider() }
                    }
                    .transition(.opacity)
                }
                if stop == .full {
                    VStack(alignment: .leading, spacing: 12) {
                        Color.clear.frame(height: 220).pictureGround("place-12.webp").clipShape(.rect(cornerRadius: 20)).accessibilityLabel("The beach from above, with the arch at its end")
                        Text("Before you go down").font(.headline)
                        Text("Look at the sea first. If waves reach the foot of the stairs, wait. Stones fall from the cliff after frost and after heavy rain, so sit nearer to the water than to the wall.").lineHeight(.multiple(factor: 1.3))
                        Text("There is no signal on the beach. The emergency telephone is at the top of the wooden stairs.").lineHeight(.multiple(factor: 1.3))
                    }
                    .padding(.top, 14).transition(.opacity)
                }
            }
            .fixedSize(horizontal: false, vertical: true).padding(.horizontal, 24).padding(.bottom, 24).animation(.smooth, value: stop).animation(.snappy, value: way)
        }
        .scrollDisabled(stop == .peek).tint(Color(red: 0.0, green: 0.45, blue: 0.62))
    }
}
