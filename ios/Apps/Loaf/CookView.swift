import SwiftUI

/// One step fills the screen. Anywhere below the words goes on, so an elbow will do, and the screen never sleeps.
struct CookView: View {
    let recipe: Recipe
    @Environment(Kitchen.self) private var kitchen
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var big = 50.0

    var body: some View {
        Group { if kitchen.step >= recipe.steps.count { AfterView(recipe: recipe) } else { cook(recipe.steps[kitchen.step]) } }
            .onAppear { UIApplication.shared.isIdleTimerDisabled = true }
            .onDisappear { UIApplication.shared.isIdleTimerDisabled = false }
    }

    private func cook(_ step: Step) -> some View {
        let n = kitchen.step, run = kitchen.timer(recipe, n)
        return NavigationStack {
            ZStack(alignment: .topLeading) {
                Ground(kind: step.kind, run: run)
                VStack(alignment: .leading, spacing: 14) {
                    Text(step.say).font(.system(size: big, weight: .semibold, design: .serif)).tracking(-1).lineHeight(.multiple(factor: 0.94)).fixedSize(horizontal: false, vertical: true)
                    Text(step.more).font(.title3.weight(.medium)).fixedSize(horizontal: false, vertical: true)
                    if let run { Left(run: run).font(.system(size: big * 1.5, weight: .semibold)).tracking(-2).monospacedDigit().padding(.top, 8) }
                    Spacer(minLength: 0)
                    if step.kind != .hands, run == nil {
                        Button { kitchen.start(recipe, n) } label: { Text("Start \(kitchen.minutes(recipe, n)) minutes").font(.title2.weight(.semibold)).frame(maxWidth: .infinity, minHeight: 64) }.buttonStyle(.glassProminent)
                    }
                    if recipe.steps.indices.contains(n + 1) { Text("Then: \(recipe.steps[n + 1].say.lowercasedFirst)").font(.body.weight(.medium)).opacity(0.85) } else { Text("Then: see how it came out").font(.body.weight(.medium)).opacity(0.85) }
                    Text("Press anywhere to go on").font(.body.weight(.semibold))
                }
                .padding(.horizontal, 24).padding(.vertical, 16)
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            }
            .foregroundStyle(step.kind == .heat ? Color.dough : Color.oven)
            .contentShape(.rect)
            .onTapGesture(perform: next)
            .accessibilityAction(named: "Next step", next)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { Button("Stop cooking", systemImage: "xmark") { dismiss() } }
                ToolbarItem(placement: .principal) { Text("\(n + 1) of \(recipe.steps.count)").font(.headline).monospacedDigit() }
                ToolbarItem(placement: .topBarTrailing) { Button("One step back", systemImage: "arrow.uturn.backward") { withAnimation(calm ? nil : .smooth) { kitchen.step = max(0, n - 1) } }.disabled(n == 0) }
            }
        }
        .environment(\.colorScheme, step.kind == .heat ? .dark : .light)
        .id(n).transition(calm ? .opacity : .push(from: .trailing))
        .sensoryFeedback(.impact(weight: .medium), trigger: n)
    }

    private func next() { withAnimation(calm ? nil : .smooth(duration: 0.35)) { kitchen.step += 1 } }
}

