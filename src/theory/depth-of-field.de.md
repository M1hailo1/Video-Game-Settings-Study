## Was es ist

Ein Kameraobjektiv kann wie die Linse in deinem Auge immer nur auf eine Entfernung scharfstellen. Dinge in dieser Entfernung sind scharf, und je weiter etwas davor oder dahinter liegt, desto unschärfer wird es. Der Bereich, der noch scharf aussieht, heißt **Schärfentiefe** oder **Tiefenschärfe**. Ein Porträt mit cremig unscharfem Hintergrund hat eine geringe, eine Landschaft, die von den Blumen zu deinen Füßen bis zu den Bergen scharf ist, eine große.

Eine Kamera im Spiel hat kein Objektiv, deshalb ist von Haus aus alles perfekt scharf. Die Einstellung **Tiefenschärfe** fügt die Unschärfe des Objektivs wieder hinzu. Spiele lenken damit in Zwischensequenzen deinen Blick, machen die Welt unscharf, wenn du durch ein Visier zielst oder eine Karte liest, und lassen kleine Szenen wie ein Foto aussehen. Sie macht auch aus hellen Lichtern im Hintergrund die weichen runden Formen, die **Bokeh** heißen (vom japanischen Wort für „Unschärfe“).

Die Einstellung heißt meist **Tiefenschärfe**, **Schärfentiefe** oder **DOF** (Depth of Field), als An/Aus oder Niedrig/Hoch. Manche Spiele nutzen sie nur in Zwischensequenzen und haben eine eigene Option für das Spielen selbst.

## Wie es funktioniert

Tiefenschärfe ist ein **Nachbearbeitungseffekt**. Sie läuft auf dem fertigen Bild und nutzt den **Tiefenpuffer**, den das Spiel ohnehin hat, um zu wissen, wie weit jeder Pixel entfernt ist.

1. **Zerstreuungskreis.** Für jeden Pixel berechnet das Spiel, wie unscharf er sein soll. Ein Punkt außerhalb des Fokus erscheint auf dem Sensor einer echten Kamera nicht als Punkt, sondern als kleine Scheibe, der **Zerstreuungskreis** (Circle of Confusion). Seine Größe folgt aus dem Objektiv: Sie wächst mit dem Unterschied zwischen 1/Entfernung und 1/Fokusentfernung und mit der Größe der Öffnung, der **Blende**. Die Blende wird als **Blendenzahl** angegeben: f/1.4 ist eine weite Öffnung mit starker Unschärfe und schmalem scharfem Bereich, f/16 eine winzige, die fast alles scharf hält. Die Ansicht „Fokuskarte“ der Demo zeigt diese Größe: Orange vor dem Fokus, Blau dahinter.
2. **Weichzeichnen.** Jeder Pixel wird dann so stark weichgezeichnet, wie er es braucht. Dafür gibt es zwei verbreitete Wege:
   - **Gauß** (billig, oft „Niedrig“): Das ganze Bild wird einmal weichgezeichnet, meist in halber Auflösung, und je nach Zerstreuungskreis in jeden Pixel gemischt. Helle Lichter werden zu weichen Flecken, und ein unscharfes Objekt vor einem scharfen behält eine harte Kante, weil die Unschärfe nur dort hineingemischt wird, wo das Objekt selbst ist.
   - **Bokeh** (teuer, oft „Hoch“): Jeder Pixel sammelt viele Samples in einer Scheibe um sich herum und behält die, deren eigene Unschärfe groß genug ist, um ihn zu erreichen. Ein winziges helles Licht breitet sich so zu einer vollen Scheibe von der Größe seiner Unschärfe aus, genau wie auf einem Foto, und unscharfe Objekte im Vordergrund können über die scharfen dahinter laufen. Verteilt man die Samples in einem Sechs- oder Achteck statt in einer Scheibe, ahmt das die Form der Blendenlamellen eines echten Objektivs nach.
3. **Fokus.** Spiele wählen die Fokusentfernung unterschiedlich: fest für Zwischensequenzen, auf das, was in der Bildschirmmitte ist, oder auf das Ziel, das du anvisierst, meist mit einem kurzen Übergang wie beim Autofokus einer Kamera. In der Demo kannst du alles anklicken, um darauf scharfzustellen.

## Leistungskosten

Die Gauß-Version ist billig: ein paar kleine Durchgänge in halber Auflösung, in der Demo etwa 13 Texturzugriffe pro Pixel. Bokeh ist viel teurer, weil jeder Pixel Dutzende oder Hunderte Samples liest. Deshalb läuft es in Spielen (und in der Demo) meist in halber Auflösung, was die Kosten viertelt, und viele überspringen Pixel, die schon scharf sind. In der Demo kostet das Bokeh trotzdem noch etwa viermal so viel wie die Gauß-Unschärfe.

Die Kosten wachsen auch mit der Größe der Unschärfe: Eine offene Blende heißt größere Scheiben, und die brauchen mehr Samples, um glatt auszusehen. In einem typischen Spiel kostet Tiefenschärfe ein paar Prozent der Bildrate, in Zwischensequenzen mit starkem Bokeh mehr.

## Wann du es nutzt

- **Lass sie für Zwischensequenzen und Fotomodi an.** Dort bringt sie am meisten und kostet nichts, was zählt.
- **Schalte sie in kompetitiven Spielen aus**, wenn sie beim Spielen den Hintergrund unscharf macht: Ein unscharfer Gegner in der Ferne ist schwerer zu entdecken.
- **Schalte sie aus, wenn dir das Bild zu weich ist** oder das Spiel Dinge unscharf macht, die du sehen willst. Viele Spieler tun das.
- **Für ein paar FPS mehr** ist Niedrig ein guter Kompromiss: Die Unschärfe ist weicher, aber viel billiger als auf Hoch.
