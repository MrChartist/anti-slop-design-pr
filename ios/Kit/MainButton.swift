import SwiftUI

extension View {
    /// The one button that matters on a screen: Apple's prominent glass, with writing that can be read on it.
    /// The accent colours here are dark by day and light by night, and Apple's button writes in white on both. In a list it would also paint the icon in the button's own colour.
    func mainButton() -> some View { modifier(MainButton()) }
}

private struct MainButton: ViewModifier {
    @Environment(\.colorScheme) private var scheme
    func body(content: Content) -> some View { content.buttonStyle(.glassProminent).labelStyle(.titleAndIcon).foregroundStyle(scheme == .dark ? Color.black : .white) }
}
