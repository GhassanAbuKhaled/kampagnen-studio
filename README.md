# Kampagnen-Studio

Aus einem Fragebogen und einem Onboarding-Gespräch werden geprüfte
Kundendaten, daraus eine Landingpage und Anzeigen für eine Stelle in der
Pflege. Die KI liest aus, Code prüft, ein Mensch entscheidet.

**Live:** <https://ghassanabukhaled.github.io/kampagnen-studio/>

Ohne Anmeldung, ohne Server. Die Seite schickt nichts ins Netz und fragt keine
KI: Der Schritt „Auslesen“ spielt einen aufgezeichneten echten Lauf des
n8n-Workflows ab. Der Workflow selbst liegt im Repository und läuft lokal
(siehe [Lokal starten](#lokal-starten)).

| Onboarding: offene Punkte zuerst | Onboarding: von Hand geklärt |
| --- | --- |
| ![Tab Onboarding: zwei offene Punkte, der Widerspruch beim Gehalt mit beiden Werten nebeneinander, rechts die Originaltexte mit markierten Belegstellen](docs/screenshots/onboarding-offen.png) | ![Tab Onboarding: beide Punkte von Hand geklärt, Status „Bereit für Landingpage und Anzeigen“](docs/screenshots/onboarding-bereit.png) |

| Kampagne: Texte wählen | Kampagne: Creatives | Kampagne: Freigabe |
| --- | --- | --- |
| ![Tab Kampagne: links die Textvarianten für die Titelzeile, rechts die echte Landingpage in einem Handy-Rahmen](docs/screenshots/kampagne-landingpage.png) | ![Tab Kampagne, Creatives: Reiter Gehalt, Team und Flexibilität, darunter die drei Formate, rechts die Anzeige im Handy](docs/screenshots/kampagne-creatives.png) | ![Tab Kampagne, Freigabe: Prüfliste und „Das geht raus“, Freigeben ist noch gesperrt](docs/screenshots/kampagne-freigabe.png) |

| Landingpage am Handy | Creative „Gehalt“ 4:5 | Creative „Team“ 4:5 |
| --- | --- | --- |
| ![Landingpage am Handy: Pflegefachkraft (m/w/d) in Bad Oldesloe, ab 3.800 € brutto, Button „In 60 Sekunden bewerben“, darunter eine gezeichnete Wiese mit Kranichen](docs/screenshots/landingpage-handy.png) | ![Anzeige im Format 4:5 mit „ab 3.800 €“ als großer Zahl](docs/creatives/haus-kranichwiese-gehalt-1080x1350.png) | ![Anzeige im Format 4:5 mit „Verstärke unser Team in Bad Oldesloe“ auf dunklem Feld](docs/creatives/haus-kranichwiese-team-1080x1350.png) |

## Inhalt

1. [Was es zeigt](#was-es-zeigt)
2. [Aufbau](#aufbau)
3. [Lokal starten](#lokal-starten)
4. [Grenzen](#grenzen)
5. [Weitere Projekte](#weitere-projekte)
6. [Lizenz](#lizenz)

## Was es zeigt

Bevor eine Recruiting-Kampagne startet, füllt der Kunde einen Fragebogen aus,
und es gibt ein Onboarding-Gespräch. Das Studio hat zwei Tabs: „Onboarding“
macht aus beiden Texten geprüfte Kundendaten, „Kampagne“ macht daraus
Landingpage, Creatives und eine Freigabe.

### Tab „Onboarding“

1. **Auslesen:** Die KI trägt zu jedem Feld Angaben ein, jede mit Wert, Quelle
   und wörtlichem Zitat. Sie entscheidet nichts.
2. **Prüfen:** Code, nicht die KI, sucht jedes Zitat im Originaltext, erkennt
   Widersprüche zwischen Fragebogen und Gespräch und fehlende Pflichtfelder.
3. **Zeigen:** Die Seite beginnt mit den offenen Punkten. Ein Klick auf ein
   Zitat zeigt die Stelle im Originaltext.
4. **Klären:** Ein Mensch wählt bei einem Widerspruch den richtigen Wert oder
   trägt die Antwort des Kunden ein. Die Rückfrage an den Kunden steht als
   fertiger Text bereit.
5. **Weitergeben:** „Daraus entsteht“ zeigt die Überschrift der Landingpage und
   einen Anzeigentext aus einer festen Vorlage. Erst wenn nichts mehr offen
   ist, wird „Landingpage & Creatives erzeugen“ aktiv und öffnet den Tab
   „Kampagne“.

Regeln:

- **Die KI wählt nicht und rät nicht.** Bei einem Widerspruch bleiben beide
  Werte stehen. Zu einer Lücke entsteht eine Frage an den Kunden.
- **Vertrauliches bleibt intern.** Was im Gespräch „unter uns“ gesagt wurde,
  steht in einem eigenen Block und erreicht keinen Text.
- **Kein Wert ohne Beleg.** Ein Zitat, das nicht im Text steht, markiert das
  Feld. Es geht nicht ungeprüft weiter.
- **Wer bestätigt, steht dabei.** Der Name oben rechts („Ihr Name“) landet mit
  Datum im Kampagnen-Datensatz. Leer bleibt er „Demo“.

### Tab „Kampagne“

1. **Landingpage:** eine eigene kleine Seite, `landingpage.html?kampagne=<id>`.
   Jeder Abschnitt erscheint nur, wenn seine Daten bestätigt sind: Titel mit
   Ort und stärkstem Vorteil, Benefits, „Dein Alltag bei uns“, Gehalt und
   Rahmen, ein Zitat, das Kurzformular ohne Lebenslauf, drei Fragen und
   Antworten, Fußzeile mit Platzhaltern für Impressum und Datenschutz.
2. **Creatives:** drei Blickwinkel (Gehalt, Team, Flexibilität) in
   1080 × 1080, 1080 × 1350 und 1080 × 1920, je mit drei Anzeigentexten und
   einer neutralen Vorschau im Feed und als Story.
3. **Freigabe:** Code prüft Pflichtfelder, „(m/w/d)“, eine AGG-Wortliste,
   interne Notizen in Texten, den Link zur Landingpage und ob eine
   Testbewerbung angekommen ist. Ein Mensch bestätigt, dass der Kunde dem
   Zitat zugestimmt hat, und klickt „Freigeben“. Danach steht im Datensatz
   „Kampagne pausiert angelegt (Demo)“, mit wer und wann. Die Seite zeigt das
   JSON, das an die Meta Marketing API ginge. Gesendet wird nichts.

Regeln:

- **Nur bestätigte Daten.** Landingpage und Creatives lesen nur die geklärten
  Fakten, ohne den Block „Intern“. Fehlt ein Feld, fehlt sein Abschnitt.
  Nichts wird ergänzt.
- **Feste Vorlage, die KI schreibt nur Varianten.** Die Layouts sind fest. Die
  Textvarianten sind Satzmuster mit Platzhaltern, einmal mit KI im Ton „du“
  und „Sie“ geschrieben und dann geprüft
  ([`src/lib/campaign/patterns.ts`](src/lib/campaign/patterns.ts)). Tests
  stellen sicher, dass kein Muster eine eigene Zahl oder einen eigenen Fakt
  mitbringt. Ein Mensch wählt die Variante.
- **„Quellen anzeigen“.** Jeder Text aus den Daten ist markiert. Ein Tipp zeigt
  Feld, Wert und das wörtliche Zitat.
- **Meta: Sonderkategorie „Beschäftigung“.** Das JSON setzt
  `special_ad_categories: ["EMPLOYMENT"]` und überall den Status `PAUSED`:
  kein Targeting nach Geschlecht oder Postleitzahl, Alter 18 bis 65, Umkreis
  25 km um den Ort. Die 25 km sind eine Annahme und vor einem Start zu prüfen.
- **Alles erfunden.** „Haus Kranichwiese“ ist ein erfundener Name. Logo und
  Bilder sind eigene SVG-Zeichnungen mit dem Hinweis „Beispielbild“. Keine
  Fotos von Menschen, keine Marken, und die Handy-Vorschau ahmt keine echte
  App nach. Jede Seite trägt „Demo – fiktiver Kunde, fiktive Daten“.

Ohne den Onboarding-Schritt: Der Tab „Kampagne“ bietet „Mit Beispieldaten
öffnen“. Die Landingpage läuft auch allein mit `landingpage.html?beispiel`.

## Aufbau

| Teil | Wo | Was |
| --- | --- | --- |
| Aufgezeichneter Lauf | [`src/lib/replay.ts`](src/lib/replay.ts), [`src/lib/customer-data.fixture.ts`](src/lib/customer-data.fixture.ts) | Die Antwort eines echten Laufs des Workflows. „Kundendaten auslesen“ spielt sie nach etwa 5 Sekunden ab, die Seite zeigt dabei „Aufgezeichneter Lauf“. |
| n8n-Workflow | [`n8n/kundendaten-auslesen.json`](n8n/kundendaten-auslesen.json) | Webhook mit Geheimnis, Claude liest aus, Code-Knoten prüfen die Antwort. Notizen im Workflow erklären jeden Schritt. |
| Prüfungen im Workflow | Code-Knoten in [`n8n/kundendaten-auslesen.json`](n8n/kundendaten-auslesen.json) | Antwort der KI auf ihre Form prüfen, jedes Zitat im Originaltext suchen, Widersprüche und Lücken finden. |
| Prüfungen auf der Seite | [`src/lib/customer-data.ts`](src/lib/customer-data.ts), [`src/lib/campaign/`](src/lib/campaign/) | Was nach den Entscheidungen noch offen ist, Belegstellen markieren, Rückfrage an den Kunden, Texte bauen, Freigabe prüfen. Mit Vitest getestet. |
| Kampagnen-Datensatz | [`src/lib/campaign/store.ts`](src/lib/campaign/store.ts) | Liegt im `localStorage` des Browsers: Daten, Entscheidungen, wer bestätigt hat, Auswahl, Testbewerbungen, Freigabe, Verlauf. So lesen Studio und Landingpage im eigenen Tab denselben Datensatz. |
| Landingpage | [`landingpage.html`](landingpage.html), [`src/landing/`](src/landing/) | Eigenes kleines Bundle ohne Router und ohne zod. |

Die Tests führen auch die Code-Knoten des Workflows aus der JSON-Datei aus
([`tests/n8n/`](tests/n8n/)). Ein Test zeigt, dass der aufgezeichnete Lauf der
Seite genau das ist, was diese Knoten aus derselben KI-Antwort machen.

Technik: Vite, React 19, TypeScript, Tailwind CSS 4, Radix UI, motion, zod,
Vitest, Playwright für Screenshots und den Export der Creatives. Schriften
über fontsource im Bundle, kein Aufruf an Google Fonts.

## Lokal starten

Voraussetzung: Node 24.

```bash
npm ci
npm run dev        # http://localhost:5173/kampagnen-studio/
npm run check      # Lint, Typecheck, Tests
```

### Den n8n-Workflow laufen lassen

Voraussetzung: Docker. Kostenlos mit der Test-KI, die die Claude-API
nachahmt und das Beispiel mit der aufgezeichneten Antwort beantwortet.

```bash
cp n8n/.env.example n8n/.env
# In n8n/.env eintragen:
#   N8N_ENCRYPTION_KEY und N8N_WEBHOOK_SECRET (je: openssl rand -hex 32)
#   ANTHROPIC_BASE_URL=http://host.docker.internal:8787
npm run n8n:mock-ki    # Test-KI, eigenes Terminal
npm run n8n:start
npm run n8n:import
npm run n8n:lauf       # schickt die Beispieltexte und zeigt das Ergebnis
```

`npm run n8n:mock-ki -- ungueltig` (oder `einmal-ungueltig`, `ablehnung`,
`fehler`) spielt die Fehlerfälle durch.

Eigene Texte brauchen die echte KI: Die Test-KI antwortet immer mit der
Antwort zum Beispiel, bei eigenen Texten fände der Workflow deren Zitate nicht.
Dazu `ANTHROPIC_API_KEY` aus der Claude Console eintragen,
`ANTHROPIC_BASE_URL` auf `https://api.anthropic.com` setzen und n8n neu
starten (`npm run n8n:start`). Dann kostet jeder Lauf Geld nach Verbrauch:
`node scripts/lauf.mjs fragebogen.txt transkript.txt`.

Stoppen: `npm run n8n:stop`.

### Creatives und Screenshots exportieren

Bei laufendem `npm run dev`:

```bash
npm run creatives      # 9 PNGs nach docs/creatives/
npm run screenshots    # Screenshots nach docs/screenshots/
```

Beim ersten Mal braucht Playwright seinen Browser: `npx playwright install chromium`.

## Grenzen

- **Kein Live-Aufruf aus der Seite.** Die veröffentlichte Seite spielt nur den
  aufgezeichneten Lauf ab. Eigene Texte gehen über den lokalen Workflow
  (`npm run n8n:lauf`). Im Betrieb stünde zwischen Browser und n8n eine
  Server-Funktion, die das Geheimnis des Webhooks kennt.
- **Daten nur im Browser.** Der Kampagnen-Datensatz liegt im `localStorage`.
  Er ist weg, wenn der Browser ihn löscht, und nur in diesem Browser sichtbar.
  Im Betrieb wird daraus eine Tabelle mit denselben Feldern und
  Zugriffsregeln.
- **Kein Login.** Der Name oben rechts ist eine Angabe, keine Anmeldung.
- **Nichts geht an Meta.** Die Freigabe zeigt nur das JSON.
- **Die AGG-Wortliste ersetzt keine Rechtsprüfung.** Impressum und
  Datenschutz der Landingpage sind Platzhalter.

## Weitere Projekte

- **Bewerber-Cockpit:** Kurzbewerbung am Handy, KI-Bewertung mit n8n und ein
  Cockpit für die Einrichtung. Das Kampagnen-Studio ist dort als Prototyp
  entstanden. [Code](https://github.com/ghassanabukhaled/bewerber-cockpit) ·
  [Live](https://ghassanabukhaled.github.io/bewerber-cockpit/)

## Lizenz

[MIT](LICENSE)
