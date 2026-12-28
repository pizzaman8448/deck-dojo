# Deck-dojo, de offline app (beta)

Oefenapp voor Magic: The Gathering met de Commander-decks van onze groep. Je installeert ze op je gsm of computer, en daarna werkt ze zonder internet.

## Online zetten (één keer, op een computer)

1. Maak op GitHub een nieuwe repository, bijvoorbeeld `deck-dojo`. Kies **Public**, want met een gratis account werkt GitHub Pages enkel zo.
2. Kies **Add file**, dan **Upload files**. Sleep alles uit deze map erin, ook de mappen `css`, `data`, `fonts`, `iconen` en `js`. Kies **Commit changes**.
3. Ga naar **Settings**, dan **Pages**. Kies bij Branch `main` en map `/ (root)`, en bewaar.
4. Na een paar minuten staat de link bovenaan op diezelfde pagina: `https://<jouw naam>.github.io/deck-dojo/`

`index.html` dubbelklikken werkt niet. De app heeft een webadres nodig.

## Op je gsm

**Android:** open de link in Chrome en tik op **Installeer**. Tik daarna op **Alles downloaden**.

**iPhone:** open de link in Safari, tik op Delen en kies **Zet op beginscherm**. Open de app via het icoon en tik daar pas op **Alles downloaden**.

De kaartbeelden komen van Scryfall en nemen ongeveer 85 MB in. Stop je halverwege, dan gaat het later verder. Heb je `.dojo`-beeldpakketten? Die kan je ook inladen: tandwiel, Kaartbeelden, Een beeldpakket inladen.

## Wat werkt zonder internet?

| Zonder internet | Met internet |
|---|---|
| Potjes, levels, check, autotest | Vragen aan Claude |
| Betere kaarten zoeken, goedkoopste eerst | De prijs van vandaag |
| Zoeken in de regels | Kaartbeelden de eerste keer ophalen |
| Decks toevoegen en aanpassen | Nieuwe versie van de app |
| Back-up bewaren en terugzetten | Gedeelde decks bijwerken |

## Claude verbinden

Tandwiel, dan **Claude verbinden**. Je hebt een eigen API-sleutel nodig van [platform.claude.com](https://platform.claude.com/). Je betaalt daar per vraag, los van je gewone abonnement. Stel er een maandlimiet in.

- Iedereen gebruikt zijn eigen sleutel. Zet nooit een sleutel in een bestand op GitHub.
- De sleutel blijft op het toestel, zit niet in de back-up en gaat enkel naar `api.anthropic.com`.
- Alle pagina's onder hetzelfde GitHub-account delen hun opslag. Zet daar dus geen pagina's van onbekenden bij.

Geen sleutel? Tik bij een vraag op **Open in Claude**. Dan gaat de vraag, met de tafel erbij, naar je gewone Claude-app.

## Iets aanpassen

1. Pas de bestanden aan.
2. Verander in `sw.js` de tekst bij `VERSIE`. Doe je dat niet, dan blijven toestellen de oude versie tonen.
3. Maak je een nieuw bestand? Zet het in `sw.js` ook in de lijst `BESTANDEN`.
4. Zet alles op GitHub. Wie de app opent, krijgt de melding dat er een nieuwe versie is.

| Bestand | Wat zit erin? |
|---|---|
| `js/motor.js` | spelregels, kaarteffecten, computerspeler, levelmaker |
| `js/app.js` | schermen, decks, levels, check, instellingen |
| `js/claude.js` | de verbinding met Claude |
| `js/solo.js` | de motor van het Elfenpad |
| `sw.js` | zorgt dat alles zonder internet werkt |
| `data/` | kaarten, combo's, levels en scripts |
| `decks.json` | decks die iedereen krijgt |

**Decks voor iedereen:** open Deck-dojo in Claude, tandwiel, Samen spelen, **Decks voor GitHub**. Kopieer de tekst en vervang daarmee de inhoud van `decks.json`. Daarvoor hoef je `VERSIE` niet te veranderen.

Hobbyproject, niet van Wizards of the Coast. Kaartgegevens en kaartbeelden komen van Scryfall en zijn van Wizards of the Coast en de tekenaars. De lettertypes Grenze en Alegreya Sans hebben een open licentie (SIL OFL).
