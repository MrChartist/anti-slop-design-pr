import SwiftUI

/// The question is not what looks nice, but what can be on the table in time.
struct RecipesView: View {
    @Environment(Kitchen.self) private var kitchen
    @State private var by = currentTime().addingTimeInterval(4.5 * 3600)
    @State private var path: [Recipe] = Launch.screen == "recipe" ? [Recipe.all[0]] : []
    @Namespace private var space

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    ViewThatFits(in: .horizontal) { HStack(spacing: 12) { ask; time }; VStack(alignment: .leading) { ask; time } }.padding(.horizontal, 16)
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 320), spacing: 16)], spacing: 16) {
                        ForEach(Recipe.all) { recipe in NavigationLink(value: recipe) { card(recipe) }.buttonStyle(.plain).matchedTransitionSource(id: recipe.id, in: space) }
                    }
                    .padding(.horizontal, 16)
                }
                .padding(.bottom, 24)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Loaf")
            .navigationDestination(for: Recipe.self) { RecipeView(recipe: $0).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
        }
    }

    private var ask: some View { Text("On the table by").font(.title3.weight(.medium)) }
    private var time: some View { DatePicker("On the table by", selection: $by, displayedComponents: .hourAndMinute).labelsHidden().controlSize(.large) }

    private func card(_ recipe: Recipe) -> some View {
        let start = by - Double(recipe.minutes) * 60, late = start < currentTime()
        return VStack(alignment: .leading, spacing: 3) {
            Text(recipe.name).font(.system(.title, design: .serif).weight(.semibold))
            Text(late ? "Too late for \(by.formatted(date: .omitted, time: .shortened)). It takes \(spell(recipe.minutes))." : "Start by \(start.formatted(date: .omitted, time: .shortened)). \(recipe.hands) minutes of it are work.").font(.subheadline.weight(.medium)).monospacedDigit()
        }
        .foregroundStyle(.white).padding(18).padding(.top, 70)
        .frame(maxWidth: .infinity, minHeight: 250, alignment: .bottomLeading)
        .background { LinearGradient(colors: [.clear, .black.opacity(0.75)], startPoint: UnitPoint(x: 0.5, y: 0.3), endPoint: .bottom) }
        .pictureGround(recipe.picture)
        .saturation(late ? 0.25 : 1)
        .clipShape(.rect(cornerRadius: 28, style: .continuous)).contentShape(.rect(cornerRadius: 28))
        .accessibilityElement(children: .combine)
        .animation(.smooth, value: late)
    }
}

nonisolated func spell(_ minutes: Int) -> String { Duration.seconds(minutes * 60).formatted(.units(allowed: [.hours, .minutes], width: .wide)) }

/// What goes in, for as many as are coming, and one button.
struct RecipeView: View {
    let recipe: Recipe
    @Environment(Kitchen.self) private var kitchen
    @State private var eating: Int
    @State private var added = false

    init(recipe: Recipe) { self.recipe = recipe; _eating = State(initialValue: recipe.serves) }

    var body: some View {
        let times = Double(eating) / Double(recipe.serves)
        List {
            Section {
                VStack(alignment: .leading, spacing: 8) {
                    Text(recipe.name).font(.system(.largeTitle, design: .serif).weight(.semibold))
                    Text(recipe.about).font(.title3).foregroundStyle(.secondary)
                    Text("\(spell(recipe.minutes).replacing(",", with: " and")) from start to table. Your hands are needed for \(recipe.hands) minutes.").padding(.top, 4)
                }
                .listRowBackground(Color.clear).listRowInsets(EdgeInsets(top: 4, leading: 4, bottom: 4, trailing: 4))
            } header: { Photo(recipe.picture).scaledToFill().frame(maxWidth: .infinity).frame(height: 360).clipped().listRowInsets(EdgeInsets()).padding(.horizontal, -20).accessibilityHidden(true) }
            Section {
                Stepper("For \(eating)", value: $eating.animation(), in: 1...16)
                ForEach(recipe.foods) { food in LabeledContent(food.name) { Text(food.say(times)).monospacedDigit().contentTransition(.numericText()).foregroundStyle(.primary) } }
                Button(added ? "On your list" : "Put it on the shopping list", systemImage: added ? "checkmark" : "basket") { kitchen.add(recipe, times); added = true }.disabled(added)
            }
            Section("What you will do") { ForEach(Array(recipe.steps.enumerated()), id: \.offset) { n, step in LabeledContent(step.say) { Text("\(kitchen.minutes(recipe, n)) min").monospacedDigit() } } }
        }
        .contentMargins(.top, 0, for: .scrollContent).ignoresSafeArea(edges: .top)
        .toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar)
        .safeAreaBar(edge: .bottom) { Button { kitchen.step = 0; kitchen.cooking = recipe } label: { Text("Start cooking").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.large).padding(.horizontal, 20).padding(.bottom, 8) }
        .sensoryFeedback(.success, trigger: added)
    }
}
