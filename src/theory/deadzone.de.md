## Was es ist

Ein Analogstick sollte genau in der Mitte stehen, wenn du ihn loslässt. In der Praxis tut er das nie. Federn sind nicht perfekt, und nach Monaten des Spielens bleibt der Stick etwas seitlich stehen. Das Spiel kann das nicht von einem leichten Druck deines Daumens unterscheiden, also dreht sich die Kamera von selbst, oder die Figur läuft ohne dich los. Das heißt **Stick-Drift**.

Die **Totzone** (Deadzone) ist ein kleiner Bereich um die Mitte des Sticks, in dem das Spiel jede Bewegung ignoriert. Ruht der Stick darin, passiert nichts. Erst wenn du ihn über den Rand schiebst, beginnt das Spiel zu reagieren.

Die Einstellung ist meist ein Regler, oft getrennt für den linken Stick (Bewegung) und den rechten (Kamera). Eine kleine Zone gibt dir mehr Präzision, aber der Drift kann sich zeigen. Eine große verbirgt selbst einen stark abgenutzten Stick, aber du musst weiter drücken, bevor etwas passiert.

## Wie es funktioniert

Der Controller meldet die Position jedes Sticks als zwei Zahlen, links–rechts und oben–unten, von -100 % bis 100 %. Das Spiel schickt sie durch die Totzone, bevor es sie benutzt.

**Form.** Es gibt zwei verbreitete Wege zu entscheiden, was als „nahe der Mitte“ zählt:

- **Rund (radial).** Das Spiel misst, wie weit der Stick von der Mitte entfernt ist, egal in welche Richtung. Alle Richtungen verhalten sich gleich. Zum Zielen ist das die bessere Wahl.
- **Pro Achse (axial).** Jede Richtung wird für sich geprüft: Ist der Stick nur leicht oben oder unten, fällt dieser Teil weg. Die Zone sieht aus wie ein Kreuz. Ein fast waagerechter Druck wird genau waagerecht, leicht schräge Bewegungen **kleben also an den Achsen**. Das ist nützlich, wenn du geradeaus gehen willst, stört aber, wenn du einem Ziel schräg folgst. Achte in der Demo auf die türkise Spur, während der Stick im Kreis läuft.

**Was am Rand passiert.** Bei einer Zone von 25 % ist die erste Neigung, die das Spiel bemerkt, 25 %. Würde es diese Zahl einfach übernehmen, spränge die Kamera vom Stillstand direkt auf ein Viertel ihres Tempos, und langsames, feines Zielen wäre unmöglich. Gute Spiele **strecken** deshalb, was übrig bleibt: Der Rand der Zone wird zu 0 %, und volle Neigung bleibt 100 %. Der Graph in der Demo zeigt den Unterschied: eine Linie, die bei null beginnt, oder eine mit Sprung.

**Äußere Totzone.** Manche Spiele haben eine zweite Zone ganz außen. Ein abgenutzter Stick erreicht vielleicht nie volle 100 %, deshalb zählt alles über etwa 95 % als volle Neigung. Sonst könntest du dich nie mit vollem Tempo drehen oder rennen. Die Demo lässt diese Zone weg.

**Warum Sticks driften.** Die meisten Controller lesen den Stick mit kleinen Sensoren, in denen ein Kontakt über eine Widerstandsbahn gleitet (**Potentiometer**). Die Bahn nutzt sich ab, und Staub dringt ein, also wandert der Messwert von der Mitte weg. Neuere Sticks mit **Hall-Effekt** oder **TMR** messen das Feld eines Magneten ohne jeden Kontakt, dort kann sich also nichts auf diese Weise abnutzen. Eine kleine Totzone brauchen sie trotzdem, weil auch die Feder nicht perfekt ist.

**Die Demo** nutzt drei erfundene Sticks, die 3 %, 12 % und 22 % neben der Mitte ruhen. Der simulierte Daumen lässt los, stupst den Stick an, drückt ihn fast waagerecht und läuft dann im Kreis. Schließt du einen echten Controller an und bewegst den rechten Stick, liest die Demo ihn direkt, und du siehst, wo dein eigener Stick ruht.

## Leistungskosten

Keine. Es sind ein paar Berechnungen pro Bild mit zwei Zahlen.

Sie kann aber beeinflussen, wie schnell sich das Spiel **anfühlt**. Bei einer großen Totzone braucht dein Daumen einen Moment länger, um sie zu verlassen, jede Bewegung beginnt also etwas später.

## Wann du es nutzt

- **Finde den kleinsten Wert ohne Drift.** Lass den Stick los und senke die Totzone, bis sich die Kamera von selbst bewegt, dann erhöhe sie um 2 oder 3 %. Das ist der beste Wert für deinen Controller.
- **Neuer Controller:** 5 bis 10 % reichen meist.
- **Älterer Controller:** 10 bis 20 %. Brauchst du mehr als etwa 25 %, ist es Zeit, den Stick zu reinigen, zu reparieren oder zu tauschen.
- **Shooter:** Halte die Zone des rechten Sticks so klein wie möglich. Zielen besteht aus winzigen Bewegungen, und genau die nimmt eine Totzone weg.
- **Linker Stick:** Hier kann sie größer sein, denn Gehen braucht weniger Präzision als Zielen.
- **Prüfe sie alle paar Monate neu.** Sticks nutzen sich langsam ab, ein Wert, der letztes Jahr gepasst hat, reicht heute vielleicht nicht mehr.
