import SwiftUI

/// A picture that lies in the app as a file. Read once, then kept while there is memory for it.
struct Photo: View {
    let file: String
    private static let kept = NSCache<NSString, UIImage>()

    init(_ file: String) { self.file = file }

    var body: some View {
        if let image = Photo.read(file) { Image(uiImage: image).resizable() } else { Color.secondary.opacity(0.2) }
    }

    static func read(_ file: String) -> UIImage? {
        if let image = kept.object(forKey: file as NSString) { return image }
        guard let path = Bundle.main.path(forResource: file, ofType: nil), let image = UIImage(contentsOfFile: path) else { return nil }
        kept.setObject(image, forKey: file as NSString)
        return image
    }
}

extension View {
    /// Fills the space it is given with a picture and cuts what stands over, without growing the space.
    func pictureGround(_ file: String, alignment: Alignment = .center) -> some View {
        background { Photo(file).scaledToFill().frame(minWidth: 0, maxWidth: .infinity, minHeight: 0, maxHeight: .infinity, alignment: alignment).clipped().accessibilityHidden(true) }
    }
}
