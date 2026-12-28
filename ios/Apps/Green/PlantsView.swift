import SwiftUI

/// Rooms from the brightest to the darkest, because that is what decides where a plant can live.
struct PlantsView: View {
    @Environment(Garden.self) private var garden
    @State private var path: [Plant] = []
    @State private var add = false
    @Namespace private var space
    @ScaledMetric(relativeTo: .headline) private var wide = 168.0
    private static let order = ["In the window", "Beside the window", "Away from the window"]

    var body: some View {
        let now = currentTime()
        NavigationStack(path: $path) {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 30) {
                    ForEach(Self.order.filter { light in garden.plants.contains { $0.light == light } }, id: \.self) { light in
                        VStack(alignment: .leading, spacing: 12) {
                            Text(light).font(.title2.bold()).padding(.horizontal, 20).accessibilityAddTraits(.isHeader)
                            ScrollView(.horizontal) { HStack(spacing: 12) { ForEach(garden.plants.filter { $0.light == light }) { p in NavigationLink(value: p) { tile(p, now) }.buttonStyle(.plain).matchedTransitionSource(id: p.id, in: space) } }.padding(.horizontal, 20).scrollTargetLayout() }.scrollIndicators(.hidden).scrollTargetBehavior(.viewAligned)
                        }
                    }
                }
                .padding(.bottom, 24)
            }
            .overlay { if garden.plants.isEmpty { ContentUnavailableView("No plants yet", systemImage: "leaf") } }
            .navigationTitle("Plants")
            .toolbar { Button("Add a plant", systemImage: "plus") { add = true } }
            .navigationDestination(for: Plant.self) { PlantView(id: $0.id).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
            .sheet(isPresented: $add) { AddView() }
        }
        .onAppear { if let s = Launch.screen, ["plant", "year", "ill", "answer"].contains(s) { path = [garden.plants[s == "plant" ? 2 : 1]] } }
    }

    private func tile(_ p: Plant, _ now: Date) -> some View {
        let days = p.days(now)
        return VStack(alignment: .leading, spacing: 8) {
            Color.clear.frame(width: min(300, wide), height: min(330, wide * 1.28)).background { Portrait(plant: p).scaledToFill() }.clipShape(.rect(cornerRadius: 22, style: .continuous))
            VStack(alignment: .leading, spacing: 1) { Text(p.name).font(.headline); Text(days <= 0 ? "Thirsty" : days == 1 ? "Water tomorrow" : "Water in \(days) days").font(.subheadline).foregroundStyle(days <= 0 ? AnyShapeStyle(.tint) : AnyShapeStyle(.secondary)) }
        }
        .accessibilityElement(children: .combine)
    }
}

struct PlantView: View {
    let id: String
    @Environment(Garden.self) private var garden
    @Environment(\.dismiss) private var dismiss
    @State private var ill = false

    var body: some View {
        let now = currentTime()
        if let p = garden.plants.first(where: { $0.id == id }) {
            ScrollViewReader { scroll in
                ScrollView {
                    VStack(alignment: .leading, spacing: 26) {
                        Color.clear.frame(height: 440).background { Portrait(plant: p).scaledToFill() }.clipped()
                        VStack(alignment: .leading, spacing: 8) {
                            Text(p.name).font(.largeTitle.bold()).tracking(-0.6)
                            Text("\(p.kind), \(p.room.lowercasedFirst)").foregroundStyle(.secondary)
                            Text("\(p.water), every \(p.pause(now)) days at this time of year. \(p.light).").font(.title3).padding(.top, 4)
                        }
                        .padding(.horizontal, 24)
                        VStack(alignment: .leading, spacing: 4) { Text("Its year").font(.title2.bold()); Text("A leaf for every time you watered it. Now is at the top.").foregroundStyle(.secondary); Vine(given: p.given, now: now).frame(height: 380) }.padding(.horizontal, 24).id("year")
                        Button("Let it go", role: .destructive) { garden.plants.removeAll { $0.id == p.id }; dismiss() }.frame(maxWidth: .infinity, minHeight: 44)
                    }
                    .padding(.bottom, 24)
                }
                .ignoresSafeArea(edges: .top)
                .task { guard let s = Launch.screen else { return }; try? await Task.sleep(for: .seconds(0.8)); if s == "year" { scroll.scrollTo("year", anchor: .top) }; if s == "ill" || s == "answer" { ill = true } }
            }
            .toolbarVisibility(.hidden, for: .tabBar).toolbarTitleDisplayMode(.inline)
            .safeAreaBar(edge: .bottom) { HStack(spacing: 10) { Button { garden.water(p) } label: { Label("Watered", systemImage: "drop").frame(maxWidth: .infinity) }.mainButton(); Button { ill = true } label: { Text("Looks ill").frame(maxWidth: .infinity) }.buttonStyle(.glass) }.controlSize(.large).padding(.horizontal, 20).padding(.bottom, 8) }
            .sheet(isPresented: $ill) { IllView(plant: p) }
            .sensoryFeedback(.success, trigger: p.given.count)
        }
    }
}

nonisolated extension String { var lowercasedFirst: String { prefix(1).lowercased() + dropFirst() } }
