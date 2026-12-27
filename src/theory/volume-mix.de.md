## Was es ist

Alles, was du in einem Spiel hörst, gehört zu ein paar Gruppen: **Musik**, **Soundeffekte** (Schritte, Schüsse, Türen, Wetter, ein Hammer auf dem Amboss) und **Dialoge** (die Stimmen der Figuren). Viele Spiele haben mehr davon, etwa **Umgebungsgeräusche**, **Oberflächenklänge** oder **Sprachchat**. Die Einstellungen der **Lautstärkemischung** geben jeder Gruppe einen eigenen Regler, dazu den Regler **Gesamt**, der alles gemeinsam lauter oder leiser macht.

Die Sounddesigner mischen das Spiel so, dass alles zusammenpasst, aber sie können nicht wissen, wo du spielst. Auf Fernsehlautsprechern kann die Musik die Stimmen übertönen, in einem Shooter willst du Schritte vielleicht lauter als den Soundtrack, und manche mögen leise Musik einfach lieber. Mit den Reglern passt du das Verhältnis an deine Situation an. Manche Spiele bieten dafür auch Vorlagen wie **Ausgewogen**, **Musik** oder **Dialoge zuerst**.

## Wie es funktioniert

Im Spiel wird jeder Klang auf einen **Bus** geschickt: einen Kanal, der alle Klänge einer Art sammelt, wie die Schieberegler an einem Mischpult. Jeder Regler steuert die Lautstärke eines Busses, und alle Busse treffen sich dann auf dem Hauptbus, dessen Regler das Endergebnis steuert.

1. **Jeder Klang spielt mit seinem eigenen Pegel.** Ein Flüstern und eine Explosion sind innerhalb des Effektbusses schon aufeinander abgestimmt.
2. **Der Busregler ändert die ganze Gruppe.** Stellst du Musik auf 50 %, wird jedes Musikstück um denselben Betrag leiser, ohne dass sich Dialoge oder Effekte ändern.
3. **Der Gesamtregler ändert alles.** Er kommt nach den anderen, ändert also, wie laut das Spiel insgesamt ist, ohne das Verhältnis zu verschieben.

**Regler folgen der Lautheit, nicht der Signalstärke.** Unsere Ohren hören Lautstärke auf einer logarithmischen Skala, gemessen in **Dezibel** (dB). Würde ein Regler bei 50 % das Signal einfach halbieren, wären das nur 6 dB weniger, und auf dem größten Teil des Weges würde der Regler kaum etwas tun. Deshalb legen Spiele eine Kurve darunter. In der Demo sind 50 % etwa 12 dB leiser, was ungefähr halb so laut klingt, und 0 % sind völlige Stille (−∞ dB). Die Zahl neben jedem Regler zeigt den Wert in dB.

Viele Spiele **ducken** außerdem Musik und Effekte: Sie machen sie etwas leiser, sobald eine Figur spricht, und holen sie danach zurück. So bleiben Dialoge verständlich, ohne dass du etwas anfasst.

In der Demo hat jeder Kanal eine Pegelanzeige, und der Ring über seiner Quelle wächst mit dem Pegel. Probier die Vorlage Musik: Die Laute füllt den Platz, und der Dorfbewohner ist kaum zu verstehen. Wechsle zu Dialoge, und jedes Wort ist wieder klar.

## Leistungskosten

Keine. Die Lautstärke eines Busses zu ändern ist eine Multiplikation pro Audio-Sample, das Billigste, was ein Computer mit Ton tun kann. Das Spiel mischt ohnehin alle Busse, egal was die Regler sagen. Selbst einen Kanal ganz auszuschalten spart nichts Spürbares, weil die meisten Spiele die Klänge lautlos weiterlaufen lassen, damit sie an der richtigen Stelle sind, wenn du sie wieder aufdrehst.

## Wann du es nutzt

- **Fang mit Dialogen auf 100 % an**, Effekten bei etwa 70 bis 80 % und Musik bei etwa 50 bis 60 %. So ähnlich werden auch Filme gemischt: die Stimmen oben, die Welt knapp darunter und die Musik als Unterlage.
- **Dreh die Musik in kompetitiven Spielen leiser** oder ganz ab. Schritte und Nachladen liegen im Effektbus und verraten dir viel mehr als der Soundtrack.
- **Mach Dialoge lauter oder Musik leiser**, wenn du oft Untertitel einschaltest, weil du die Figuren nicht verstehst.
- **Nutze Gesamt, um das Spiel an andere Programme anzupassen**, etwa an den Sprachchat oder Musik im Hintergrund. Für die Lautstärke insgesamt taugt der Regler deines Systems oder deiner Kopfhörer genauso gut.
- **Stell nicht alles auf 100 %**, um das Spiel lauter zu machen. Viele Spiele sind so gemischt, dass sie mit etwas niedrigeren Reglern richtig klingen, und wenn alles aufgedreht ist, können laute Stellen verzerren.
