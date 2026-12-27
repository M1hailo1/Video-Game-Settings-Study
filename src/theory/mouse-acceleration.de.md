## Was es ist

Ohne Beschleunigung zählt nur, **wie weit** du die Maus bewegst. Mit ihr zählt auch, **wie schnell**: Eine schnelle Bewegung dreht die Kamera weiter als eine langsame, obwohl deine Hand dieselbe Strecke zurückgelegt hat.

Die Idee ist, beides zugleich zu bekommen. Eine langsame Bewegung ist genau, und eine schnelle dreht dich um, ohne dass du die Maus anheben musst.

## Wie es funktioniert

### Eine Empfindlichkeit, die sich ständig ändert

Die Maus meldet ständig, wie weit sie sich bewegt hat. Aus Strecke und Zeit berechnet das Spiel das Tempo deiner Hand und wählt danach die Empfindlichkeit. Der Graph in der Ecke der Demo zeigt genau das: Links ist eine langsame Hand, rechts eine schnelle, und die Höhe der Linie sagt, wie weit sich die Kamera pro Zentimeter dreht.

Ohne Beschleunigung ist die Linie flach. Mit ihr steigt sie, meist bis zu einer Grenze.

### Warum sie dem Muskelgedächtnis im Weg steht

Wiederholst du dieselbe Drehung oft genug, merkt sich deine Hand eine Bewegung von bestimmter Länge. Mit Beschleunigung reicht die Länge nicht mehr, du musst auch das Tempo treffen.

In der Demo hat die Hand eine Bewegung von 10 cm gelernt, die bei mittlerem Tempo genau 60 Grad dreht:

| Tempo            | Ohne Beschleunigung | Mit Beschleunigung |
| ---------------- | ------------------- | ------------------ |
| Langsam (1 s)    | 60°                 | 44°                |
| Mittel (0,41 s)  | 60°                 | 60°                |
| Schnell (0,15 s) | 60°                 | 106°               |

In einem angespannten Moment bewegt sich deine Hand schneller als beim Üben, also fliegt die Kamera am Ziel vorbei.

Es gibt noch eine Folge. Bewegst du dich schnell nach rechts und kommst langsam an dieselbe Stelle auf dem Pad zurück, landet die Kamera nicht dort, wo sie angefangen hat.

### Warum der Test das Licht ausschaltet

Solange du das Ziel siehst, korrigieren deine Augen die Hand und verstecken den Fehler. Im Dunkeln bleibt nur, was deine Hand sich gemerkt hat. Mach den Test mit und ohne Beschleunigung und vergleiche dann die Spalten „Langsam“ und „Schnell“. Etwas Abweichung bleibt auch ohne Beschleunigung, denn auch Hände sind nicht perfekt.

## Windows hat eine eigene Beschleunigung

In den Mauseinstellungen von Windows gibt es die Option **Zeigerbeschleunigung verbessern** (englisch _Enhance pointer precision_). Das ist Mausbeschleunigung, und sie ist meist von Anfang an eingeschaltet. Auf dem Desktop kann sie nützlich sein.

Viele Spiele umgehen sie, indem sie die Maus direkt lesen, was **Raw Input** heißt. Hat ein Spiel das nicht, wirkt die Beschleunigung von Windows auch im Spiel.

Auch die Demo bittet den Browser um Bewegungen ohne diesen Zusatz. Unterstützt der Browser das nicht, kann die Beschleunigung von Windows deine Testergebnisse beeinflussen.

## Wie Spiele es nennen

- **Mausbeschleunigung** ist der häufigste Name.
- **Raw Input** oder **Direkte Mauseingabe** entfernt den Einfluss von Windows. Eine Beschleunigung, die das Spiel selbst hinzufügt, muss damit nicht aus sein.
- **Mausglättung** ist etwas anderes: Sie mittelt deine Bewegungen, sodass die Kamera deiner Hand etwas hinterherhinkt. Auch sie schaltest du am besten aus.
- Bei Controllern heißt eine ähnliche Option **Kamerabeschleunigung** oder **Drehbeschleunigung**, aber dort wird die Kamera schneller, während du den Stick gedrückt hältst.

## Leistungskosten

Keine. Es ist eine Multiplikation pro Mausbewegung.

## Wann du es nutzt

- **Schalte sie für Shooter aus.** Das Lernen fällt leichter, wenn dieselbe Bewegung immer dieselbe Drehung ergibt.
- **Schalte Raw Input ein**, wenn das Spiel es hat.
- **Spielst du auf einem kleinen Pad**, kann Beschleunigung beim Umdrehen helfen. Versuch es zuerst mit einer höheren Empfindlichkeit.
- **Nutzt du sie seit Jahren und triffst deine Ziele**, musst du nichts ändern. Manche ausgezeichneten Spieler nutzen Beschleunigung, aber mit einer Kurve, die sie selbst eingestellt haben und nicht mehr anfassen.
- **Gib dir nach dem Ausschalten ein paar Tage.** Am Anfang wird sich alles zu langsam oder zu schnell anfühlen.