/// The ground tells what kind of step it is: flour for hands, dough that rises while it rests, embers while it bakes.
struct Ground: View {
    let kind: Step.Kind
    let run: Running?
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 20, paused: calm || run == nil)) { moment in
            let now = Launch.now ?? moment.date, share = run?.share(now) ?? 0
            switch kind {
            case .hands: Color.dough
            case .rest:
                ZStack(alignment: .bottom) {
                    Color(red: 0.86, green: 0.66, blue: 0.42)
                    Dough(share: 0.32 + 0.36 * share, breath: calm ? 0 : sin(moment.date.timeIntervalSinceReferenceDate * 0.8))
                        .fill(LinearGradient(colors: [Color(red: 1, green: 0.96, blue: 0.88), Color(red: 0.93, green: 0.83, blue: 0.67)], startPoint: .top, endPoint: .bottom))
                        .shadow(color: Color(red: 0.42, green: 0.22, blue: 0.05).opacity(0.35), radius: 24, y: -6)
                }
            case .heat:
                ZStack(alignment: .bottom) {
                    Color.oven
                    RadialGradient(colors: [Color(red: 1, green: 0.55, blue: 0.16), Color(red: 0.80, green: 0.24, blue: 0.05).opacity(0.75), .clear], center: UnitPoint(x: 0.5, y: 1.12), startRadius: 20, endRadius: 520 + (calm ? 0 : sin(moment.date.timeIntervalSinceReferenceDate * 1.7) * 14))
                }
            }
        }
        .ignoresSafeArea().accessibilityHidden(true)
    }
}

nonisolated struct Dough: Shape {
    var share: Double
    var breath: Double

    func path(in box: CGRect) -> Path {
        let top = box.maxY - box.height * share - breath * 3, over = box.width * 0.16
        var p = Path()
        p.move(to: CGPoint(x: box.minX - over, y: box.maxY))
        p.addCurve(to: CGPoint(x: box.midX, y: top), control1: CGPoint(x: box.minX - over, y: top + box.height * share * 0.25), control2: CGPoint(x: box.minX + box.width * 0.14, y: top))
        p.addCurve(to: CGPoint(x: box.maxX + over, y: box.maxY), control1: CGPoint(x: box.maxX - box.width * 0.14, y: top), control2: CGPoint(x: box.maxX + over, y: top + box.height * share * 0.25))
        p.closeSubpath()
        return p
    }
}

/// How dark did it come out? The answer changes the oven time of next time.
struct AfterView: View {
    let recipe: Recipe
    @Environment(Kitchen.self) private var kitchen
    @Environment(\.dismiss) private var dismiss
    @State private var dark = 0.0
    @ScaledMetric(relativeTo: .largeTitle) private var big = 40.0

    private var change: Int { -Int((dark * 6).rounded()) }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Photo(recipe.id == "loaf" ? "crust.webp" : recipe.picture).scaledToFill()
                .colorMultiply(dark > 0 ? Color(red: 1 - dark * 0.62, green: 1 - dark * 0.74, blue: 1 - dark * 0.8) : .white)
                .saturation(dark < 0 ? 1 + dark * 0.55 : 1).brightness(dark < 0 ? -dark * 0.16 : 0)
                .frame(minWidth: 0, maxWidth: .infinity, minHeight: 0, maxHeight: .infinity).clipped().ignoresSafeArea(edges: .top).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 12) {
                Text("How dark did it come out?").font(.system(size: big, weight: .semibold, design: .serif)).tracking(-0.8).fixedSize(horizontal: false, vertical: true)
                Text(change == 0 ? "Just right. Nothing changes." : "Next time \(abs(change)) \(abs(change) == 1 ? "minute" : "minutes") \(change < 0 ? "less" : "more") in the oven.").font(.title3.weight(.medium)).contentTransition(.numericText()).animation(.smooth, value: change)
                Slider(value: $dark, in: -1...1) { Text("Colour of the crust") } minimumValueLabel: { Text("Pale") } maximumValueLabel: { Text("Burnt") }.padding(.vertical, 8)
                Button { kitchen.learned[recipe.id, default: 0] += change; dismiss() } label: { Text("Remember it").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.large)
                Button("Not this time") { dismiss() }.frame(maxWidth: .infinity, minHeight: 44)
            }
            .padding(.horizontal, 24).padding(.top, 24).padding(.bottom, 8)
        }
        .sensoryFeedback(.selection, trigger: change)
        .onAppear { if Launch.screen == "after" { dark = 0.62 } }
    }
}

nonisolated extension String { var lowercasedFirst: String { prefix(1).lowercased() + dropFirst() } }
