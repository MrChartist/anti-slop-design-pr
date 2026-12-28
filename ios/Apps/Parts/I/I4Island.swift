import SwiftUI

// The island itself is drawn by the system from ios/Widgets/Parts/PartsWidgets.swift. This page shows its three shapes at true size.

struct I4Demo: View {
    @State private var held = Ask.state == "held"
    @State private var ride = I3Ride()
    @Namespace private var space
    @Environment(\.accessibilityReduceMotion) private var calm
    private let yellow = Color(red: 0.98, green: 0.86, blue: 0.30)

    var body: some View {
        let state = BusRide.ContentState(left: .now - 240, comes: .now + 540, late: 0, here: false)
        VStack(spacing: 30) {
            Button { withAnimation(calm ? nil : .spring(duration: 0.5, bounce: 0.28)) { held.toggle() } } label: {
                Group {
                    if held {
                        VStack(alignment: .leading, spacing: 12) { HStack { BusSign(line: "N12").matchedGeometryEffect(id: "sign", in: space); Spacer(); timer(state).font(.title2.bold()).matchedGeometryEffect(id: "time", in: space) }; Text("On time at Mill Bridge").font(.headline); BusRoad(state: state) }.padding(22).frame(width: 370)
                    } else {
                        HStack { BusSign(line: "N12").matchedGeometryEffect(id: "sign", in: space); Spacer(minLength: 120); timer(state).font(.body.weight(.semibold)).matchedGeometryEffect(id: "time", in: space) }.padding(.horizontal, 12).frame(width: 244, height: 37)
                    }
                }
                .foregroundStyle(.white).background(.black, in: .rect(cornerRadius: held ? 42 : 18.5, style: .continuous))
            }
            .buttonStyle(.plain).padding(.top, 8).accessibilityHint(held ? "Makes it small" : "Opens it, as holding does")
            Spacer()
            HStack(spacing: 8) { Capsule().fill(.black).frame(width: 126, height: 37); Image(systemName: "bus.fill").foregroundStyle(yellow).frame(width: 37, height: 37).background(.black, in: .circle) }.accessibilityElement().accessibilityLabel("With a second activity, only a small bus is left")
            Text("Beside a second activity only the small bus is left, so it has to say enough on its own.").font(.headline).multilineTextAlignment(.center).padding(.horizontal, 30)
            Spacer()
            Button(ride.going ? "End it" : "Start it for real") { if ride.going { ride.end() } else { ride.start() } }.buttonStyle(.glassProminent).controlSize(.large)
            if ride.refused { Text("Live Activities are off for this app.").font(.subheadline) }
        }
        .padding(.bottom, 24).frame(maxWidth: .infinity, maxHeight: .infinity).dynamicTypeSize(...DynamicTypeSize.xxLarge)
        .background { Photo("shore.webp").scaledToFill().blur(radius: 24).overlay(.background.opacity(0.35)).ignoresSafeArea() }
        .task { if Ask.state == "real" { ride.start() } }
    }
    private func timer(_ s: BusRide.ContentState) -> some View { Text(timerInterval: Date.now...s.comes, countsDown: true).monospacedDigit().multilineTextAlignment(.trailing).frame(width: held ? 78 : 46, alignment: .trailing) }
}
