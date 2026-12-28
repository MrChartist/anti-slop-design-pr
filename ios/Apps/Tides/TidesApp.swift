import SwiftUI

@main struct TidesApp: App {
    var body: some Scene { WindowGroup { NavigationStack { Text("The sea is coming in").font(.largeTitle).navigationTitle("North beach").toolbar { Button("Add", systemImage: "plus") {} } } } }
}
