import SwiftUI

let groupD = PartGroup(id: "D", name: "Sheets and what appears on top", parts: [
    Part("D1", "Sheet with stops", "For details that share the screen with a map or a picture") { D1Demo() },
    Part("D2", "Sheet from its button", "For a short question that belongs to one button") { D2Demo() },
    Part("D3", "Ask before harm", "For deleting something that nobody can bring back") { D3Demo() },
    Part("D4", "Popover on iPad, sheet on iPhone", "For explaining one small spot without leaving the page") { D4Demo() },
    Part("D5", "Message that passes", "For saying what just happened, and for what stays true") { D5Demo() },
    Part("D6", "Long press preview", "For a look at the other side before opening anything") { D6Demo() },
    Part("D7", "Coach mark", "For the one gesture nobody would find by themselves") { D7Demo() },
    Part("D8", "Permission, asked first", "For saying why, before the system asks") { D8Demo() },
])
