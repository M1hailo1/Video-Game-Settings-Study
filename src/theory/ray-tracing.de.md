## Was es ist

In der echten Welt verlässt Licht eine Lampe, springt durch das Zimmer und erreicht schließlich dein Auge. **Raytracing** macht dasselbe in einem Spiel, nur rückwärts: Es verfolgt Strahlen von der Kamera in die Szene, prüft, was sie treffen, und berechnet, wie viel Licht dort ankommt.

Nur die Strahlen zu verfolgen, die in deinem Auge landen, spart enorm viel Arbeit, denn das meiste Licht in einem Zimmer erreicht dich nie.

Spiele verfolgen meist nicht alles. Sie zeichnen das Bild auf klassische Art und nutzen Strahlen nur dort, wo diese sich schwertut:

- **Schatten**, die nahe am Objekt scharf und weiter weg weicher sind.
- **Spiegelungen**, die die echte Umgebung zeigen, auch Dinge außerhalb des Bildes.
- **Zurückgeworfenes Licht** (globale Beleuchtung), bei dem eine rote Wand den Boden daneben färbt.

Übernehmen Strahlen die gesamte Beleuchtung, heißt das **Path Tracing**.

## Wie es funktioniert

Ohne Raytracing nutzen Spiele die **Rasterisierung**: Jedes Objekt besteht aus Dreiecken, und die Grafikkarte findet schnell heraus, welche Pixel jedes Dreieck bedeckt. Das ist extrem schnell, aber während ein Dreieck gezeichnet wird, weiß es nichts vom Rest der Szene. Schatten, Spiegelungen und zurückgeworfenes Licht hängen alle vom Rest der Szene ab, also müssen sie vorgetäuscht werden:

| Effekt                 | Klassischer Trick                               | Was ihn verrät                                  |
| ---------------------- | ----------------------------------------------- | ----------------------------------------------- |
| Schatten               | Eine Schattenkarte: die Szene von der Lampe aus | Kanten sind überall gleich scharf               |
| Spiegelungen           | Ein vorher aufgenommenes Bild des Raums         | Bewegtes fehlt, und alles sitzt etwas daneben   |
| Zurückgeworfenes Licht | Überall dasselbe schwache Licht                 | Ecken und Unterseiten von Objekten wirken flach |

Schalte in der Demo Raytracing aus und sieh dir den Spiegel an der Wand an. Er zeigt ein Stück des vorher aufgenommenen Bildes, nicht das, was wirklich vor ihm ist. Die gelbe Kugel erscheint nie darin.

Mit Raytracing bekommt jeder dieser Effekte eigene Strahlen:

- **Schattenstrahl:** von der Oberfläche zu einem zufälligen Punkt auf der Lampe. Ist etwas im Weg, gibt dieser Punkt kein Licht. Eine große Lampe kann teilweise verdeckt sein, daher kommen weiche Kanten. Ändere in der Demo die Größe der Lampe, um es zu sehen.
- **Spiegelungsstrahl:** prallt von einer glänzenden Fläche ab und zeigt, was er trifft. Auf einer rauen Fläche streuen die Strahlen etwas, also ist die Spiegelung unscharf. Vergleiche die silberne und die goldene Kugel.
- **Prallstrahl:** verlässt eine matte Fläche in zufälliger Richtung und sammelt Licht von dort, wo er landet. In der Demo prallt er bis zu dreimal ab.

**Rauschen.** Eine echte Fläche bekommt Licht aus unzähligen Richtungen, ein Spiel kann sich aber nur ein paar Strahlen pro Pixel leisten. Jeder Pixel bekommt eine etwas andere zufällige Antwort, deshalb ist das Bild körnig. Doppelt so viele Strahlen halbieren die Körnung nicht: Für halb so viel Rauschen brauchst du **viermal** so viele.

