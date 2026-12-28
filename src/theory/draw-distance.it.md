## Cos'è

Un gioco non può disegnare tutto il suo mondo in piena qualità nello stesso momento. Quindi accetta due compromessi:

- **Distanza visiva:** fin dove si disegnano gli oggetti.
- **Livello di dettaglio** (LOD): fin dove si usano i modelli più rifiniti, prima che li sostituiscano quelli più semplici.

Molti giochi nascondono entrambi dietro una sola impostazione. Nella demo sono separati, così puoi vedere cosa fa ciascuno.

## Come funziona

### Lo stesso oggetto in più versioni

Ogni modello esiste in alcune versioni. La più rifinita è **LOD 0**, e ognuna delle successive ha meno triangoli. La quercia della demo parte con quasi 1500 triangoli e finisce con appena due.

Il motivo è semplice: un albero a mezzo chilometro copre pochi pixel. Lì nessuno vedrebbe mille triangoli, ma la scheda video dovrebbe comunque elaborarli.

Scegli la vista «Livelli» e muovi il cursore del dettaglio. Poi attiva «Mesh» e guarda il bosco lontano con il binocolo.

### Un albero che è solo un'immagine

La versione più semplice di un albero è un'immagine piatta che si gira sempre verso di te (un **billboard** o **impostor**). La demo la crea fotografando di lato il proprio modello più rifinito. Da lontano il trucco si nota a fatica. Dall'alto è più facile, perché l'immagine è stata presa solo di lato.

### Cosa non si disegna affatto

Prima di disegnare, il gioco scarta tutto ciò che non si può vedere:

- **Fuori dalla vista:** ciò che è dietro di te o di lato (frustum culling). Sulla mappa piccola sono colorati solo i punti dentro lo spicchio bianco.
- **Troppo lontano:** ciò che è oltre la distanza visiva. Le cose piccole spariscono prima: le balle di fieno della demo non ci sono più a meno di metà della distanza degli alberi.
- **Nascosto:** ciò che è dietro un edificio o una collina (occlusion culling). La demo non lo fa, ma molti giochi sì.

Il castello si disegna sempre. Anche i giochi spesso fanno un'eccezione per i **punti di riferimento**, così chi gioca sa dove andare.

### Il pop-in e come si nasconde

Quando un oggetto supera un limite, compare o cambia forma all'improvviso. Si chiama **pop-in**. Due trucchi comuni lo attenuano:

- **Fusione:** per un attimo si disegnano entrambe le versioni, che si dividono i pixel. Da vicino si vede un fine motivo a puntini.
- **Nebbia:** il colore della lontananza nasconde il limite. Per questo i giochi più vecchi erano spesso stranamente nebbiosi.

## Come la chiamano i giochi

- **Draw Distance**, **View Distance** o **Render Distance** è fin dove si disegnano le cose.
- **Level of Detail**, **LOD Quality**, **Object Detail** o **World Detail** è quanto sono rifinite.
- **Foliage Distance** e **Grass Distance** sono la stessa cosa, solo per le piante e l'erba.
- **Nanite** in Unreal Engine 5 divide i modelli in piccoli gruppi di triangoli e sceglie da solo il dettaglio di ogni gruppo. Per questo i modelli interi non cambiano mai di colpo.

## Costo in prestazioni

- **Processore:** da medio ad alto. Ogni oggetto va controllato e preparato per il disegno. Per questo questa impostazione spesso carica il processore più della maggior parte delle opzioni grafiche.
- **Scheda video:** medio. Più triangoli e più oggetti, e soprattutto più ombre.
- **Memoria:** i modelli più rifiniti e le loro texture vanno caricati prima.

Il numero di triangoli nel pannello mostra quanto si risparmia. «Senza semplificare» conta gli stessi oggetti come se fossero tutti LOD 0.

## Quando usarla

- **Nei giochi a mondo aperto** la distanza visiva cambia l'impressione più di molte altre impostazioni. Alzala più che puoi.
- **Se gli FPS calano quando guardi verso una città,** e abbassare la risoluzione non cambia nulla, la causa è probabilmente il processore. Allora è questa l'impostazione da abbassare.
- **Nei giochi competitivi** controlla cosa cambia esattamente. Di solito i giocatori si vedono alla stessa distanza per tutti, ma l'erba e gli oggetti piccoli possono sparire, e così gli avversari si vedono meglio.
- **Su uno schermo piccolo o a una risoluzione più bassa** spesso basta il livello medio, perché i piccoli dettagli in lontananza non si vedono comunque.
