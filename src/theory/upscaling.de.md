## Was es ist

**Upscaling** heißt, dass das Spiel ein kleineres Bild zeichnet, als dein Bildschirm zeigt, und es dann vergrößert. Weniger Pixel bedeuten weniger Arbeit für die Grafikkarte und mehr FPS. Der Trick steckt im Vergrößern: Statt das Bild einfach zu strecken, **rekonstruieren** moderne Upscaler die fehlenden Details.

Im Menü findest du es meist unter dem Namen der Technik: **DLSS** (NVIDIA), **FSR** (AMD) oder **XeSS** (Intel). Statt einer Auflösung wählst du eine Qualitätsstufe:

| Stufe          | Anteil an Breite und Höhe | Anteil der Pixel | Gezeichnet für 1440p | Gezeichnet für 4K |
| -------------- | ------------------------- | ---------------- | -------------------- | ----------------- |
| Qualität       | 67 %                      | 44 %             | 1707 × 960           | 2560 × 1440       |
| Ausgewogen     | 59 %                      | 35 %             | 1506 × 847           | 2259 × 1271       |
| Leistung       | 50 %                      | 25 %             | 1280 × 720           | 1920 × 1080       |
| Ultra-Leistung | 33 %                      | 11 %             | 853 × 480            | 1280 × 720        |

Die Zahlen unterscheiden sich je nach Technik ein wenig. Text und Oberfläche werden meist in voller Auflösung über das fertige Bild gezeichnet und bleiben deshalb scharf.

## Wie es funktioniert

### Ein Bild: FSR 1

Das einfachste kluge Verfahren schaut nur auf das aktuelle Bild. Für jeden neuen Pixel sucht es die Richtung der Kante, die dort verläuft, und mittelt dann benachbarte Pixel **entlang** dieser Kante, nicht quer dazu. Deshalb sind schräge Linien glatter als in einem gestreckten Bild. Am Ende schärft es alles nach.

Es ist schnell und läuft auf jeder Karte, hat aber eine Grenze: Ist ein dünner Draht zwischen die Pixel gefallen und wurde nicht gezeichnet, kann das Verfahren nicht wissen, dass es ihn gibt. Sieh dir in der Demo die Speichen des Riesenrads an.

### Viele Bilder: FSR 2, DLSS und XeSS

Hier kommt der große Qualitätssprung her. Die fehlenden Details stecken in **früheren Bildern**:

1. **Verschobene Kamera.** In jedem Bild wird die Kamera um einen Teil eines Pixels verschoben. Du merkst es nicht, aber jedes Bild erwischt etwas andere Stellen. Ein Draht, der in diesem Bild fehlt, ist in einem der nächsten da.
2. **Bewegungsvektoren.** Für jeden Pixel sagt das Spiel, wie weit er sich seit dem letzten Bild bewegt hat. So weiß der Upscaler, wo er im alten Bild dieselbe Stelle des Riesenrads findet. In der Demo siehst du sie als Farben.
3. **Alte Pixel verwerfen.** Manchmal stimmt die alte Farbe nicht mehr: Etwas ist zur Seite gegangen und hat freigegeben, was dahinter war, oder das Licht hat sich geändert. Solche Pixel müssen weg, sonst ziehen sie ein **Geisterbild** hinter sich her.
4. **Ansammeln.** Was übrig bleibt, wird mit dem neuen Bild gemischt. Nach etwa zehn Bildern hat das Ergebnis mehr Details als jedes einzelne davon.

Der dritte Schritt ist der schwerste. Verwirft der Upscaler zu wenig, entstehen Schlieren. Verwirft er zu viel, flimmern dünne Linien, und das Bild fällt auf das zurück, was wirklich gezeichnet wurde. Dreh in der Demo schnell die Kamera, und du siehst, wie das Bild für einen Moment zerfällt.

### Wo die KI ins Spiel kommt

FSR 2 und FSR 3 entscheiden nach von Hand geschriebenen Regeln, was bleibt. DLSS, XeSS und FSR 4 überlassen das einem **neuronalen Netz**, das mit riesigen Mengen von Bildern trainiert wurde. Es errät besser, was wegmuss, deshalb gibt es weniger Schlieren, und dünne Linien sind ruhiger. Das Netz denkt sich das Spiel nicht aus. Es arbeitet mit denselben Pixeln, Bewegungsvektoren und alten Bildern.

