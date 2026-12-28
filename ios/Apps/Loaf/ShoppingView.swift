import SwiftUI

/// Walks the shop aisle by aisle. What is in the basket goes grey and stays where it was.
struct ShoppingView: View {
    @Environment(Kitchen.self) private var kitchen

    var body: some View {
        NavigationStack {
            List {
                ForEach(Dictionary(grouping: kitchen.list, by: \.aisle).sorted { $0.key < $1.key }, id: \.key) { aisle, foods in
                    Section(aisle) { ForEach(foods.sorted { $0.name < $1.name }) { food in row(food) }.onDelete { at in let gone = at.map { foods.sorted { $0.name < $1.name }[$0].name }; kitchen.list.removeAll { gone.contains($0.name) } } }
                }
            }
            .overlay { if kitchen.list.isEmpty { ContentUnavailableView { Label("Nothing to buy", systemImage: "basket") } description: { Text("Open a recipe and put what is missing on the list.") } } }
            .navigationTitle("Shopping")
            .toolbar {
                if !kitchen.list.isEmpty {
                    ShareLink(item: kitchen.list.filter { !kitchen.got.contains($0.name) }.map { "\($0.name), \($0.say(1))" }.joined(separator: "\n"))
                    Menu("More", systemImage: "ellipsis") { Button("Clear what is in the basket") { withAnimation { kitchen.list.removeAll { kitchen.got.contains($0.name) }; kitchen.got = [] } }; Button("Clear all", role: .destructive) { withAnimation { kitchen.list = []; kitchen.got = [] } } }
                }
            }
            .sensoryFeedback(.selection, trigger: kitchen.got)
        }
    }

    private func row(_ food: Food) -> some View {
        let got = kitchen.got.contains(food.name)
        return Button { withAnimation(.snappy) { if got { kitchen.got.remove(food.name) } else { kitchen.got.insert(food.name) } } } label: {
            HStack(spacing: 14) {
                Image(systemName: got ? "checkmark.circle.fill" : "circle").font(.title2).foregroundStyle(got ? AnyShapeStyle(.tint) : AnyShapeStyle(.tertiary))
                Text(food.name).strikethrough(got); Spacer(); Text(food.say(1)).monospacedDigit()
            }
            .foregroundStyle(got ? .secondary : .primary).contentShape(.rect)
        }
        .buttonStyle(.plain).accessibilityAddTraits(got ? .isSelected : [])
    }
}
