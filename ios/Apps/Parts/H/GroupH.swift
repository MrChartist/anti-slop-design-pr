let groupH = PartGroup(id: "H", name: "Controls", parts: [
    Part("H1", "Switch, choice, count", "For on and off, one of a few, and how many") { H1Demo() },
    Part("H2", "Thick slider", "For light and sound, set by feel") { H2Demo() },
    Part("H3", "Window over a day", "For a from and a to that belong together") { H3Demo() },
    Part("H4", "Dial with notches", "For one value a hand should be able to count") { H4Demo() },
    Part("H5", "Wheels that turn each other", "For one amount, or two that hang together") { H5Demo() },
    Part("H6", "Colour from a chart or a picture", "For choosing a colour one can name") { H6Demo() },
    Part("H7", "An empty bowl", "For how good something was, without stars") { H7Demo() },
    Part("H8", "Calendar of nights", "For a stay, or for one day") { H8Demo() },
    Part("H9", "Ring of a day", "For a start and an end that go past midnight") { H9Demo() },
    Part("H10", "Filter that says what is left", "For long lists, so that nobody ends on an empty page") { H10Demo() }
])
