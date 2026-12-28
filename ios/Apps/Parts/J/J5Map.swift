import MapKit
import SwiftUI

// MARK: The part. Copy from here.

nonisolated struct MapPlace: Identifiable, Hashable { let id: String, latitude: Double, longitude: Double, say: String; var at: CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: latitude, longitude: longitude) } }

/// Places that lie too near each other at this distance become one mark with a number; pressing it goes closer.
struct PlaceMap: View {
    let places: [MapPlace]
    var way: [CLLocationCoordinate2D] = []
    var tint = Color.accentColor
    @Binding var picked: MapPlace?
    @State private var camera: MapCameraPosition = .automatic
    @State private var wide = 0.5

    var body: some View {
        Map(position: $camera) {
            if !way.isEmpty { MapPolyline(coordinates: way).stroke(tint, style: StrokeStyle(lineWidth: 5, lineCap: .round, lineJoin: .round)) }
            ForEach(together, id: \.[0].id) { group in
                Annotation(group.count == 1 ? group[0].id : "", coordinate: middle(group)) {
                    Button { if group.count == 1 { picked = group[0] } else { withAnimation(.smooth) { camera = .region(MKCoordinateRegion(center: middle(group), span: MKCoordinateSpan(latitudeDelta: wide * 0.35, longitudeDelta: wide * 0.35))) } } } label: {
                        let on = group.count == 1 && picked == group[0]
                        ZStack { Circle().fill(on ? Color.primary : tint); if group.count > 1 { Text(group.count.formatted()).font(.headline).foregroundStyle(.white) } else { Image(systemName: "figure.open.water.swim").font(on ? .title3 : .footnote).foregroundStyle(on ? AnyShapeStyle(.background) : AnyShapeStyle(.white)) } }
                            .frame(width: on ? 50 : group.count > 1 ? 42 : 32, height: on ? 50 : group.count > 1 ? 42 : 32).overlay { Circle().stroke(.background, lineWidth: 2.5) }.frame(minWidth: 44, minHeight: 44).animation(.spring(duration: 0.35, bounce: 0.35), value: on)
                    }
                    .buttonStyle(.plain).accessibilityLabel(group.count == 1 ? group[0].id : "\(group.count) places close together")
                }
            }
        }
        .mapStyle(.standard(elevation: .realistic, pointsOfInterest: .excludingAll)).onMapCameraChange(frequency: .onEnd) { wide = $0.region.span.latitudeDelta }
    }
    private var together: [[MapPlace]] { places.reduce(into: [[MapPlace]]()) { all, p in if let i = all.firstIndex(where: { hypot($0[0].latitude - p.latitude, ($0[0].longitude - p.longitude) * 0.55) < wide * 0.055 }) { all[i].append(p) } else { all.append([p]) } } }
    private func middle(_ g: [MapPlace]) -> CLLocationCoordinate2D { CLLocationCoordinate2D(latitude: g.reduce(0) { $0 + $1.latitude } / Double(g.count), longitude: g.reduce(0) { $0 + $1.longitude } / Double(g.count)) }
}

// MARK: In use

struct J5Demo: View {
    private static let places = [MapPlace(id: "Sandy end", latitude: 54.402, longitude: -2.968, say: "Shallow for thirty metres. Good for the first time."), MapPlace(id: "The jetty", latitude: 54.396, longitude: -2.956, say: "Deep at once. There is a ladder."), MapPlace(id: "Under the oak", latitude: 54.372, longitude: -2.944, say: "Stones, so bring shoes. Quiet before nine."), MapPlace(id: "The island side", latitude: 54.352, longitude: -2.942, say: "Boats after ten. Wear a bright cap."), MapPlace(id: "South beach", latitude: 54.292, longitude: -2.953, say: "The warmest water, and the most people.")]
    @State private var picked: MapPlace? = Ask.state == "picked" ? places[2] : nil
    var body: some View {
        PlaceMap(places: Self.places, way: Ask.state == "way" || picked != nil ? Self.places.prefix(3).map(\.at) : [], tint: Color(red: 0.02, green: 0.40, blue: 0.62), picked: $picked).ignoresSafeArea(edges: .bottom)
            .safeAreaInset(edge: .bottom) { if let picked { HStack(alignment: .top) { VStack(alignment: .leading, spacing: 3) { Text(picked.id).font(.title2.bold()); Text(picked.say).font(.body) }; Spacer(minLength: 0); Button("Close", systemImage: "xmark") { self.picked = nil }.labelStyle(.iconOnly).frame(width: 44, height: 44) }.padding(18).glassEffect(.regular, in: .rect(cornerRadius: 28)).padding(.horizontal, 12).transition(.move(edge: .bottom).combined(with: .opacity)) } }
            .animation(.smooth, value: picked).navigationTitle("Places to swim").toolbarTitleDisplayMode(.inline).sensoryFeedback(.selection, trigger: picked)
    }
}
