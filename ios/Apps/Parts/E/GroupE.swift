let groupE = PartGroup(id: "E", name: "Lists and rows", parts: [
    Part("E1", "Plain list", "For things people look up: picture, name, second line, value, status") { E1Demo() },
    Part("E2", "Row that opens in place", "For answers people need one at a time") { E2Demo() },
    Part("E3", "Swipe actions", "For the two or three things done with every row") { E3Demo() },
    Part("E4", "Reorder", "For an order that somebody decides by hand") { E4Demo() },
    Part("E5", "Select many", "For doing one thing to several rows") { E5Demo() },
    Part("E6", "Sections by day", "For anything written down day after day") { E6Demo() },
    Part("E7", "Pull to refresh", "For a list that changes because of other people") { E7Demo() },
    Part("E8", "Loading list", "For lists that take longer than a moment to arrive") { E8Demo() },
    Part("E9", "Empty", "For a list with nothing in it: new, cleared, or not found") { E9Demo() },
    Part("E10", "Failed", "For a list that broke off half way") { E10Demo() },
])