**Der Entrauscher** (Denoiser) löst das viel billiger. Er mischt jedes Bild mit den vorigen und mittelt dann benachbarte Pixel, die zur selben Fläche gehören. Schalte ihn in der Demo aus, um zu sehen, was die Strahlen wirklich liefern. Er hat aber seinen Preis: Er braucht einen Moment, um nachzukommen. Schatten bewegter Dinge können hinterherhinken, und feine Details in Spiegelungen werden weicher. DLSS Ray Reconstruction ist ein solcher Entrauscher mit neuronalem Netz.

**Eigene Hardware.** Eine Spielszene hat Millionen Dreiecke, und einen Strahl gegen jedes zu prüfen, würde ewig dauern. Dreiecke werden deshalb in Kästen in größeren Kästen verpackt (eine **BVH**). Verfehlt ein Strahl den großen Kasten, kann alles darin übersprungen werden. Grafikkarten mit Raytracing haben genau dafür eigene Einheiten. Die Demo nutzt sie nicht, weil Browser keinen Zugriff darauf bieten. Sie kommt ohne aus, weil der Raum nur aus 14 einfachen Formen besteht.

**Die Demo** hat drei Stufen, und jede baut auf der vorigen auf:

| Stufe        | Nutzt Strahlen für                   | Strahlen pro Pixel (Durchschnitt) |
| ------------ | ------------------------------------ | --------------------------------- |
| Niedrig      | Schatten                             | etwa 1,4                          |
| Hoch         | Schatten und Spiegelungen            | etwa 1,7                          |
| Path Tracing | Schatten, Spiegelungen und Abpraller | etwa 5                            |

Mit 8 Samples pro Pixel braucht Path Tracing über 30. In Spielen bedeuten die Namen der Stufen Unterschiedliches, „Hoch“ in dem einen kann also etwas enthalten, das ein anderes für „Ultra“ aufhebt.

## Leistungskosten

Sehr hoch. Das ist meist die teuerste Option im Menü.

- **Nur Spiegelungen oder Schatten:** oft 20 bis 40 % weniger FPS.
- **Mehrere Effekte zusammen:** Die FPS können auf die Hälfte fallen.
- **Path Tracing:** oft nur ein Viertel der ursprünglichen FPS oder weniger, deshalb läuft es praktisch immer mit Upscaling und Frame-Generierung.

Das sind grobe Werte, denn zwischen Spielen und Karten liegen Welten. Die Kosten wachsen mit der Zahl der Pixel, Raytracing ist in 1080p also viel leichter als in 4K. Für die Kästen um die Dreiecke braucht es außerdem zusätzlichen Grafikspeicher, oft um 1 GB oder mehr, und auch der Prozessor bekommt mehr zu tun.

Die Demo ist ein kleiner Raum, eine starke Grafikkarte merkt den Unterschied zwischen den Stufen gar nicht. Der Strahlenzähler in den Optionen ist dort ein besseres Maß als die FPS.

## Wann du es nutzt

- **Langsame, schöne Einzelspielerspiele** gewinnen am meisten: Du hast Zeit, dich umzusehen, und die FPS sind nicht entscheidend.
- **Kompetitive Spiele:** Lass es aus. Mehr FPS und weniger Eingabeverzögerung helfen mehr als schönere Spiegelungen.
- **Schalte zuerst Upscaling ein** (DLSS, FSR oder XeSS). Mit weniger Pixeln wird Raytracing viel erschwinglicher.
- **Kannst du dir nicht alles leisten**, wähle nach der Szene. Spiegelungen fallen in nassen Städten und Räumen voller Glas auf, zurückgeworfenes Licht in Zimmern und Wäldern. Schatten mit Raytracing bemerkt man meist am wenigsten.
- **Ohne passende Karte** erzwinge es nicht. Manche Spiele erledigen dieselbe Arbeit dann in gewöhnlichen Shadern, und das ist sehr langsam.
- **Vergleiche, bevor du dich entscheidest.** In manchen Spielen ist der Unterschied offensichtlich, in anderen sind die klassischen Tricks so gut, dass du die halben FPS für etwas verlierst, das dir beim Spielen nie auffällt.
