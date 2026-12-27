## Was es ist

Spiele reden gern in Farben: Dein Team ist grün, der Gegner rot, ein grüner Kreis heilt dich, und ein roter tut dir weh. Für **farbenblinde** Spieler sehen manche dieser Farben fast gleich aus, und die Botschaft geht verloren.

Ein **Farbenblindmodus** verändert das Bild so, dass die wichtigen Farben wieder leicht zu unterscheiden sind. Je nach Spiel ist das ein Filter über dem ganzen Bildschirm, andere Farben für Teams und Gegenstände oder zusätzliche Formen und Symbole.

Das Problem ist nicht selten. Etwa **1 von 12 Männern und 1 von 200 Frauen** nordeuropäischer Herkunft haben irgendeine Form von Farbenblindheit, in den meisten anderen Bevölkerungen ist der Anteil niedriger. In einer Partie mit zehn Spielern sieht also gut möglich mindestens einer Farben anders. Nur sehr wenige sehen nur schwarz-weiß. Die meisten sehen viele Farben, bloß weniger als andere.

## Wie es funktioniert

Das Auge sieht Farbe mit drei Arten von Zellen, den **Zapfen**. Jede Art ist für einen anderen Teil des Lichts am empfindlichsten, grob gesagt Rot, Grün und Blau, und das Gehirn vergleicht ihre Signale. Fehlt eine Art, fehlt ein Teil dieses Vergleichs, und Farben, die sich nur darin unterscheiden, sehen gleich aus.

| Typ          | Betroffene Zapfen | Was verwechselt wird                            | Wie häufig          |
| ------------ | ----------------- | ----------------------------------------------- | ------------------- |
| Protanopie   | Rot               | Rot, Grün und Braun; Rot wirkt außerdem dunkler | Etwa 1 % der Männer |
| Deuteranopie | Grün              | Rot, Grün und Orange; Blau und Violett          | Etwa 1 % der Männer |
| Tritanopie   | Blau              | Blau und Grün; Gelb und Rosa                    | Sehr selten         |

Namen auf **-anopie** bedeuten, dass die Zapfen fehlen. Namen auf **-anomalie** bedeuten, dass sie funktionieren, aber ihre Empfindlichkeit verschoben ist. Diese schwächere Form ist viel häufiger: Allein Deuteranomalie betrifft etwa 5 % der Männer. Der Stärkeregler in der Demo deckt alles dazwischen ab.

Spiele helfen auf drei Arten, und du kannst jede in der Demo ausprobieren:

- **Filter über das ganze Bild.** Das Spiel berechnet, welchen Teil jeder Farbe der Spieler nicht sieht, und verschiebt ihn in Farben, die er sieht. Rot, das verloren ginge, bekommt zum Beispiel etwas Blau. Entwickler können das schnell in ein fertiges Spiel einbauen, aber es verändert auch den Himmel, das Gras und die Haut der Menschen. Und weil es nur eine begrenzte Zahl von Farben zu verteilen gibt, kann die Rettung eines Paares ein anderes verderben.
- **Neue Farben für das Wichtige.** Das Spiel ändert nur die Farben, die etwas bedeuten. Blau und Orange sind die übliche Wahl, weil sie bei beiden Arten der Rot-Grün-Blindheit verschieden bleiben. Die besten Spiele lassen dich jede Farbe selbst wählen.
- **Formen, Symbole und Text.** Ein Kreuz über einem Gegner, ein Plus in der Heilzone, Sterne für seltene Gegenstände. Die Bedeutung hängt dann gar nicht mehr an der Farbe, also klappt es bei jeder Art zu sehen, auch auf einem schlechten Bildschirm oder bei greller Sonne.

So verschieden sehen in der Demo ein Mitspieler und ein Gegner aus. Unter 10 sind die beiden Farben fast gleich:

| Augen        | Ohne Hilfe | Filter | Neue Farben |
| ------------ | ---------- | ------ | ----------- |
| Protanopie   | 20         | 20     | 32          |
| Deuteranopie | 6          | 13     | 40          |
| Tritanopie   | 34         | 27     | 38          |

Bei Deuteranopie hilft der Filter, aber neue Farben helfen viel mehr. Bei Tritanopie waren Rot und Grün nie das Problem, deshalb macht der Filter sie dort sogar etwas ähnlicher. Seine Aufgabe ist ein anderes Paar: grüne und blaue Beute, die von 13 auf 19 steigt.

**Auch Helligkeit zählt.** Zwei Farben mit unterschiedlicher Helligkeit lassen sich auseinanderhalten, selbst wenn ihr Farbton gleich aussieht. Deshalb kombinieren die neuen Farben in der Demo helle und dunkle Töne. Das ist auch ein guter Test für jedes Design: Ergibt es in Schwarz-Weiß noch Sinn, funktioniert es für alle.

**Die Demo ist eine Annäherung.** Sie nutzt ein bekanntes Modell der Farbenblindheit (Machado, Oliveira und Fernandes, 2009). Echte Augen unterscheiden sich von Mensch zu Mensch, und Bildschirme auch. Sie zeigt, wie sich das Problem äußert, ist aber kein medizinischer Test.

## Leistungskosten

Keine, die du bemerken würdest. Ein Filter ist eine kurze Berechnung pro Pixel ganz am Ende des Bildes. Neue Farben und Symbole kosten nichts, weil das Spiel dieselben Dinge zeichnet, nur in anderer Farbe oder Form.

## Wann du es nutzt

- **Bist du farbenblind**, fang mit dem Modus für deinen Typ an. Kennst du ihn nicht, probier alle an einer Stelle aus, an der du beide Teams siehst, und behalte den, bei dem sie sich am meisten unterscheiden.
- **Lässt dich das Spiel Farben wählen**, nimm das statt eines Filters. Wähle eine helle und eine dunkle Farbe, die du auf einen Blick auseinanderhältst.
- **Schalte Formen, Symbole und Umrisse von Gegnern ein**, wann immer es sie gibt. Sie helfen unabhängig von deinem Typ.
- **Hat der Filter einen Stärkeregler**, fang niedrig an. Zu viel macht das ganze Bild seltsam, ohne weiter zu helfen.
- **Hat dein Spiel keinen solchen Modus**, bietet Windows eigene Farbfilter unter Einstellungen → Barrierefreiheit → Farbfilter. Sie ändern alles auf dem Bildschirm, aber manche Spiele im exklusiven Vollbild können sie ignorieren.
- **Auch bei normalem Sehen** kann eine andere Gegnerfarbe helfen. Viele stellen sie auf Gelb oder Violett, einfach weil sie sich besser von der Karte abhebt.