Deshalb hängen sie von der Karte ab:

- **DLSS** läuft nur auf NVIDIA-RTX-Karten.
- **FSR 1, 2 und 3** laufen auf fast jeder Karte. **FSR 4** braucht offiziell neuere Radeon-Karten.
- **XeSS** läuft auf Karten aller Hersteller, nutzt aber auf Intel Arc eine bessere Version.

### DLAA und Native AA

Dieselbe Technik kann auch arbeiten, ohne die Auflösung zu senken. Dann bringt sie keine FPS, dient aber als sehr gute Kantenglättung. Bei NVIDIA heißt das **DLAA**, bei FSR **Native AA**.

### Nicht dasselbe wie Frame-Generierung

Upscaling ergänzt **Pixel** innerhalb eines Bildes, **Frame-Generierung** schiebt ganze neue Bilder zwischen die echten. Im Menü stehen sie oft nebeneinander und teilen sich den Namen (DLSS, FSR), sind aber zwei getrennte Einstellungen. Upscaling verringert auch die Eingabeverzögerung, weil echte Bilder schneller kommen. Frame-Generierung tut das nicht.

### Über diese Demo

Die Option FSR 1 folgt dem von AMD veröffentlichten Algorithmus. Die temporale Option ist **unsere vereinfachte Version** mit handgeschriebenen Regeln, also weder DLSS noch FSR 2, und die sehen besser aus, besonders in Bewegung. Das Prinzip ist dasselbe.

Die Szene ist klein, und schnelle Karten spüren sie kaum. Deshalb gibt es die Option **Anspruchsvolles Spiel**, die jedem gezeichneten Pixel zusätzliche Arbeit gibt. Die Arbeit wird so an deine Karte angepasst, dass das volle Bild etwa 25 ms braucht. Die Unterschiede zwischen den Stufen sind danach wirklich gemessen.

## Leistungskosten

Auch das Upscaling selbst kostet etwas: auf einer neueren Karte meist rund eine Millisekunde oder weniger, auf einer älteren oder in 4K mehr. Was es einspart, ist in der Regel viel größer.

- **Ist die Grafikkarte der Engpass**, bringt die Stufe Qualität oft 30 bis 50 % mehr FPS, Leistung noch mehr. Am größten ist der Gewinn mit Raytracing, wo jeder Pixel sehr teuer ist.
- **Ist der Prozessor der Engpass**, gewinnst du fast nichts. Der Prozessor hat bei jeder Auflösung gleich viel zu tun.
- Du bekommst nie so viel, wie der Anteil der Pixel vermuten lässt, weil ein Teil der Arbeit (Schatten, Geometrie, der Upscaler selbst) nicht von der Auflösung abhängt.

Für den Verlauf und das Netz braucht es meist ein paar hundert Megabyte Speicher oder weniger. Dafür spart das kleinere Bild wieder etwas ein.

## Wann du es nutzt

- **Erste Wahl:** DLSS, wenn du eine RTX-Karte hast, FSR 4, wenn deine Radeon es unterstützt, sonst die neueste Version von XeSS oder FSR, die das Spiel bietet. FSR 1 nimm zuletzt.
- **Auf einem 1080p-Bildschirm** bleib bei Qualität. Leistung zeichnet dort nur 960 × 540, und daraus lässt sich zu wenig rekonstruieren.
- **Auf einem 1440p-Bildschirm** ist Qualität die sichere Wahl, Ausgewogen, wenn du mehr brauchst.
- **Auf einem 4K-Bildschirm** sieht sogar Leistung gut aus, weil sie von 1080p ausgeht.
- **Hast du schon genug FPS**, probier DLAA oder Native AA statt gewöhnlichem TAA.
- **Ist das Bild weich**, gib etwas Schärfe dazu. Siehst du helle Umrisse um Objekte, ist es zu viel.
- **Siehst du Schlieren** hinter bewegten Dingen, geh eine Stufe höher oder versuch einen anderen Upscaler.
- **In kompetitiven Spielen** sind mehr FPS und weniger Eingabeverzögerung nützlich, aber prüfe, ob ferne Gegner noch deutlich zu sehen sind.
