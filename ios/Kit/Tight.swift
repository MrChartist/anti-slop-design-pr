import SwiftUI

/// Draws the lines of a heading closer together. SwiftUI's own `lineHeight` below 1 cuts the last line off; this moves whole lines and cuts nothing.
nonisolated struct TightLines: TextRenderer {
    /// How much of a line's height the next one moves up.
    let by: Double
    func draw(layout: Text.Layout, in space: inout GraphicsContext) {
        for (i, line) in layout.enumerated() { var moved = space; moved.translateBy(x: 0, y: -Double(i) * line.typographicBounds.rect.height * by); moved.draw(line) }
    }
}

extension View {
    /// For large headings on two or more lines. Use it on the text itself.
    func tightLines(_ by: Double = 0.11) -> some View { textRenderer(TightLines(by: by)) }
}
