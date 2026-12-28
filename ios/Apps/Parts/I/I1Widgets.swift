import SwiftUI
import WidgetKit

// The widget itself is in ios/Shared/Parts/TideFaces.swift and ios/Widgets/Parts/PartsWidgets.swift.

/// The three sizes at their true size, on a picture as on a Home Screen.
struct I1Demo: View {
    @State private var now = currentTime()
    @State private var hour = Ask.state == "low" ? 6.2 : 0.0
    var body: some View {
        let t = now + hour * 3600
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                HStack(alignment: .top, spacing: 22) {
                    I1Plate(now: t, size: CGSize(width: 164, height: 164)) { TideSmall(now: t) }
                    Text("The water in it stands as high as at the beach. Drag to move the day.").font(.headline).foregroundStyle(.white).shadow(color: .black.opacity(0.6), radius: 6).frame(maxWidth: .infinity, alignment: .leading)
                }
                I1Plate(now: t, size: CGSize(width: 350, height: 164)) { TideMedium(now: t) }
                I1Plate(now: t, size: CGSize(width: 350, height: 367)) { TideLarge(now: t) }
            }
            .padding(20)
        }
        .frame(maxWidth: .infinity).background { Photo("place-12.webp").scaledToFill().overlay(.black.opacity(0.25)).ignoresSafeArea() }
        .safeAreaBar(edge: .bottom) { Slider(value: $hour, in: 0...12) { Text("Hours from now") } minimumValueLabel: { Text("Now") } maximumValueLabel: { Text("12 h") }.padding(.horizontal, 20).padding(.vertical, 12).glassEffect(.regular, in: .capsule).padding(.horizontal, 20).padding(.bottom, 8) }
        .navigationTitle("The tide").toolbarTitleDisplayMode(.inline)
    }
}

/// A widget's plate: the system draws it on a real Home Screen, this only stands in for it here.
private struct I1Plate<Face: View>: View {
    let now: Date, size: CGSize
    @ViewBuilder let face: Face
    var body: some View { face.padding(16).frame(width: size.width, height: size.height).background { TideGround(now: now) }.clipShape(.rect(cornerRadius: 26, style: .continuous)).environment(\.colorScheme, .dark).dynamicTypeSize(...DynamicTypeSize.xxLarge) }
}
