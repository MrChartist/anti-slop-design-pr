import SwiftUI
import AuthenticationServices
import PassKit

// MARK: The part. Copy from here.

/// Apple's own button for signing in, as Apple wants it: never redrawn, black on light and white on dark, at least 44 points high, and growing with the reader's text size.
///
///     AppleSignInKey { result in finish(result) }
///     AppleKeyShape { Button("Use email instead") { … } }   // a neighbour of the same height
///
/// Needs the capability Sign in with Apple in the app's target. The label is translated by the system.
struct AppleSignInKey: View {
    let finish: (Result<ASAuthorization, any Error>) -> Void
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        AppleKeyShape {
            SignInWithAppleButton(.continue) { request in request.requestedScopes = [.email] } onCompletion: { finish($0) }
                .signInWithAppleButtonStyle(scheme == .dark ? .white : .black).id(scheme)
        }
    }
}

/// Apple's own button for paying. Where the phone cannot pay this way, it gives its place to the other button you hand it.
///
///     ApplePayKey(.rent) { startPayment() } other: { Button("Pay by card") { … } }
///
/// Needs the capability Apple Pay and a merchant name. Start a real `PKPaymentRequest` in the action.
struct ApplePayKey<Other: View>: View {
    let label: PayWithApplePayButtonLabel, act: () -> Void, other: Other
    init(_ label: PayWithApplePayButtonLabel, act: @escaping () -> Void, @ViewBuilder other: () -> Other) { self.label = label; self.act = act; self.other = other() }

    var body: some View {
        AppleKeyShape { if PKPaymentAuthorizationController.canMakePayments() { PayWithApplePayButton(label, action: act).payWithApplePayButtonStyle(.automatic) } else { other } }
    }
}

/// One height, one shape and one greatest width for everything that stands beside a system button.
struct AppleKeyShape<Key: View>: View {
    @ViewBuilder let key: Key
    @ScaledMetric(relativeTo: .title3) private var tall = 54.0
    var body: some View { key.frame(maxWidth: 420).frame(height: min(84, max(44, tall))).clipShape(.capsule) }
}

// MARK: In use

/// Borrowing a violin for a month: first who you are, then the rent.
struct B10Demo: View {
    @State private var known = Ask.state == "pay"
    @State private var trouble = false
    @State private var asking = false
    @Environment(\.colorScheme) private var scheme
    @Environment(\.dynamicTypeSize) private var type
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ViewThatFits(in: .vertical) { page; ScrollView { page } }
            .background(scheme == .dark ? Color(red: 0.09, green: 0.13, blue: 0.11) : Color(red: 0.78, green: 0.85, blue: 0.79))
            .toolbar { if known { Button("Back to signing in", systemImage: "person.crop.circle") { move(false) } } }
            .alert("This is a sample. No money moves.", isPresented: $asking) {}
    }

    private var page: some View {
        VStack(alignment: .leading, spacing: 0) {
            Color.clear.frame(minHeight: type.isAccessibilitySize ? 150 : 320)
                .overlay { GeometryReader { room in Photo("violin.webp").scaledToFit().frame(height: room.size.height * (known ? 1.42 : 1.22)).rotationEffect(.degrees(known ? 58 : 24)).position(x: room.size.width * (known ? 0.50 : 0.60), y: room.size.height * (known ? 0.46 : 0.36)) } }
                .accessibilityElement().accessibilityLabel("A violin with dark amber varnish")
            VStack(alignment: .leading, spacing: 0) { if known { pay.transition(.opacity) } else { sign.transition(.opacity) } }.padding(.horizontal, 24).padding(.bottom, 16)
        }
    }

    private var sign: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("A violin for a month").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(trouble ? "Signing in did not finish. Nothing was saved, so you can simply try again." : "We need to know who has it. Your address stays with the workshop.").font(.title3).fixedSize(horizontal: false, vertical: true).padding(.bottom, 10)
            AppleSignInKey { result in if case .success = result { move(true) } else { withAnimation { trouble = true } } }
            AppleKeyShape { Button { move(true) } label: { Text("Use email instead").font(.title3.weight(.medium)).lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth: .infinity, maxHeight: .infinity).background(.primary.opacity(0.10)).contentShape(.rect) }.buttonStyle(.plain) }
        }
    }
    private var pay: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Yours until \(end.formatted(.dateTime.day().month(.wide)))").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            LabeledContent("Rent for one month") { Text("24.00 €").monospacedDigit() }.font(.title3)
            LabeledContent("Bow and case") { Text("included") }.font(.title3).padding(.bottom, 10)
            ApplePayKey(.rent) { asking = true } other: { Button { asking = true } label: { Text("Pay by card").font(.title3.weight(.medium)).frame(maxWidth: .infinity, maxHeight: .infinity).background(.primary.opacity(0.10)) }.buttonStyle(.plain) }
            Text("Bring it back on any weekday. A broken string costs nothing.").font(.subheadline).fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(.primary)
    }
    private var end: Date { Calendar.current.date(byAdding: .month, value: 1, to: currentTime()) ?? currentTime() }
    private func move(_ to: Bool) { withAnimation(calm ? .easeInOut(duration: 0.2) : .spring(duration: 0.8, bounce: 0.14)) { known = to; trouble = false } }
}
