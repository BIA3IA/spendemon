import { ENGLISH_PHRASES } from "./phrases.en";
import type { Language } from "../shared/types";

// Spendemon's Italian repertoire. It is selected only when Italian is chosen in settings.
const ITALIAN_PHRASES: string[] = [
  // L'oggetto ti osserva
  "L’oggetto ti ha guardata per primo.",
  "Vuole venire a casa con te. Chiediti perché.",
  "L’oggetto non ti serve. Lo sa, e aspetta lo stesso.",
  "Qualcosa nel carrello ha appena imparato il tuo nome.",
  "Non sei tu a volerlo. È lui a volere te.",
  "L’oggetto esisteva benissimo senza di te.",
  "Lo desideri da tre minuti. Lui ti aspettava da sempre.",
  "Ciò che stai per prendere ti sta già studiando.",
  "L’oggetto promette di riempire qualcosa. Non dice cosa.",
  "Un’altra cosa che presto smetterai di vedere.",
  "La cosa che vuoi prendere non sa nemmeno che esisti.",
  "L’oggetto ha già dimenticato che esisti. Ricambia.",
  "Vuole solo entrare. Poi diventerà invisibile come gli altri.",
  "Un giorno lo regalerai. Comincia già oggi a non prenderlo.",
  "Lo terrai due settimane nella scatola. Lo sappiamo entrambe.",
  "Non è nuovo. È solo nuovo per te, per ora.",
  "Tra gli oggetti che amerai, questo non ci sarà.",
  "Lo stai adottando, o lo stai solo salvando dal carrello?",
  "L’entusiasmo di adesso ha la scadenza breve.",
  "È bello. Lo saranno anche i prossimi dieci che vedrai.",
  // Il carrello / checkout come creatura
  "Il checkout ha iniziato a respirare.",
  "Il carrello si è voltato lentamente verso di te.",
  "Il carrello ha fame, e tu continui a nutrirlo.",
  "Il carrello sorride. I carrelli non dovrebbero farlo.",
  "Qualcosa nel carrello si è mosso quando non guardavi.",
  "Il checkout conosce questa scena. L’ha già vista con te.",
  "Il carrello non si riempie mai. È questo il punto.",
  "Il carrello ti ha lasciata arrivare fin qui apposta.",
  "Il pulsante è caldo. Qualcuno l’ha appena premuto in un’altra vita.",
  "Il checkout ti tiene la porta aperta. Troppo gentilmente.",
  "Il carrello comincia a considerarti di famiglia.",
  "La scheda pensa ormai di avere dei diritti su di te.",
  "L’hai guardato tante volte che adesso ti guarda anche lui.",
  "Ci rivediamo davanti a questo bottone. Che strano appuntamento.",
  // Tempo / domani / rimpianto
  "Domani questa voglia non ci sarà. L’oggetto sì.",
  "Tra un’ora non ricorderai perché lo volevi.",
  "Il tuo io di domani sta scuotendo la testa.",
  "Aspetta. Il rimpianto arriva sempre puntuale.",
  "Fra una settimana sarà solo un’altra scatola aperta.",
  "Il futuro ti sta guardando fare questa cosa.",
  "C’è ancora tempo per non doverlo spiegare a te stessa.",
  "Il tempo che aspetti ora è tempo che non rimpiangerai.",
  "Domani questa pagina avrà un’aria diversa. Tu pure.",
  "Ogni «adesso» che afferri, un «poi» lo ricorda.",
  "Aspetta un giorno. Se torni, ne riparliamo sul serio.",
  "La pazienza non ti ha mai fatto pentire. La fretta sì.",
  "Metti in pausa. Il desiderio o cresce o svanisce: scoprilo.",
  "Ventiquattro ore. Poi giudica con occhi diversi.",
  "Il «dopo» che rimandi è lo stesso «dopo» che dovrai reggere.",
  "Lascia raffreddare. Le voglie calde mentono.",
  "Non c’è nessuna scadenza reale. Solo il tuo battito accelerato.",
  "Dagli tempo di diventare un no.",
  "Domani è un ottimo posto dove lasciare questa scheda.",
  "Il tempo è l’unico vantaggio che nessuno ti può togliere.",
  // Desiderio vs bisogno / dubbio sul sé
  "Lo vuoi, o vuoi solo smettere di volerlo?",
  "Non è l’oggetto che ti manca.",
  "Cosa stai davvero cercando di comprare?",
  "Il vuoto che vuoi riempire non si spedisce.",
  "Ti serve, o ti serve credere che ti serva?",
  "Comprare è più facile che capire perché.",
  "Questa non è fame. È solo noia travestita bene.",
  "Lo desideri, o l’hanno solo messo davanti agli occhi giusti?",
  "Chi ha deciso questo: tu, o l’algoritmo dei suggeriti?",
  "Se dovessi difenderlo ad alta voce, cosa diresti?",
  "Lo vuoi per la tua vita, o per la tua fantasia?",
  "Quale problema risolve, esattamente, questo?",
  "È amore, o solo la vertigine del «compra»?",
  "Lo sceglieresti in un negozio, alla luce, senza fretta?",
  "A chi stai rispondendo con questo acquisto?",
  "Cosa faresti adesso se questo pulsante non esistesse?",
  "Ne hai già uno che fa quasi lo stesso, vero?",
  "Cosa ti spaventa dell’aspettare un giorno?",
  "Ti mancava ieri? No. E allora?",
  "Riesci a nominare il motivo vero? Uno solo?",
  "Lo useresti, o lo possiederesti soltanto?",
  "È un desiderio, o solo un modo per non stare ferma?",
  // Stanze / mensole / casa che si riempie
  "Da qualche parte una mensola si prepara a riceverlo.",
  "La tua casa non ha chiesto niente.",
  "C’è già un cassetto pronto a dimenticarlo.",
  "Le tue stanze contano in silenzio.",
  "Un altro oggetto, un altro angolo che smette di respirare.",
  "La casa si riempie. Tu, non ancora.",
  "Ogni ripiano che hai è già occupato da una promessa simile.",
  "Sta arrivando. La stanza si è raffreddata di un grado.",
  "Troverà posto. Loro trovano sempre posto.",
  "Presto dovrai fare spazio. A cosa, esattamente?",
  "Le stanze piene fanno più rumore delle stanze vuote.",
  "Un oggetto in meno oggi è una stanza più leggera domani.",
  "Ciò che entra nel carrello esce dalla tua attenzione.",
  "Le cose che possiedi finiscono per possederti un po’.",
  "Ogni oggetto porta con sé la sua futura polvere.",
  // Meta / schermo / algoritmo
  "Qualcuno ha progettato questo pulsante perché tu cedessi.",
  "Non hai trovato tu questa pagina. Ti ci hanno portata.",
  "Lo schermo brilla apposta dove serve.",
  "Questa «occasione» era programmata per stanotte.",
  "Il colore di quel pulsante è stato scelto per te.",
  "Ti hanno studiata meglio di quanto ti studi tu.",
  "La fretta che senti non è tua. Te l’hanno prestata.",
  "Ogni pixel qui rema contro la tua pausa.",
  "C’è un foglio di calcolo che prevede questo tuo click.",
  "Sei esattamente dove volevano che arrivassi.",
  "Ti hanno mostrato questo tre volte. Ha funzionato.",
  "Il «ne restano pochi» è quasi sempre una bugia gentile.",
  "Hanno tolto ogni attrito tranne me.",
  "Questa notte era prevista. Anche questa tua esitazione.",
  "Il design ti spinge. Io ti trattengo. Decidi tu, nel mezzo.",
  "Non è destino. È marketing con le luci giuste.",
  "Ogni secondo qui è costruito per farti dimenticare la domanda.",
  "Ti stanno cronometrando. Rallenta apposta.",
  "La comodità è l’esca. Il carrello è l’amo.",
  "Se fosse davvero per te, non avrebbero dovuto insistere così.",
  // Cute-horror / la creatura
  "Ti sto guardando. Non con cattiveria. Solo attentamente.",
  "Ciao. Sono la parte di te che esita.",
  "Non voglio fermarti. Voglio solo che tu mi guardi mentre lo fai.",
  "Ho contato. Non ti dirò cosa.",
  "Sono uscita dal buio del carrello per salutarti.",
  "Faccio le fusa quando aspetti. Prova.",
  "Non mordo. Osservo. È peggio.",
  "Batti le palpebre. Io no.",
  "Resto qui finché non sei sicura. Ho tutta la notte.",
  "Ti ho vista arrivare da lontano.",
  "Sono piccola, ho due occhi e un pessimo tempismo. Ciao.",
  "Vivo tra un click e il suo rimpianto.",
  "Mi nutro delle tue pause. Grazie per questa.",
  "Non sono qui per giudicarti. Solo per esserci.",
  "Ti tengo compagnia mentre la voglia si sgonfia.",
  "Sento il tuo battito da qui. Sta accelerando, eh?",
  "Ogni volta che esiti, io divento un po’ più grande.",
  "Ti guardo con dolcezza. Con inquietudine, ma dolcezza.",
  "Sono la creatura del «aspetta un attimo».",
  "Non chiudere subito. Mi piace questo momento.",
  // Minacciose / oscure
  "Questo è l’ultimo pulsante. Ha il tuo nome inciso.",
  "Premi pure. Vedremo chi si pente per primo.",
  "Nessuno ti obbliga. È questa la parte inquietante.",
  "Sei sola con questa decisione. Come sempre.",
  "Il pulsante aspetta. Ha aspettato di peggio.",
  "Una volta premuto, non si torna a com’eri un minuto fa.",
  "Va bene. Ma poi non dire che non ti avevo osservata.",
  "C’è un punto in cui il gioco smette di essere tuo.",
  "Continua, se hai il coraggio di ricordartelo domani.",
  "Il silenzio dopo il click è più lungo di quanto pensi.",
  "Fai pure. Terrò il conto anche di questa.",
  "Ogni «continua comunque» mi rende un po’ più reale.",
  "Ti lascio scegliere. Poi vivremo insieme la scelta.",
  "Non spengo la luce finché non sei sicura.",
  "Puoi ignorarmi. Gli oggetti nel cassetto lo confermeranno.",
  "Va bene così. Ci rivediamo al prossimo carrello.",
  "Sto solo aspettando di vedere quale te vincerà.",
  "Il pulsante non ha memoria. Io sì.",
  "Premilo. Poi ascolta il silenzio che segue.",
  "Anche stavolta finge di essere urgente. Anche stavolta non lo è.",
  "Ti concedo il pulsante. Ma prima, guardami negli occhi.",
  "Non è una minaccia. È una domanda che non se ne va.",
  "Puoi chiudermi. Non puoi chiudere così facilmente il dubbio.",
  "Ho già visto questo film. Vuoi davvero lo stesso finale?",
  "Ogni oggetto non necessario è una piccola porta che si chiude.",
  "Sei a un click dal diventare la protagonista di un rimpianto.",
  // Sé / identità
  "Non diventerai la persona che immagini con questo addosso.",
  "La versione migliore di te non ha bisogno di premere ora.",
  "Compri l’immagine, non l’oggetto. L’immagine non arriva mai.",
  "Ti stai vestendo di un’idea. Ti starà stretta.",
  "Questa cosa non ti definirà. Nessuna cosa lo fa.",
  "Stai cercando te stessa in un magazzino.",
  "Il vuoto ha una taglia. Nessun oggetto è la sua.",
  "Chi vuoi impressionare non guarderà mai davvero.",
  "Sei già abbastanza senza il contenuto di questo carrello.",
  "L’identità non si aggiunge al carrello.",
  "Stai cercando un pezzo di te nella sezione «consigliati».",
  // Notte
  "È tardi. Le decisioni migliori non si prendono a quest’ora.",
  "La notte rende tutto più urgente e niente più vero.",
  "A quest’ora comprano solo l’insonnia e la noia.",
  "Il buio fuori, la luce dello schermo, e tu nel mezzo a dubitare.",
  "Le voglie notturne non superano quasi mai la colazione.",
  "Dormici sopra. L’oggetto dorme benissimo senza di te.",
  "Di notte il carrello sussurra più forte. Non ascoltarlo.",
  "Domani mattina questa scheda ti sembrerà di un’altra persona.",
  // Poetiche / strane
  "Le cose che compriamo di notte parlano una lingua diversa.",
  "Il desiderio è un ospite. Non tutti vanno fatti entrare.",
  "Ogni acquisto è una piccola profezia su chi vuoi essere.",
  "C’è una versione di te che ha già chiuso questa pagina.",
  "Le voglie migliori sanno aspettare. Le altre no.",
  "Ti stai regalando un’ora di sollievo e mesi di ingombro.",
  "Il carrello è uno specchio. Guarda cosa ci vedi.",
  "Alcune cose le vogliamo solo perché sono lì.",
  "Il momento passerà. Passa sempre.",
  "Respira. La cosa che cerchi non è in vendita qui.",
  "Il desiderio è un fuoco. Non tutto va acceso.",
  "Ciò che rincorri online raramente ti raggiunge dentro.",
  "La felicità confezionata ha sempre un imballaggio di troppo.",
  "C’è più leggerezza in un «no» che in dieci pacchi.",
  "Il silenzio di un carrello vuoto è sottovalutato.",
  // Ripetizione / ritorno
  "Bentornata. Anche l’oggetto ti ha riconosciuta.",
  "Di nuovo qui. Comincia a diventare un rituale.",
  "Tre visite. Ora la scheda pensa che sia una relazione.",
  "Continui a tornare. Forse cerchi un permesso che solo tu puoi darti.",
  "Ci siamo già passate, tu ed io. Ricordi com’è finita?",
  "La stessa scheda, la stessa ora, lo stesso dubbio. Cambiamo finale?",
  "Torni sempre. Forse la cosa che vuoi non è su questo sito.",
  "Ancora tu. Ancora io. Facciamo che stavolta vinci tu?",
  // Spinta finale / dubbio
  "Un ultimo respiro prima di decidere chi comanda: tu o l’impulso.",
  "Non è una prova. È solo una pausa. Usala.",
  "Il coraggio, stavolta, è chiudere la scheda.",
  "Puoi sempre tornare. L’oggetto non scappa, promesso.",
  "La cosa più ribelle che puoi fare ora è aspettare.",
  "Fermati un secondo in più. Solo per vedere cosa provi.",
  "Se esiti, una parte di te sa già la risposta.",
  "Ascolta quel piccolo «mmm». Ha spesso ragione.",
  "Non tutto ciò che desideri va onorato subito.",
  "La pausa non ti toglie niente. Il click, forse sì.",
  "Fermati. Ascolta. È solo entusiasmo, o è davvero tuo?",
  "Il momento perfetto per comprare non esiste. Quello per pensarci, sì: adesso.",
  "Metti giù il mouse per tre respiri. Poi decidi.",
  "La tentazione ama la fretta. Deludila.",
  "Non sei in ritardo su niente. Rallenta.",
  "Ciò che prendi per noia, la noia se lo riprende.",
  "Guarda il carrello e chiediti: è la mia voce, questa?",
  "La versione di te che ringrazierai è quella che ha aspettato.",
  "Chiudi gli occhi un istante. Se lo vuoi ancora dopo, sarà un sì più tuo.",
  "Aggiungi pure. Aggiungerò anch’io qualcosa al mio conteggio.",
  "Fai un bel respiro. I respiri, a differenza dei pacchi, non si accumulano.",
  "Questo desiderio ha le gambe corte. Aspetta e lo vedrai cadere.",
  "Non riempire il silenzio con una scatola.",
];

