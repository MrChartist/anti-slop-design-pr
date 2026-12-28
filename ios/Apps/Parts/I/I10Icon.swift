import SwiftUI

// The icons are made by tools/ios-icons.mjs, three pictures for each app, and lie in ios/Apps/<App>/Assets.xcassets.

/// Twelve icons on a Home Screen, in the three looks a phone can ask for. One thing in each, large, with no words in it, and still itself in grey.
struct I10Demo: View {
    enum Look: String, CaseIterable { case light = "Light", dark = "Dark", tinted = "Tinted" }
    @State private var look: Look = Ask.state == "dark" ? .dark : Ask.state == "tinted" ? .tinted : .light
    private let apps = ["Tides", "Loaf", "NightLine", "Aloud", "Cabinet", "Lamp", "Even", "Post", "Hut", "Green", "Margin", "Pace"]
    private let tint = Color(red: 0.62, green: 0.86, blue: 0.95)
    var body: some View {
        VStack(spacing: 0) {
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 18), count: 4), spacing: 26) {
                ForEach(apps, id: \.self) { a in
                    VStack(spacing: 6) {
                        Photo("icon-\(a)-\(look.rawValue.lowercased()).jpg").aspectRatio(1, contentMode: .fit).overlay { if look == .tinted { tint.blendMode(.multiply) } }.clipShape(.rect(cornerRadius: 17, style: .continuous)).id(look).transition(.opacity)
                        Text(a == "NightLine" ? "Night Line" : a).font(.caption).lineLimit(1).foregroundStyle(.white).shadow(color: .black.opacity(0.5), radius: 3)
                    }
                    .accessibilityElement(children: .ignore).accessibilityLabel(a)
                }
            }
            Spacer(minLength: 20)
            Picker("Look", selection: $look.animation(.smooth)) { ForEach(Look.allCases, id: \.self) { Text($0.rawValue) } }.pickerStyle(.segmented).padding(8).glassEffect(.regular, in: .capsule)
        }
        .padding(.horizontal, 24).padding(.vertical, 20).frame(maxWidth: .infinity, maxHeight: .infinity).dynamicTypeSize(...DynamicTypeSize.xxLarge)
        .background { Photo("place-19.webp").scaledToFill().overlay(.black.opacity(look == .light ? 0.08 : 0.5)).animation(.smooth, value: look).ignoresSafeArea() }.environment(\.colorScheme, look == .light ? .light : .dark)
    }
}
