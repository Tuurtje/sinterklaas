# Sinterklaasavond — persoonlijke pagina's

Een statische website met een persoonlijke boodschap en optionele Spotify-embed per gast. De site gebruikt gewone HTML, CSS en JavaScript; Python is nodig voor de lokale preview en het voorbereiden van portretvideo's.

## Gastgegevens aanpassen

Open `data/gasten.json`. Elk gastrecord heeft de velden `id`, `name`, `spotifyUrl` en `theme`. De portretfoto's en de volgorde op de hoofdpagina staan in `js/app.js`. Het gedeelde rijm staat apart in `data/rijmtekst.txt`:

```json
{
	"id": "tim",
	"name": "Tim",
	"spotifyUrl": "https://open.spotify.com/track/...",
	"theme": {
		"backgroundImage": "images/tim.jpg",
		"backgroundColor": "#49372c",
		"backgroundDeep": "#201a20",
		"glow": "rgb(237 185 116 / 35%)",
		"card": "rgb(255 246 229 / 86%)",
		"heading": "#633f2b",
		"text": "#35271f",
		"accent": "#a34a34",
		"border": "rgb(231 187 126 / 72%)"
	}
}
```

Pas `data/rijmtekst.txt` aan om het rijm voor iedereen tegelijk te wijzigen. Regelafbrekingen worden op de pagina behouden. Iedere gast heeft een eigen kleurpalet in `theme`; vul het pad naar een afbeelding in `images/` in bij `backgroundImage` (gebruik `null` zolang er geen achtergrondafbeelding is). Alle Spotify-spelers gebruiken de donkere weergave; deel-links worden automatisch omgezet in een embed. Playlist-links zijn ook geschikt.

QR-links zien er zo uit:

- `https://jouw-site.example/?voor=tim`
- `https://jouw-site.example/?voor=jose`

De links werken pas publiek nadat de website is gehost. Maak voor elke gast een QR-code met de bijbehorende URL.
De hoofdpagina zonder `voor` toont automatisch een aanklikbaar overzicht van de gasten uit `data/gasten.json`. Zet `"showOnHome": false` bij een gast om deze uit het overzicht te houden; de pagina blijft bereikbaar via de rechtstreekse link en is niet privé.
Het aparte overzicht `samen.html` toont alleen Ton en José en linkt naar hun gezamenlijke pagina.
Het gezamenlijke portret gebruikt `images/samen.optimized.mp4` en het eerste videoframe `images/samen.webp` als startbeeld.
De portretkaders hebben een staande verhouding van 9:16, passend bij toekomstige
portretvideo's (bijvoorbeeld 720x1280). De huidige foto's vullen het kader met
een gecentreerde uitsnede; de originele bestanden blijven ongewijzigd.
Op kleine schermen staan twee portretten naast elkaar. Op tablets toont het
gastenoverzicht in portretstand vier portretten per rij en in landscape zes.
Met twaalf gasten zijn dat respectievelijk drie of twee rijen.

## Bewegende portretten

Plaats 9:16-video's in `images/`, met dezelfde bestandsnaam als de portretfoto
maar met `.mp4` als extensie (bijvoorbeeld `piet-sophie.mp4`).
Installeer FFmpeg en voeg het toe aan PATH. Voer vervolgens uit:

```bash
python3 scripts/prepare_portraits.py
```

Het script bewaart de bronvideo's en maakt per video een stille H.264-versie
van 576x1024 met faststart (`.optimized.mp4`) en een lossless WebP van exact
het eerste gedecodeerde videoframe (`.webp`). Een 9:16-bron past zonder
bijsnijden of extra witte opvulling; andere verhoudingen worden gecentreerd
bijgesneden. Gegenereerde video's worden niet opnieuw als bron verwerkt.
Het script vervangt bestaande uitvoer en werkt `images/animations.json` bij.
Publiceer de geoptimaliseerde video's, WebP's en dit JSON-bestand samen.

De hoofdpagina speelt doorlopend een portretvideo af, zonder ingestelde pauzes.
Iedere afspeelbare video komt eenmaal aan bod in een geschudde ronde voordat
een nieuwe ronde begint. Ook op de rondegrens komt niet hetzelfde portret
twee keer achter elkaar (zolang er meerdere afspeelbare video's zijn).
Er speelt maximaal een video tegelijk; de andere portretten tonen hun startbeeld.
Hoveren met een muis op een portret geeft dat portret direct voorrang; een
onderbroken video blijft in dezelfde ronde nog aan de beurt. Een portret dat
al geweest is, speelt niet opnieuw voordat de ronde compleet is. Hover start
geen video's op aanraakschermen. Video's worden vooraf geladen voor snelle
overgangen. Portretten zonder video
behouden hun foto. Bij een verborgen tabblad of een voorkeur voor minder
beweging pauzeert de huidige video; daarna gaat die verder zonder een beurt
over te slaan.

## Lokaal bekijken

Voer in deze projectmap uit:

```bash
python3 scripts/preview.py
```

Open daarna `http://localhost:8000/` voor het gastenoverzicht, of `http://localhost:8000/?voor=tim` voor een persoonlijke pagina. Stop de preview met `Ctrl+C`. Alleen `index.html` rechtstreeks openen werkt niet goed, omdat de browser het JSON-bestand dan kan blokkeren.

## Responsive ontwerp

De pagina past zich aan mobiel, laptop, portrait en landscape aan. De inhoud mag scrollen; de layout forceert geen vaste schermhoogte.

## Hosting en privacy

Voor GitHub Pages kies je bij **Settings → Pages → Build and deployment** de bron **Deploy from a branch**, met branch `main` en map `/(root)`. GitHub publiceert dan de bestanden automatisch na iedere push. Ook andere statische hosts kunnen de bestanden `index.html`, `css/`, `js/` en `data/` serveren. `scripts/` is alleen voor lokaal gebruik.

`data/gasten.json` wordt publiek meegestuurd met de website. Zet er geen wachtwoorden, geheime informatie of gegevens in die niet openbaar mogen zijn. Een QR-code is een link, geen toegangsbeveiliging.