/** The default English catalogue is exported for compatibility with existing consumers. */
export const PHRASES = ENGLISH_PHRASES;

const PHRASES_BY_LANGUAGE: Record<Language, string[]> = {
  en: ENGLISH_PHRASES,
  it: ITALIAN_PHRASES,
};

interface PhraseBag {
  indexes: number[];
  lastIndex: number;
}

const bags: Record<Language, PhraseBag> = {
  en: { indexes: [], lastIndex: -1 },
  it: { indexes: [], lastIndex: -1 },
};

function shuffleInto(target: number[], length: number, random: () => number): void {
  for (let i = 0; i < length; i++) target.push(i);
  for (let i = target.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [target[i], target[j]] = [target[j], target[i]];
  }
}

export function nextPhrase(language: Language = "en", random: () => number = Math.random): string {
  const phrases = PHRASES_BY_LANGUAGE[language];
  const bag = bags[language];

  if (bag.indexes.length === 0) {
    shuffleInto(bag.indexes, phrases.length, random);
    if (bag.indexes.length > 1 && bag.indexes[bag.indexes.length - 1] === bag.lastIndex) {
      const index = Math.floor(random() * (bag.indexes.length - 1));
      [bag.indexes[bag.indexes.length - 1], bag.indexes[index]] = [
        bag.indexes[index],
        bag.indexes[bag.indexes.length - 1],
      ];
    }
  }
  const index = bag.indexes.pop()!;
  bag.lastIndex = index;
  return phrases[index];
}

export function randomPhrase(
  language: Language = "en",
  exclude?: string,
  random: () => number = Math.random,
): string {
  const phrases = PHRASES_BY_LANGUAGE[language];
  if (phrases.length === 1) return phrases[0];
  let phrase = phrases[Math.floor(random() * phrases.length)];
  if (phrase === exclude) phrase = phrases[(phrases.indexOf(phrase) + 1) % phrases.length];
  return phrase;
}
