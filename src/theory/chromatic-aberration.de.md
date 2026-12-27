## Was es ist

Sieh dir ein Foto an, das mit einem billigen Objektiv gemacht wurde, und zoom in eine Ecke. Ein weißer Fensterrahmen vor einer dunklen Wand hat auf einer Seite einen dünnen roten Rand und auf der anderen einen blauen. Das ist **chromatische Aberration**, auch **Farbsaum** genannt. Für Fotografen ist sie ein Makel, und sie zahlen viel für Objektive, die sie vermeiden.

Spiele machen das Gegenteil: Ein berechnetes Bild hat kein Objektiv, also auch keine Farbsäume, und das Spiel fügt sie absichtlich hinzu. Die Idee dahinter: Wir haben so viele Filme und Fotos gesehen, dass kleine Objektivfehler ein Bild „gefilmt“ statt berechnet wirken lassen. Am häufigsten nutzen das Horrorspiele und Spiele mit rauem oder Science-Fiction-Look.

Im Menü heißt die Einstellung meist **Chromatische Aberration**, mit nur An und Aus. Manche Spiele haben einen Regler für die Stärke, andere verstecken sie in den **Linseneffekten** oder der **Nachbearbeitung**, zusammen mit Effekten wie Vignette und Filmkorn.

## Wie es funktioniert

Glas bricht Licht, und blaues Licht etwas stärker als rotes. So macht auch ein Prisma einen Regenbogen. Eine einfache Linse kann deshalb nicht alle Farben an derselben Stelle scharfstellen: Das rote Bild wird ein winziges bisschen größer oder kleiner als das blaue. In der Mitte liegen sie noch übereinander. Je weiter von der Mitte, desto mehr driften sie auseinander, deshalb wachsen die Farbsäume zu den Ecken hin.

Das Spiel ahmt nur dieses Ergebnis nach. Chromatische Aberration ist ein **Nachbearbeitungseffekt**, ein einziger Shader, der auf dem fertigen Bild läuft:

1. Für jeden Pixel berechnet er Richtung und Abstand zur Bildschirmmitte.
2. Er liest den **roten** Teil der Farbe an einem Punkt etwas weiter außen, den **grünen** am Pixel selbst und den **blauen** an einem Punkt etwas näher zur Mitte.
3. Er setzt die drei Teile zu einer Farbe zusammen. Ist die Umgebung einfarbig, ändert sich nichts. An einer Kante stammen Rot und Blau von verschiedenen Seiten, und ein farbiger Saum entsteht.

In der Demo wächst die Verschiebung mit dem **Quadrat** des Abstands, deshalb bleibt der größte Teil des Bildschirms sauber: Auf halbem Weg zur Ecke ist es nur ein Viertel der vollen Verschiebung. Die Zahlen unter den Optionen zeigen sie für die Ecken, die Mitte und die Stelle unter der Lupe.

### Drei Farben oder ein Regenbogen

Mit einem Zugriff pro Farbe zerfällt ein starker Effekt in drei sichtbare Kopien jeder Kante. Echtes Licht besteht nicht aus drei Farben, sondern aus einem durchgehenden Spektrum, deshalb lesen bessere Versionen öfter entlang derselben Linie (16-mal in der Demo) und geben jedem Zugriff eine Farbe von Rot über Grün bis Blau. Das Ergebnis ist ein weicher Regenbogenverlauf. Bei einem dezenten Effekt kann man beide kaum unterscheiden.

### Der ganze Bildschirm auf einmal

Die Option „Ganzer Bildschirm“ verschiebt die Farben überall gleich stark. Kein normales Objektiv tut das, aber es ist ein verbreiteter Trick für besondere Momente: wenn du getroffen wirst, betrunken oder vergiftet bist oder auf einen kaputten Monitor oder ein Hologramm schaust. Alles wird schwerer lesbar, auch genau in der Bildschirmmitte, deshalb nutzen Spiele das nur für einen Moment und nicht dauerhaft.

## Leistungskosten

Fast keine. Der Effekt ist ein Durchgang über den Bildschirm mit 3 Zugriffen pro Pixel, und selbst 16 sind für jede Grafikkarte der letzten zehn Jahre eine Kleinigkeit. Er braucht keinen nennenswerten zusätzlichen Grafikspeicher, und viele Engines erledigen ihn im selben Durchgang wie Vignette, Filmkorn und Tone Mapping. Ihn auszuschalten bringt keine FPS, die du bemerken würdest.

Der wahre Preis ist die **Schärfe**. Die Farben eines Pixels kommen von verschiedenen Stellen, deshalb verschmieren feine Details nahe am Bildschirmrand, und am meisten leiden Text und dünne Linien. In der Lupe siehst du es: Ohne den Effekt ist die Kante eine saubere Stufe, mit ihm verteilt sie sich auf mehrere Pixel. Das arbeitet auch gegen Einstellungen, für die du mit Leistung bezahlst, etwa eine hohe Auflösung und gute Kantenglättung.

## Wann du es nutzt

- **Schalte sie aus**, wenn du das schärfste Bild willst. Es ist eine der ersten Einstellungen, die viele Spieler ausschalten, und du verlierst nichts außer dem Filmlook.
- **In kompetitiven Spielen** lass sie aus. Gegner tauchen oft zuerst nahe am Bildschirmrand auf, genau dort, wo der Effekt am meisten verschmiert.
- **In langsamen, stimmungsvollen Spielen** gib ihr eine Chance. Dezent eingesetzt trägt sie zur Stimmung bei, und die Künstler haben das Bild mit ihr geplant.
- **Schalte sie aus, wenn das Bild unscharf wirkt** und du nicht weißt, warum, oder wenn du Kopfschmerzen oder müde Augen bekommst. Zusammen mit Bewegungsunschärfe, Filmkorn und Tiefenschärfe gehört sie zu den üblichen Verdächtigen.
- **Gibt es einen Regler**, reicht ein kleiner Wert. Fallen dir die Farbsäume beim Spielen auf, ist es zu stark.
