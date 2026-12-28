import SwiftUI
import AuthenticationServices

// MARK: The part. Copy from here.

/// Three ways in, with the one this person used last time on top. No passwords, no wall of logos.
///
///     SignInWays(last: .passkey, mail: $mail, writing: $writing, passkey: askForPasskey, sendMail: sendLink) { result in signedIn(result) }
///
/// Passkeys: ask an ASAuthorizationController with ASAuthorizationPlatformPublicKeyCredentialProvider in `passkey`. The Apple button is the system's own and as large as the others, as Apple asks.
/// `rehearse` answers the Apple button without asking anybody, for demos and tests. The mail button grows into its own field, and with reduced motion it simply changes.
struct SignInWays: View {
    nonisolated enum Way: String, CaseIterable { case passkey, apple, email }
    var last: Way?
    @Binding var mail: String
    @Binding var writing: Bool
    let passkey: () -> Void, sendMail: () -> Void
    var rehearse: (() -> Void)?
    let apple: (Result<ASAuthorization, any Error>) -> Void
    @Namespace private var glass
    @FocusState private var typing: Bool
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let first = last ?? .passkey
        GlassEffectContainer(spacing: 12) {
            VStack(alignment: .leading, spacing: 12) {
                key(first, main: true)
                if last != nil && !writing { Text("You came in this way last time").font(.subheadline).padding(.leading, 4).padding(.bottom, 4) }
                ForEach(Way.allCases.filter { $0 != first }, id: \.self) { key($0, main: false) }
            }
        }
        .onChange(of: writing) { if writing { typing = true } }.task { if writing { typing = true } }
    }

    @ViewBuilder private func key(_ way: Way, main: Bool) -> some View {
        switch way {
        case .passkey: glassy(main) { Button(action: passkey) { face("Come in with a passkey", "person.badge.key.fill") } }
        case .apple: appleKey
        case .email:
            if writing { mailField.glassEffectID("mail", in: glass) } else { glassy(main) { Button { withAnimation(calm ? nil : .smooth(duration: 0.4)) { writing = true } } label: { face("Send me a link by mail", "envelope.fill") } }.glassEffectID("mail", in: glass) }
        }
    }

    private func face(_ text: String, _ symbol: String) -> some View { Label(text, systemImage: symbol).font(.headline).frame(maxWidth: .infinity, minHeight: 40) }
    @ViewBuilder private func glassy(_ main: Bool, @ViewBuilder _ button: () -> some View) -> some View { if main { button().buttonStyle(.glassProminent) } else { button().buttonStyle(.glass) } }

    private var appleKey: some View {
        SignInWithAppleButton(.continue) { $0.requestedScopes = [.email] } onCompletion: { apple($0) }.signInWithAppleButtonStyle(.white).frame(maxWidth: .infinity, minHeight: 54, maxHeight: 54).clipShape(.capsule)
            .allowsHitTesting(rehearse == nil).accessibilityHidden(rehearse != nil)
            .overlay { if let rehearse { Button(action: rehearse) { Color.clear.contentShape(.capsule) }.buttonStyle(.plain).accessibilityLabel("Continue with Apple") } }
    }

    private var mailField: some View {
        let good = mail.contains("@") && mail.split(separator: "@").last?.contains(".") == true
        return HStack(spacing: 8) {
            TextField("Your mail address", text: $mail, prompt: Text("name@place.example").foregroundStyle(.white.opacity(0.7))).textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never).autocorrectionDisabled().submitLabel(.send).focused($typing).onSubmit { if good { sendMail() } }.font(.title3)
            Button("Send the link", systemImage: "arrow.up") { sendMail() }.labelStyle(.iconOnly).fontWeight(.bold).foregroundStyle(good ? Color.black : Color.white).frame(width: 44, height: 44).background(good ? Color.white : Color.white.opacity(0.18), in: .circle).disabled(!good)
        }
        .padding(.leading, 20).padding(.trailing, 6).frame(minHeight: 56).glassEffect(.regular.interactive(), in: .capsule)
    }
}

// MARK: In use

/// A book of who is in the water, so somebody notices when one is missing.
struct G10Demo: View {
    @State private var mail = Ask.state == "mail" || Ask.state == "sent" ? "mara@shore.example" : ""
    @State private var writing = Ask.state == "mail"
    @State private var end: End? = Ask.state == "sent" ? .sent : Ask.state == "in" ? .inside : nil
    @State private var last: SignInWays.Way? = Ask.state == "new" ? nil : .passkey
    @Environment(\.accessibilityReduceMotion) private var calm
    private nonisolated enum End { case sent, inside }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer(minLength: 0)
            Text(end == .sent ? "Look in your mail" : end == .inside ? "You are in the book" : "Sign the swim book").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
            Text(end == .sent ? "In the real thing a link would now wait at \(mail). This is a sample, so none was sent." : end == .inside ? "Five others are in the water. This is a sample: nobody was asked who you are." : "Everyone who swims after dark is in it, so somebody notices if one is missing.").font(.title3).fixedSize(horizontal: false, vertical: true)
            if end == nil {
                SignInWays(last: last, mail: $mail, writing: $writing, passkey: { finish(.inside) }, sendMail: { finish(.sent) }, rehearse: { finish(.inside) }) { _ in }.padding(.top, 14)
                Text("A sample. No button here sends anything.").font(.footnote.weight(.medium)).padding(.top, 6)
            } else { Button("Back to the start") { withAnimation(calm ? nil : .smooth) { end = nil; writing = false } }.buttonStyle(.glass).controlSize(.large).padding(.top, 14) }
        }
        .foregroundStyle(.white).tint(Color(red: 0.56, green: 0.16, blue: 0.34)).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ZStack { Color.black.overlay { Photo("place-19.webp").scaledToFill() }.clipped(); LinearGradient(colors: [.clear, .black.opacity(0.80)], startPoint: UnitPoint(x: 0.5, y: 0.22), endPoint: UnitPoint(x: 0.5, y: 0.78)) }.ignoresSafeArea() }
        .environment(\.colorScheme, .dark).preferredColorScheme(.dark).sensoryFeedback(.success, trigger: end) { $1 != nil }.toolbar(.hidden, for: .tabBar)
        .toolbar { if end == nil { Menu("Show it as", systemImage: "person.2") { Button("Someone new") { withAnimation { last = nil; writing = false } }; Button("Someone who used a passkey") { withAnimation { last = .passkey; writing = false } }; Button("Someone who used mail") { withAnimation { last = .email; writing = false } } } } }
    }
    private func finish(_ how: End) { withAnimation(calm ? nil : .smooth) { end = how } }
}
