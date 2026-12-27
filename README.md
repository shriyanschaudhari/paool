# पाऊल · Paool

**काळाच्या पाऊलखुणा. Footprints of time.**

**[Open Paool](https://shriyanschaudhari.github.io/paool/)** in a browser. On a phone, turn it sideways.

![Shaniwar Wada in 1770, as shown in Paool](assets/brand/share.jpg)

Walk through Pune from the Old Stone Age to 2026, in a browser. Zoom from a street in Kasba out to the whole subcontinent without a break. Change the age and time runs forward or back around you.

- **Ten ages of Pune**, from stone tools by the Mutha to the metro, with the dress, traffic, speech and buildings of each
- **46 events** in and around Pune that you can stand inside, from a Copper Age hut to the metro at Swargate
- **Conversations**: stop someone in any age, pick what to say, and they answer in the speech of their time. British characters speak English
- **60 lives** of Maharashtra told as short films made in the page
- **Landmarks** rebuilt from photographs, plans and gazetteers for each age they stood in
- **आपण कोण? Who are we?**, a walk through the idea of Maharashtra, with more than one answer
- **A time lens**, one doorstep through every age, and a page showing how each thing is known

The rest of Maharashtra is in the code but switched off for now: this version is about Pune only.

Marathi and English throughout. People who lived before about 1000 CE speak Maharashtri Prakrit, with captions.

## Run it

It is plain files. There is nothing to build.

```bash
python3 tools/serve.py
```

Then open http://localhost:8741. Any static host works too, such as GitHub Pages.

## Controls

| | |
|---|---|
| Start | On foot, from above, or on the map |
| Walk | Click where you want to go, or use W A S D, the up and down arrows, or the stick on a phone |
| Look | Drag, or Q and E, or the left and right arrows |
| Talk | Click a person, or press E when “बोला / Talk” shows. Choose a reply with 1 to 4, or click it |
| Closer, further | Wheel, pinch, the ladder on the right, or double-click a spot |
| Leave an event or film | Escape, or "Leave" |

Detail has four levels under More. The first is picked for your machine. Sound is spatial: use headphones.

## How true is it?

Three kinds of thing are here, and the page says which is which.

- **Measured:** land heights, rivers, today's roads, and the built-up area from 1985 to 2015.
- **Documented:** dates, places and events, each with sources. Many rest on Wikipedia, newspapers and scanned gazetteers, not on original records.
- **Reconstructed:** house plots, street people, all conversations and the prices and wages in them, old borders, animals, and the spread of the city before 1985.

The voices are made by a computer, and none copies a real person. Faces are built from open photographs of people of many origins, tinted to local complexions. They are nobody's likeness.

The Prakrit was built from grammar and has not been checked by a scholar. The Marathi has not been checked by an editor. Corrections are very welcome.

## Add your own town

See [packs/README.md](packs/README.md).

## Licence

Code: [MIT](LICENSE). Data and pictures: [DATA-LICENSES.md](DATA-LICENSES.md).
