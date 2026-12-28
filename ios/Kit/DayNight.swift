#if os(iOS)
import SwiftUI

nonisolated extension Color {
    /// One colour by day and another by night, each as red, green, blue from 0 to 1.
    /// It is made outside the main actor on purpose: the phone asks for it from other threads too, and a rule bound to the main one would stop the app there.
    static func dayNight(_ day: (Double, Double, Double), _ night: (Double, Double, Double)) -> Color {
        Color(UIColor { look in let c = look.userInterfaceStyle == .dark ? night : day; return UIColor(red: c.0, green: c.1, blue: c.2, alpha: 1) })
    }
}
#endif
