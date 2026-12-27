## Was es ist

Auch mit geschlossenen Augen weißt du, woher ein Geräusch kommt: eine Tür links von dir, Schritte hinter dir, ein Vogel über dir. Du hast nur zwei Ohren, also leitet dein Gehirn das aus kleinen Unterschieden zwischen dem ab, was jedes Ohr hört, und daraus, wie Kopf und Ohren den Klang auf dem Weg hinein verändern.

Gewöhnliches **Stereo** kann ein Geräusch nur in einem Ohr lauter machen als im anderen. Für links und rechts reicht das, aber ein Geräusch vor dir und dasselbe hinter dir klingen am Ende genau gleich, und eines über dir sitzt einfach in der Mitte. **Räumlicher Klang** ahmt nach, was dein Kopf und deine Ohren mit einem Geräusch machen, sodass es auf normalen Kopfhörern von einem echten Ort um dich herum zu kommen scheint, auch von hinten, oben und unten.

Die Einstellung hat viele Namen: **Räumlicher Klang**, **Raumklang**, **3D-Audio**, **HRTF**, **Binaural** oder **Kopfhörermodus**. Auch Windows, Konsolen und Headsets haben eigene Versionen, etwa **Windows Sonic**, **Dolby Atmos for Headphones** und **DTS Headphone:X**.

## Wie deine Ohren ein Geräusch finden

Dein Gehirn nutzt drei wichtige Hinweise:

1. **Zeitunterschied.** Ein Geräusch von links erreicht das linke Ohr etwas früher als das rechte, höchstens etwa 0,7 Millisekunden. Das bemerkt das Gehirn vor allem bei tiefen Tönen.
2. **Pegelunterschied.** Dein Kopf hält einen Teil des Schalls ab, deshalb hört ihn das abgewandte Ohr leiser. Dieser „Kopfschatten“ wirkt vor allem bei hohen Tönen, weil tiefe sich um den Kopf herum beugen.
3. **Ohrform.** Die Falten deiner Ohrmuschel werfen den Schall je nach Richtung etwas anders in den Gehörgang, was manche hohen Frequenzen dämpft und andere anhebt. Die ersten beiden Hinweise sind für jeden Punkt auf einem Kegel um die Linie zwischen deinen Ohren gleich (dem **Cone of Confusion**), erst dieser unterscheidet vorne von hinten und oben von unten.

Deshalb kommt es auch auf das Geräusch an: Schritte und Klicks haben einen breiten Frequenzbereich und sind leicht zu orten, ein gleichmäßiges tiefes Brummen dagegen schwer. Probier in der Demo die verschiedenen Klänge aus.

## Wie es funktioniert

All diese Hinweise zusammen heißen **kopfbezogene Übertragungsfunktion** (Head-Related Transfer Function, **HRTF**): eine Beschreibung, wie sich ein Geräusch aus einer Richtung auf dem Weg in jedes Ohr verändert. Gemessen wird sie in einem stillen Raum mit winzigen Mikrofonen in den Ohren eines Menschen oder eines **Kunstkopfs**, wie in der Demo, während ein Lautsprecher einen Testton aus Hunderten Richtungen ringsum abspielt.

Das Spiel weiß dann, wo jedes Geräusch von deinem Kopf aus gesehen ist. Für jedes Geräusch wählt es die gemessenen Filter für diese Richtung (oder mischt die nächstgelegenen) und schickt den Klang hindurch, ein Filter pro Ohr. Das heißt **Faltung** (Convolution). Das Ergebnis ist ein Stereosignal mit allen drei Hinweisen, also hört dein Gehirn das Geräusch „da draußen“ statt in deinem Kopf. Die Entfernung kommt noch dazu: Je weiter weg das Geräusch ist, desto leiser wird es, und viele Spiele fügen auch den Hall des Raums hinzu.

Die Demo nutzt die HRTF, die in deinem Browser eingebaut ist. **Mono** schickt denselben Klang an beide Ohren, **Stereo-Panning** ändert nur den Pegel in jedem Ohr (das tun Spiele ohne räumlichen Klang), und **Räumlich (HRTF)** filtert ihn wie oben beschrieben. Achte auf die Pegel der Ohren: Auf dem Weg „Über den Kopf“ bewegt sich Stereo-Panning kaum, während die Drohne über dich hinwegfliegt.

Räumlicher Klang hat zwei Grenzen, die du kennen solltest:

- **Alle Ohren sind verschieden.** Eine an fremden Ohren gemessene HRTF funktioniert für die meisten gut, aber nicht für alle. Manche hören Geräusche von vorne als von hinten oder alles etwas zu hoch. Einige Spiele bieten mehrere HRTF-Profile an: Probier sie durch und behalte das, das am natürlichsten klingt.
- **Er braucht Kopfhörer.** Bei Lautsprechern hört jedes Ohr beide, und das bringt die sorgfältig gefilterten linken und rechten Signale durcheinander. Nimm für Lautsprecher stattdessen die Lautsprecher- oder Surround-Einstellung des Spiels.

## Leistungskosten

Ein Geräusch für eine Richtung zu filtern ist für einen modernen Prozessor billig, aber in einem Spiel können Dutzende oder Hunderte gleichzeitig laufen, und jedes braucht eigene Filter, die neu bestimmt werden, sobald sich das Geräusch oder dein Kopf bewegt. Deshalb geben Spiele räumlichen Klang meist nur den wichtigsten Geräuschen wie Schritten, Schüssen und Stimmen und mischen leise Hintergrundgeräusche auf gewöhnliche Art.

In der Praxis kostet das ein paar Prozent eines Prozessorkerns und hat keine sichtbare Wirkung auf die Bildrate. Räumlicher Klang ist nie eine Einstellung, die man für mehr Leistung ausschaltet.

## Wann du es nutzt

- **Schalte ihn ein, wenn du Kopfhörer nutzt**, besonders in kompetitiven Shootern, wo es einen Kampf entscheiden kann, ob du Schritte über, unter oder hinter dir hörst.
- **Nutze immer nur eine Art.** Hat das Spiel eine eigene HRTF-Option, schalte Windows Sonic oder Dolby Atmos for Headphones aus, und umgekehrt. Doppelt gefiltert klingt der Ton seltsam und ist schwerer zu orten.
- **Schalte ihn bei Lautsprechern aus** und wähle stattdessen das Lautsprecher-Setup des Spiels.
- **Scheinen Geräusche von der falschen Stelle zu kommen**, probier die anderen HRTF-Profile, falls es welche gibt. Fühlt sich nichts richtig an, ist einfaches Stereo immer noch besser als eine räumliche Mischung, die dich verwirrt.
