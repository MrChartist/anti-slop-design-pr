import SwiftUI

// MARK: The part. Copy from here.

/// A choice between ways to pay. The whole price stands in the row and again on the button; nothing is crossed out, nothing is "most popular", and the free way is a row like the others.
///
/// For a real shop use the same rows with StoreKit's `Product`: `product.displayPrice` for the price and `AppStore.sync()` for "I paid before".
struct PlanPicker: View {
    struct Plan: Identifiable, Hashable { let id: String, price: String, say: String, button: String, after: String }
    let plans: [Plan]
    @Binding var chosen: Plan

    var body: some View {
        VStack(spacing: 0) {
            ForEach(plans) { p in
                Button { withAnimation(.snappy) { chosen = p } } label: {
                    HStack(alignment: .firstTextBaseline, spacing: 14) {
                        Image(systemName: chosen == p ? "checkmark.circle.fill" : "circle").font(.title2).foregroundStyle(chosen == p ? AnyShapeStyle(.tint) : AnyShapeStyle(.tertiary)).contentTransition(.symbolEffect(.replace))
                        VStack(alignment: .leading, spacing: 3) { ViewThatFits(in: .horizontal) { HStack(alignment: .firstTextBaseline) { Text(p.id).font(.title3.bold()); Spacer(minLength: 12); Text(p.price).font(.title3).monospacedDigit() }; VStack(alignment: .leading) { Text(p.id).font(.title3.bold()); Text(p.price).font(.title3) } }; Text(p.say).foregroundStyle(.secondary).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true) }
                    }
                    .padding(.vertical, 16).contentShape(.rect)
                }
                .buttonStyle(.plain).accessibilityAddTraits(chosen == p ? .isSelected : []); if p != plans.last { Divider() }
            }
        }
        .sensoryFeedback(.selection, trigger: chosen)
    }
}

// MARK: In use

struct K2Demo: View {
    private static let plans = [PlanPicker.Plan(id: "One day", price: "€4", say: "All islands, until midnight.", button: "Pay €4 for today", after: "Paid once."), PlanPicker.Plan(id: "All summer", price: "€38", say: "All islands, from May to September. Pays for itself on the tenth day.", button: "Pay €38 for the summer", after: "Paid once. It does not renew."), PlanPicker.Plan(id: "By the ride", price: "€1.50 each", say: "Pay on board, as before.", button: "Go on without a pass", after: "Nothing to pay now.")]
    @State private var chosen = plans[Ask.state == "free" ? 2 : 1]
    @State private var said: String?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Color.clear.frame(height: 270).background { Photo("place-19.webp").scaledToFill() }.clipped()
                VStack(alignment: .leading, spacing: 6) { Text("How often will you cross?").font(.largeTitle.bold()).tracking(-0.5).fixedSize(horizontal: false, vertical: true); PlanPicker(plans: Self.plans, chosen: $chosen) }.padding(.horizontal, 20)
            }
        }
        .ignoresSafeArea(edges: .top).navigationTitle("Ferry pass").toolbarTitleDisplayMode(.inline).tint(Color(red: 0.05, green: 0.36, blue: 0.58))
        .safeAreaBar(edge: .bottom) { VStack(spacing: 8) { Button { said = "This is a sample. No money moves." } label: { Text(chosen.button).contentTransition(.numericText()).frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge); HStack { Text(chosen.after).foregroundStyle(.secondary); Spacer(); Button("I paid before") { said = "Here the shop would look for what you bought." } }.font(.subheadline).frame(minHeight: 36) }.padding(.horizontal, 20).padding(.bottom, 4) }
        .alert(said ?? "", isPresented: Binding { said != nil } set: { if !$0 { said = nil } }) { Button("Good") {} }
    }
}
