import SwiftUI
import CoreImage.CIFilterBuiltins

/// A ticket the driver can read from the seat: it moves, so a picture of it is no use to anybody.
struct TicketView: View {
    @Environment(Night.self) private var night
    @Environment(\.accessibilityReduceMotion) private var calm
    @State private var people = 1
    @State private var asking = false

    var body: some View {
        NavigationStack {
            TimelineView(.periodic(from: .now, by: 1)) { moment in
                let now = Launch.now ?? moment.date
                ScrollView { if let until = night.ticketUntil, until > now { live(until, now) } else { buy } }
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Ticket")
        }
    }

    private func live(_ until: Date, _ now: Date) -> some View {
        VStack(spacing: 0) {
            ZStack(alignment: .bottomLeading) {
                TimelineView(.animation(minimumInterval: 1 / 30, paused: calm)) { moment in Lights(s: calm ? 0 : moment.date.timeIntervalSinceReferenceDate) }
                VStack(alignment: .leading, spacing: 0) {
                    Text(until.timeIntervalSince(now) > 60 ? "Good for \(Int(until.timeIntervalSince(now) / 60)) minutes" : "Good for one more minute").font(.system(.largeTitle).weight(.heavy).width(.condensed)).contentTransition(.numericText(countsDown: true))
                    Text("\(people == 1 ? "One person" : "\(people) people"), any night bus, until \(until.formatted(date: .omitted, time: .shortened))").font(.body.weight(.medium)).monospacedDigit()
                }
                .foregroundStyle(.white).padding(20)
            }
            .frame(minHeight: 230)
            VStack(spacing: 14) {
                if let code = Self.code { Image(uiImage: code).interpolation(.none).resizable().scaledToFit().frame(maxWidth: 210).accessibilityLabel("Ticket code") }
                Text("Hold this to the reader by the driver").font(.subheadline).foregroundStyle(.black.opacity(0.7))
            }
            .padding(28).frame(maxWidth: .infinity).background(.white)
        }
        .clipShape(TicketCut(at: 230, radius: 13)).shadow(color: .black.opacity(0.18), radius: 22, y: 12)
        .padding(.horizontal, 20).padding(.top, 8)
        .accessibilityElement(children: .contain)
    }

    private var buy: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .bottomLeading) {
                Lights(s: 7)
                VStack(alignment: .leading, spacing: 0) {
                    Text("One hour").font(.system(.largeTitle).weight(.heavy).width(.condensed))
                    Text("Any night bus, as many as you like").font(.body.weight(.medium))
                }
                .foregroundStyle(.white).padding(20)
            }
            .frame(minHeight: 230)
            VStack(alignment: .leading, spacing: 18) {
                Stepper(value: $people, in: 1...6) { Text(people == 1 ? "One person" : "\(people) people").font(.title3) }
                Button { asking = true } label: { Text("Buy for \((2.4 * Double(people)).formatted(.currency(code: "EUR")))").monospacedDigit().contentTransition(.numericText()).frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge)
                Text("The hour starts when you buy, so wait until you see the bus.").font(.subheadline).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            }
            .padding(24).frame(maxWidth: .infinity, alignment: .leading).background(Color(.secondarySystemGroupedBackground))
        }
        .clipShape(TicketCut(at: 230, radius: 13)).shadow(color: .black.opacity(0.18), radius: 22, y: 12)
        .padding(.horizontal, 20).padding(.top, 8)
        .confirmationDialog("This is a sample. No money moves.", isPresented: $asking, titleVisibility: .visible) { Button("Make the ticket") { withAnimation(calm ? nil : .smooth) { night.ticketUntil = currentTime() + 3600 } } }
        .sensoryFeedback(.success, trigger: night.ticketUntil)
    }

    private static let code: UIImage? = {
        let make = CIFilter.qrCodeGenerator(); make.message = Data("SAMPLE NIGHT TICKET, NOT VALID".utf8); make.correctionLevel = "M"
        return make.outputImage.flatMap { CIContext().createCGImage($0, from: $0.extent) }.map { UIImage(cgImage: $0) }
    }()
}

/// Lamps passing a wet bus window.
struct Lights: View {
    let s: Double
    var body: some View {
        Canvas { space, size in
            space.fill(Path(CGRect(origin: .zero, size: size)), with: .color(.street))
            space.addFilter(.blur(radius: 9)); space.blendMode = .plusLighter
            let ink = [Color(red: 1, green: 0.78, blue: 0.36), Color(red: 0.95, green: 0.30, blue: 0.20), Color(red: 0.55, green: 0.90, blue: 0.78), Color(red: 1, green: 0.94, blue: 0.82)]
            for i in 0..<16 {
                let n = Double(i), r = 16 + 26 * abs(sin(n * 3.1)), go = (abs(sin(n * 7.7)) - s * (0.03 + 0.05 * abs(cos(n)))).truncatingRemainder(dividingBy: 1), x = (go < 0 ? go + 1 : go) * (size.width + 160) - 80, y = size.height * (0.08 + 0.62 * abs(sin(n * 5.3)))
                space.fill(Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r)), with: .color(ink[i % 4].opacity(0.5)))
            }
        }
        .accessibilityHidden(true)
    }
}

/// Two bites where the ticket would be torn.
nonisolated struct TicketCut: Shape {
    let at: Double, radius: Double
    func path(in box: CGRect) -> Path {
        var bites = Path()
        for x in [box.minX, box.maxX] { bites.addEllipse(in: CGRect(x: x - radius, y: box.minY + at - radius, width: 2 * radius, height: 2 * radius)) }
        return Path(roundedRect: box, cornerRadius: 26, style: .continuous).subtracting(bites)
    }
}
