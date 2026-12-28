import AppIntents
import SwiftUI

// The controls are in ios/Widgets/Parts/PartsWidgets.swift, what they do is in ios/Shared/Parts/BusLive.swift.

/// Control Centre cannot be opened by an app, so the page shows the two controls in their sizes and says how to add them.
struct I5Demo: View {
    @AppStorage("hall") private var light = false
    @State private var tea: Date?
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            GlassEffectContainer(spacing: 14) {
                HStack(spacing: 14) {
                    Button { withAnimation(.snappy) { light.toggle() } } label: { Label { VStack(alignment: .leading) { Text("Hall light").font(.headline); Text(light ? "On" : "Off").font(.subheadline) }.frame(maxWidth: .infinity, alignment: .leading) } icon: { Image(systemName: light ? "lamp.ceiling.fill" : "lamp.ceiling").font(.title).foregroundStyle(light ? .black : .white).frame(width: 52, height: 52).background(light ? AnyShapeStyle(.yellow) : AnyShapeStyle(.white.opacity(0.18)), in: .circle).contentTransition(.symbolEffect(.replace)) }.padding(12) }
                        .buttonStyle(.plain).glassEffect(.regular.interactive(), in: .capsule).accessibilityValue(light ? "On" : "Off")
                    Button { Task { _ = try? await StartTea().perform(); tea = .now + 240 } } label: { Image(systemName: "cup.and.saucer.fill").font(.title).frame(width: 76, height: 76) }.buttonStyle(.plain).glassEffect(.regular.interactive(), in: .circle).accessibilityLabel("Tea, four minutes")
                }
            }
            if let tea { Text("Tea in \(Text(timerInterval: Date.now...tea, countsDown: true))").font(.title3.weight(.semibold)).monospacedDigit() }
            Spacer()
            Text("Put them where your thumb is").font(.largeTitle.bold()).tracking(-0.5)
            Text("Open Control Centre, hold an empty place, press Add a Control, and look for Parts. The same two fit on the Lock Screen and on the Action button.").font(.title3).fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).environment(\.colorScheme, .dark)
        .background { Photo("barn.webp").scaledToFill().overlay(.black.opacity(light ? 0.42 : 0.68)).animation(.smooth, value: light).ignoresSafeArea() }.sensoryFeedback(.impact, trigger: light)
    }
}
