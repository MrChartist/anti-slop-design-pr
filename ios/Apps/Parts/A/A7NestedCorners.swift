import SwiftUI

// MARK: The part. Copy from here.

/// Corners that follow whatever they lie in. At the edge of the screen they follow the glass of the phone itself, so frame, mount and picture bend round one common point at any distance.
///
///     PictureView().nestedCorners().padding(12).ignoresSafeArea()
///
/// Nothing to announce and nothing that moves by itself.
struct NestedCorners: ViewModifier {
    func body(content: Content) -> some View { content.clipShape(shape).overlay { shape.stroke(.black.opacity(0.16), lineWidth: 1) } }
    private var shape: ConcentricRectangle { ConcentricRectangle(corners: .concentric(minimum: 6), isUniform: false) }
}

/// The same away from the edge of the screen: a holder says its own radius, and what lies in it follows.
///
///     HStack { … }.cornerHolder(radius: 26, gap: 5, .quaternary)
struct CornerHolder<Fill: ShapeStyle>: ViewModifier {
    let radius: Double, gap: Double, fill: Fill
    func body(content: Content) -> some View { content.padding(gap).background(fill, in: .rect(cornerRadius: radius)).containerShape(.rect(cornerRadius: radius)) }
}

extension View {
    func nestedCorners() -> some View { modifier(NestedCorners()) }
    func cornerHolder(radius: Double, gap: Double, _ fill: some ShapeStyle) -> some View { modifier(CornerHolder(radius: radius, gap: gap, fill: fill)) }
}

// MARK: In use

/// Framing a photograph. The phone is the frame: wood at the edge, then the mount, then the picture.
struct A7Demo: View {
    @State private var mount = Ask.state == "wide" ? 40.0 : 16.0
    @State private var wood = A7Wood.walnut
    @State private var ordered = false
    @Namespace private var chosen
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ZStack {
            wood.colour
            VStack(alignment: .leading, spacing: 0) {
                Color.clear.frame(minHeight: 180).overlay { Photo("high.webp").scaledToFill() }.nestedCorners().accessibilityElement().accessibilityLabel("The log hut under a pink sky")
                panel.padding(.horizontal, max(4, 24 - mount)).padding(.top, 20)
            }
            .padding([.horizontal, .bottom], mount).padding(.top, max(mount, 50)).background(scheme == .dark ? Color(red: 0.13, green: 0.14, blue: 0.15) : Color(red: 0.96, green: 0.97, blue: 0.98)).nestedCorners().padding(14)
        }
        .ignoresSafeArea().animation(calm ? nil : .smooth(duration: 0.4), value: wood)
        .alert("This is a sample. No frame is made.", isPresented: $ordered) {}
    }

    private var panel: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("The log hut, framed").font(.title2.bold()).fixedSize(horizontal: false, vertical: true)
            VStack(alignment: .leading, spacing: 2) {
                LabeledContent("Mount") { Text("\(Int(mount / 8 * 10)) mm").monospacedDigit().contentTransition(.numericText(value: mount)) }
                Slider(value: $mount, in: 8...44, step: 4) { Text("Width of the mount") }
            }
            HStack(spacing: 4) { ForEach(A7Wood.allCases) { choice($0) } }.cornerHolder(radius: 26, gap: 5, .quaternary)
            Button { ordered = true } label: { Text("Order for 62 €").font(.headline).foregroundStyle(scheme == .dark ? Color.black : Color.white).frame(maxWidth: .infinity) }.buttonStyle(.borderedProminent).buttonBorderShape(.capsule).controlSize(.large).tint(Color.primary)
        }
        .tint(wood.colour).padding(.bottom, 12).dynamicTypeSize(...DynamicTypeSize.accessibility1)
    }

    private func choice(_ one: A7Wood) -> some View {
        Button { wood = one } label: {
            Text(one.rawValue).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity, minHeight: 44).foregroundStyle(wood == one ? Color.white : Color.primary)
                .background { if wood == one { ConcentricRectangle(corners: .concentric(minimum: 6), isUniform: true).fill(one.colour).matchedGeometryEffect(id: "chosen", in: chosen) } }.contentShape(.rect)
        }
        .buttonStyle(.plain).accessibilityAddTraits(wood == one ? .isSelected : []).sensoryFeedback(.selection, trigger: wood == one) { $1 }
    }
}

nonisolated private enum A7Wood: String, CaseIterable, Identifiable {
    case walnut = "Walnut", blue = "Painted blue", red = "Red lacquer"
    var id: String { rawValue }
    var colour: Color { switch self { case .walnut: Color(red: 0.40, green: 0.24, blue: 0.15); case .blue: Color(red: 0.13, green: 0.31, blue: 0.50); case .red: Color(red: 0.66, green: 0.13, blue: 0.11) } }
}
