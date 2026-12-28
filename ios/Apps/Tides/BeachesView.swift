import SwiftUI

/// Every beach by its photograph, with the water in it as it stands now.
struct BeachesView: View {
    @Environment(Store.self) private var store
    @AppStorage("unit") private var unit = Unit.metres
    @State private var path: [Beach] = Launch.screen == "beach" ? [Beach.named("arch")] : []
    @State private var search = ""
    @State private var settings = Launch.screen == "settings"
    @Namespace private var space

    private var found: [Beach] { search.isEmpty ? Beach.all : Beach.all.filter { b in b.name.localizedStandardContains(search) || b.marks.contains { $0.name.localizedStandardContains(search) } } }

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 320), spacing: 16)], spacing: 16) {
                    ForEach(found) { beach in
                        NavigationLink(value: beach) { card(beach) }.buttonStyle(.plain).matchedTransitionSource(id: beach.id, in: space)
                    }
                }
                .padding(.horizontal, 16).padding(.bottom, 24)
            }
            .overlay { if found.isEmpty { ContentUnavailableView.search(text: search) } }
            .navigationTitle("Beaches")
            .navigationDestination(for: Beach.self) { BeachView(beach: $0).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
            .searchable(text: $search, prompt: "A beach, or a mark on it")
            .toolbar { Button("Settings", systemImage: "gearshape") { settings = true } }
            .sheet(isPresented: $settings) { SettingsView() }
        }
    }

    private func card(_ beach: Beach) -> some View {
        let now = currentTime(), level = beach.level(now), next = beach.turns(from: now, to: now + 50000).first
        return VStack(alignment: .leading, spacing: 2) {
            Text(beach.name).font(.title2.bold())
            Text("\(unit.say(level)), \(next?.high == true ? "coming in until" : "going out until") \(next?.date.clock ?? "later")").font(.subheadline.weight(.medium)).monospacedDigit()
        }
        .foregroundStyle(.white).padding(18).padding(.top, 60)
        .frame(maxWidth: .infinity, minHeight: 210, alignment: .bottomLeading)
        .background { LinearGradient(colors: [.clear, .black.opacity(0.62)], startPoint: UnitPoint(x: 0.5, y: 0.35), endPoint: .bottom) }
        .pictureGround(beach.picture)
        .clipShape(.rect(cornerRadius: 26, style: .continuous))
        .contentShape(.rect(cornerRadius: 26))
        .accessibilityElement(children: .combine)
    }
}

/// One beach: what is dry now, and until when, mark by mark from the top of the sand down.
struct BeachView: View {
    let beach: Beach
    @Environment(Store.self) private var store
    @AppStorage("unit") private var unit = Unit.metres
    @State private var warn = false

    var body: some View {
        let now = currentTime(), level = beach.level(now)
        List {
            Section {
                ForEach(beach.marks) { mark in
                    let dry = level < mark.height, next = beach.crossing(mark.height, after: now)
                    LabeledContent {
                        Text(next.map { "until \($0.clock)" } ?? "all day").monospacedDigit()
                    } label: {
                        Text(mark.name)
                        HStack(spacing: 5) { Image(systemName: dry ? "figure.walk" : "water.waves").accessibilityHidden(true); Text(dry ? "Dry" : "Under water") }.font(.subheadline).foregroundStyle(dry ? AnyShapeStyle(.secondary) : AnyShapeStyle(.tint))
                    }
                }
            } header: {
                VStack(alignment: .leading, spacing: 10) {
                    Color.clear.frame(height: 330).overlay { Photo(beach.picture).scaledToFill() }.clipped().accessibilityHidden(true)
                    Text(beach.about).font(.title3.weight(.medium)).foregroundStyle(.primary).textCase(nil).fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 20).padding(.vertical, 8)
                }
                .listRowInsets(EdgeInsets()).padding(.horizontal, -20).padding(.bottom, 6)
            }
            Section { DayLine(beach: beach, day: now.startOfDay, at: now, ink: .tide).frame(height: 84).padding(.vertical, 8) } footer: { Text("Times are a sample and not for finding your way at sea.") }
        }
        .contentMargins(.top, 0, for: .scrollContent)
        .ignoresSafeArea(edges: .top)
        .navigationTitle(beach.name).toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Button("Warn me", systemImage: "bell") { warn = true } } }
        .safeAreaBar(edge: .bottom) {
            Button { store.beach = beach; store.chosen = nil; store.tab = .today } label: { Text("Watch this beach").frame(maxWidth: .infinity) }.mainButton().controlSize(.large).padding(.horizontal, 20).padding(.bottom, 8)
        }
        .sheet(isPresented: $warn) { WarnView(beach: beach) }
    }
}
