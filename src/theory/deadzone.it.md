## Cos'è

Una levetta analogica dovrebbe fermarsi esattamente al centro quando la lasci. In pratica non lo fa mai. Le molle non sono perfette, e dopo mesi di gioco la levetta si ferma un po' di lato. Il gioco non sa distinguerlo da una leggera spinta del pollice, quindi la visuale inizia a girare da sola o il personaggio cammina senza di te. Si chiama **stick drift**, la deriva della levetta.

La **zona morta** è una piccola area intorno al centro della levetta in cui il gioco ignora ogni movimento. Se la levetta riposa lì dentro, non succede nulla. Il gioco comincia a reagire solo quando la spingi oltre il bordo.

L'impostazione di solito è un cursore, spesso separato per la levetta sinistra (movimento) e quella destra (visuale). Una zona piccola ti dà più precisione, ma la deriva può farsi vedere. Una grande nasconde anche una levetta molto consumata, ma devi spingere di più prima che succeda qualcosa.

## Come funziona

Il controller comunica la posizione di ogni levetta con due numeri, sinistra–destra e su–giù, da -100% a 100%. Il gioco li fa passare per la zona morta prima di usarli.

**Forma.** Ci sono due modi comuni per decidere cosa vuol dire «vicino al centro»:

- **Radiale (rotonda).** Il gioco misura quanto è lontana la levetta dal centro, in qualsiasi direzione. Ogni direzione si comporta allo stesso modo. È la scelta migliore per mirare.
- **Assiale (per asse).** Ogni direzione viene controllata per conto suo: se la levetta è solo un po' in su o in giù, quella parte viene scartata. La zona ha la forma di una croce. Una spinta quasi orizzontale diventa perfettamente orizzontale, quindi i movimenti leggermente obliqui **si attaccano agli assi**. È utile quando vuoi camminare dritto, ma disturba quando segui un bersaglio in diagonale. Guarda la traccia turchese nella demo mentre la levetta gira in tondo.

**Cosa succede al bordo.** Con una zona del 25%, la prima inclinazione che il gioco nota è il 25%. Se usasse semplicemente quel numero, la visuale salterebbe da ferma a un quarto della sua velocità, e la mira lenta e fine sarebbe impossibile. I giochi fatti bene quindi **riscalano** ciò che resta: il bordo della zona diventa lo 0% e l'inclinazione piena resta il 100%. Il grafico della demo mostra la differenza: una linea che parte da zero, oppure una con un gradino.

**Zona morta esterna.** Alcuni giochi hanno una seconda zona all'estremità. Una levetta consumata può non arrivare mai al 100% pieno, quindi tutto ciò che supera circa il 95% conta come inclinazione massima. Altrimenti non potresti mai girare o correre a piena velocità. La demo questa non la include.

**Perché le levette vanno alla deriva.** La maggior parte dei controller legge la levetta con piccoli sensori in cui un contatto striscia su una pista resistiva (**potenziometri**). La pista si consuma e ci entra la polvere, quindi la lettura si allontana dal centro. Le levette più recenti a **effetto Hall** e **TMR** misurano il campo di un magnete senza alcun contatto, quindi non c'è nulla che si consumi in quel modo. Hanno comunque bisogno di una piccola zona morta, perché neanche la molla è perfetta.

**La demo** usa tre levette inventate che riposano al 3%, al 12% e al 22% dal centro. Il pollice simulato lascia la levetta, la sfiora, la spinge quasi di lato e poi gira in tondo. Se colleghi un controller vero e ne muovi la levetta destra, la demo la legge direttamente, così puoi vedere dove si ferma la tua.

## Costo in prestazioni

Nessuno. Sono pochi calcoli per fotogramma su due numeri.

Può però cambiare quanto il gioco **sembra** pronto. Con una zona morta grande il pollice impiega un attimo in più per uscirne, quindi ogni movimento parte un po' più tardi.

## Quando usarla

- **Trova il valore più piccolo senza deriva.** Lascia la levetta e abbassa la zona morta finché la visuale inizia a muoversi da sola, poi alzala del 2 o 3%. È il valore migliore per il tuo controller.
- **Controller nuovo:** di solito basta il 5-10%.
- **Controller più vecchio:** 10-20%. Se ti serve più di circa il 25%, è ora di pulire, riparare o sostituire la levetta.
- **Sparatutto:** tieni la zona della levetta destra più piccola che puoi. La mira è fatta di movimenti minimi, proprio quelli che la zona morta elimina.
- **Levetta sinistra:** può essere più grande, perché camminare richiede meno precisione che mirare.
- **Ricontrollala ogni pochi mesi.** Le levette si consumano piano, quindi un valore giusto l'anno scorso oggi può non bastare.
