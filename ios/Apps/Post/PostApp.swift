import SwiftUI

@main struct PostApp: App {
    @State private var desk = Desk()
    var body: some SwiftUI.Scene { WindowGroup { DeskView().environment(desk).tint(Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.96, green: 0.86, blue: 0.72, alpha: 1) : UIColor(red: 0.13, green: 0.22, blue: 0.17, alpha: 1) })) } }
}

/// The desk, with whatever the post has brought lying on it.
struct DeskView: View {
    @Environment(Desk.self) private var desk
    @State private var write: Pal?
    @State private var read: Letter?
    @State private var path: [Goal] = ["drawer": .drawer, "friend": .pal("Grandad"), "way": .way][Launch.screen ?? ""].map { [$0] } ?? []
    @Namespace private var space
    @ScaledMetric(relativeTo: .largeTitle) private var big = 38.0
    enum Goal: Hashable { case drawer, way, pal(String) }

    var body: some View {
        let now = currentTime(), new = desk.letters.filter { $0.to == Letter.me && !$0.opened && $0.arrives <= now }, going = desk.letters.filter { $0.arrives > now }
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    Text(new.isEmpty ? "No post today" : new.count == 1 ? "\(new[0].from) has written" : "\(new.count) letters have come").font(.system(size: big, design: .serif)).tracking(-0.8).fixedSize(horizontal: false, vertical: true)
                    ForEach(Array(new.enumerated()), id: \.element.id) { i, letter in
                        Button { read = letter } label: { Envelope(letter: letter) }.buttonStyle(.plain).rotationEffect(.degrees(i % 2 == 0 ? -1.4 : 1.1)).matchedTransitionSource(id: letter.id, in: space).accessibilityHint("Opens it")
                    }
                    if new.isEmpty, desk.letters.isEmpty { Text("It takes a day for a letter to arrive, so there is no hurry to answer. Write to somebody.").font(.title3).fixedSize(horizontal: false, vertical: true); Button("Put some sample letters on the desk") { withAnimation { desk.sample() } }.frame(minHeight: 44) }
                    if !going.isEmpty { NavigationLink(value: Goal.way) { Journey(letter: going[0], now: now) }.buttonStyle(.plain) }
                    VStack(spacing: 0) {
                        ForEach(Pal.all) { pal in NavigationLink(value: Goal.pal(pal.id)) { HStack { Text(pal.id).font(.system(.title3, design: .serif)); Spacer(); Text(pal.place).foregroundStyle(.secondary) }.frame(minHeight: 54).contentShape(.rect) }.buttonStyle(.plain); if pal != Pal.all.last { Divider() } }
                    }
                }
                .padding(.horizontal, 24).padding(.top, 8).padding(.bottom, 30)
            }
            .background(Color.desk)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) { Button("The drawer", systemImage: "archivebox") { path.append(.drawer) } }
                ToolbarSpacer(.flexible, placement: .bottomBar)
                ToolbarItem(placement: .bottomBar) { Menu { ForEach(Pal.all) { pal in Button("To \(pal.id)") { write = pal } } } label: { Label("Write a letter", systemImage: "square.and.pencil").labelStyle(.titleAndIcon).font(.headline).padding(.horizontal, 6) } }
            }
            .navigationDestination(for: Goal.self) { switch $0 { case .drawer: DrawerView(only: nil); case .pal(let p): DrawerView(only: p); case .way: WayView() } }
            .fullScreenCover(item: $write) { WriteView(to: $0) }
            .fullScreenCover(item: $read) { ReadView(letter: $0).navigationTransition(.zoom(sourceID: $0.id, in: space)) }
        }
        .onAppear { switch Launch.screen { case "write", "paper", "fold", "seal": write = Pal.all[0]; case "read", "envelope": read = desk.letters.first; default: break } }
    }
}

/// How far it has got, as an envelope on a road.
struct Journey: View {
    let letter: Letter
    let now: Date
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Canvas { space, size in
                let y = size.height * 0.62, x = 22 + (size.width - 44) * letter.way(now); var road = Path(); road.move(to: CGPoint(x: 4, y: y)); road.addLine(to: CGPoint(x: size.width - 4, y: y))
                space.stroke(road, with: .color(.primary.opacity(0.35)), style: StrokeStyle(lineWidth: 2, lineCap: .round, dash: [1, 7])); var gone = Path(); gone.move(to: CGPoint(x: 4, y: y)); gone.addLine(to: CGPoint(x: x, y: y)); space.stroke(gone, with: .color(.primary), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))
                let box = CGRect(x: x - 22, y: y - 15, width: 44, height: 29), c = letter.paper.colour; space.fill(Path(roundedRect: box, cornerRadius: 3), with: .color(Color(red: c[0], green: c[1], blue: c[2])))
                var flap = Path(); flap.addLines([CGPoint(x: box.minX, y: box.minY), CGPoint(x: box.midX, y: box.midY + 3), CGPoint(x: box.maxX, y: box.minY)]); space.stroke(flap, with: .color(letter.paper.pen.opacity(0.6)), lineWidth: 1.5); space.stroke(Path(roundedRect: box, cornerRadius: 3), with: .color(letter.paper.pen.opacity(0.6)), lineWidth: 1.5)
            }
            .frame(height: 46)
            Text("\(letter.from == Letter.me ? "Your letter to \(letter.to)" : "A letter from \(letter.from)") arrives \(when)").font(.headline).fixedSize(horizontal: false, vertical: true)
        }
        .contentShape(.rect).accessibilityElement(children: .combine)
    }
    private var when: String { let cal = Calendar.current; return (cal.isDate(letter.arrives, inSameDayAs: now) ? "today" : cal.isDate(letter.arrives, inSameDayAs: now + 86400) ? "tomorrow" : letter.arrives.formatted(.dateTime.weekday(.wide))) + " at \(letter.arrives.formatted(date: .omitted, time: .shortened))" }
}
