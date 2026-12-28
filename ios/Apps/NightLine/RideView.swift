import SwiftUI

/// Look up: how many more times will the doors open before yours?
struct RideView: View {
    let ride: Ride
    @Environment(Night.self) private var night
    @Environment(\.accessibilityReduceMotion) private var calm
    @ScaledMetric(relativeTo: .largeTitle) private var big = 64.0

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { moment in
            let now = Launch.now ?? moment.date, left = ride.left(now)
            ZStack { if left == 0 { off } else { onTheWay(now, left) } }
                .animation(calm ? nil : .smooth, value: left)
                .sensoryFeedback(.impact(weight: .heavy), trigger: left)
        }
    }

    private func onTheWay(_ now: Date, _ left: Int) -> some View {
        @Bindable var night = night
        return NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 8) {
                    Text(left == 1 ? "Yours is\nnext" : "\(left) stops\nto go").font(.system(size: big, weight: .heavy).width(.condensed)).tracking(-1).lineHeight(.multiple(factor: 0.9)).contentTransition(.numericText(countsDown: true)).fixedSize(horizontal: false, vertical: true)
                    Text("\(ride.to), about \(ride.arrives.formatted(date: .omitted, time: .shortened))").font(.title3.weight(.medium)).monospacedDigit()
                    Road(ride: ride, at: ride.at(now)).padding(.top, 22)
                }
                .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading)
            }
            .background(Color(.systemBackground))
            .safeAreaBar(edge: .bottom) { Toggle(isOn: $night.wake) { Label("Wake me one stop before", systemImage: "alarm") }.padding(.horizontal, 20).padding(.vertical, 12).glassEffect(.regular, in: .capsule).padding(.horizontal, 20).padding(.bottom, 6) }
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { Button("End the ride", systemImage: "xmark") { night.off() } }
                ToolbarItem(placement: .principal) { Text("\(ride.route.id) to \(ride.route.to)").font(.headline) }
            }
            .toolbarTitleDisplayMode(.inline)
        }
    }

    private var off: some View {
        VStack(alignment: .leading, spacing: 12) {
            Spacer()
            Text("Get off\nhere").font(.system(size: big * 1.6, weight: .black).width(.condensed)).tracking(-2).lineHeight(.multiple(factor: 0.84)).minimumScaleFactor(0.6)
            Text(ride.to).font(.largeTitle.weight(.semibold))
            Spacer()
            Button { night.off() } label: { Text("I am off").font(.title3.weight(.bold)).frame(maxWidth: .infinity, minHeight: 56) }.buttonStyle(.glassProminent).tint(ride.route.ink).foregroundStyle(ride.route.colour)
        }
        .foregroundStyle(ride.route.ink).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { ride.route.colour.ignoresSafeArea() }
        .phaseAnimator([0, 1, 2]) { view, phase in view.sensoryFeedback(.warning, trigger: phase) } animation: { _ in .linear(duration: 0.7) }
    }
}

/// The road with its stops. What is behind you is thin, what is ahead is as wide as a road.
struct Road: View {
    let ride: Ride
    let at: Double
    @ScaledMetric(relativeTo: .title3) private var step = 68.0

    var body: some View {
        let stops = Array(ride.route.stops.prefix(ride.last + 1).enumerated())
        VStack(alignment: .leading, spacing: 0) {
            ForEach(stops, id: \.offset) { i, name in
                HStack(spacing: 18) {
                    Circle().fill(Double(i) <= at ? Color(.tertiaryLabel) : i == ride.last ? ride.route.ink : .white).frame(width: i == ride.last ? 16 : 10).frame(width: 30)
                    Text(name).font(i == ride.last ? .title2.weight(.bold) : .title3).foregroundStyle(Double(i) <= at ? .tertiary : .primary)
                }
                .frame(height: step).accessibilityElement(children: .combine).accessibilityValue(Double(i) <= at ? "passed" : i == ride.last ? "your stop" : "")
            }
        }
        .background(alignment: .topLeading) {
            ZStack(alignment: .top) {
                Capsule().fill(Color(.quaternaryLabel)).frame(width: 4, height: step * Double(ride.last))
                Capsule().fill(ride.route.colour).frame(width: 30, height: step * (Double(ride.last) - at) + 30).offset(y: step * at - 15)
                Image(systemName: "bus.fill").font(.system(size: 17, weight: .bold)).foregroundStyle(ride.route.ink).frame(width: 46, height: 46).background(ride.route.colour, in: .circle).overlay { Circle().stroke(Color(.systemBackground), lineWidth: 4) }.offset(y: step * at - 23)
            }
            .frame(width: 30).offset(y: step / 2)
            .animation(.linear(duration: 1), value: at)
        }
    }
}
