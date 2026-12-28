let groupG = PartGroup(id: "G", name: "Fields and forms", parts: [
    Part("G1", "A field that answers", "For one line of text that can be right or wrong") { G1Demo() },
    Part("G2", "Code cut into a key", "For the figures that come in a message") { G2Demo() },
    Part("G3", "Keys for an amount", "For money, when what is left matters as much as what goes") { G3Demo() },
    Part("G4", "Card one types onto", "For a card number, by hand or read by the camera") { G4Demo() },
    Part("G5", "Address on an envelope", "For where something is sent, found or written by hand") { G5Demo() },
    Part("G6", "Form told as a sentence", "For five or more questions that belong together") { G6Demo() },
    Part("G7", "Picture cropped in its place", "For one photograph that has to fit somewhere") { G7Demo() },
    Part("G8", "Say it", "For words when the hands are busy, with a way to mend one") { G8Demo() },
    Part("G9", "Sign with a finger", "For a name under an agreement") { G9Demo() },
    Part("G10", "Three ways in", "For signing in without a password") { G10Demo() }
])
