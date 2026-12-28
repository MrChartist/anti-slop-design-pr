import SwiftUI

/// The first start is the app itself: move the sea once, then choose a beach.
struct StartView: View {
    let done: () -> Void
    @Environment(Store.self) private var store
    @State private var hour = 13.2
    @State private var from: Double?
    @State private var moved = false
    @ScaledMetric(relativeTo: .largeTitle) private var big = 46.0

    var body: some View {
        let at = currentTime().startOfDay + hour * 3600
        ZStack(alignment: .bottomLeading) {
            Shore(level: store.beach.level(at), sun: max(9, store.beach.sun(at)))
            LinearGradient(colors: [.clear, Color(red: 0.01, green: 0.10, blue: 0.20).opacity(0.6)], startPoint: .top, endPoint: .bottom).frame(height: 460).frame(maxHeight: .infinity, alignment: .bottom).ignoresSafeArea().allowsHitTesting(false)
            VStack(alignment: .leading, spacing: 12) {
                Text(moved ? "That is all\nthere is to it" : "Pull the sea\nacross the day").font(.system(size: big, weight: .bold)).tracking(-1).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                Text(moved ? "Which beach is yours?" : "Drag left or right, anywhere.").font(.title3.weight(.medium))
                Menu {
                    ForEach(Beach.all) { beach in Button(beach.name) { store.beach = beach; done() } }
                } label: { Text("Choose a beach").frame(maxWidth: .infinity) }
                    .buttonStyle(.glassProminent).tint(.white).foregroundStyle(Color(red: 0, green: 0.27, blue: 0.36)).controlSize(.extraLarge).padding(.top, 14)
            }
            .foregroundStyle(.white).dynamicTypeSize(...DynamicTypeSize.accessibility2).padding(.horizontal, 24).padding(.bottom, 20)
        }
        .contentShape(.rect)
        .gesture(DragGesture().onChanged { move in
            if from == nil { from = hour }
            hour = min(23.9, max(0, (from ?? hour) + move.translation.width / 24))
        }.onEnded { _ in from = nil; withAnimation(.smooth) { moved = true } })
        .sensoryFeedback(.success, trigger: moved)
    }
}
