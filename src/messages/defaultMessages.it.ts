import type { GuardianMessage, MessageTone, TriggerType } from "../shared/types";

const m = (
  id: string,
  trigger: TriggerType,
  text: string,
  tone: MessageTone = "weird",
): GuardianMessage => ({
  id,
  trigger,
  text,
  tone,
  minSeverity: 1,
  maxSeverity: 4,
  cooldownMinutes: 20,
  weight: 1,
});

export const defaultMessagesIt: GuardianMessage[] = [
  // product_view
  m("view-1", "product_view", "Ti ho vista.", "subtle"),
  m("view-2", "product_view", "Guardare non costa niente. Di solito è così che comincia."),
  m("view-3", "product_view", "L’oggetto non sa ancora che lo desideri. Manteniamo così le cose."),
  m(
    "view-4",
    "product_view",
    "Hai aperto la scheda. Il rituale non è ancora irreversibile.",
    "ominous",
  ),
  m(
    "view-5",
    "product_view",
    "Una scheda in più. La stanza si è raffreddata di un grado.",
    "horror_cute",
  ),
  m(
    "view-6",
    "product_view",
    "Respira. L’oggetto sarà ancora qui domani. Tu, con più chiarezza.",
    "subtle",
  ),
  m("view-7", "product_view", "Bella pagina. Peccato che la stia guardando anche io.", "meta"),
  // add_to_cart
  m(
    "cart-1",
    "add_to_cart",
    "“È solo una cosa” è come iniziano quasi tutte le infestazioni.",
    "sarcastic",
  ),
  m(
    "cart-2",
    "add_to_cart",
    "Il prodotto è entrato nel carrello. Anche il carrello ha preso nota di te.",
  ),
  m("cart-3", "add_to_cart", "L’oggetto ora crede di avere una possibilità."),
  m("cart-4", "add_to_cart", "Hai aggiunto qualcosa. La stanza ha perso un grado.", "horror_cute"),
  m("cart-5", "add_to_cart", "Aggiunto. Il desiderio e il bisogno stanno litigando di là.", "meta"),
  m(
    "cart-6",
    "add_to_cart",
    "Nel carrello. Ricordati chi ha deciso: tu o l’algoritmo dei suggeriti?",
    "sarcastic",
  ),
  // cart_open
  m("open-1", "cart_open", "Il carrello è pieno. Curiosamente, continua ad avere fame."),
  m("open-2", "cart_open", "Tutto quadra. È questo il problema.", "ominous"),
  m("open-3", "cart_open", "Il carrello contiene decisioni non ancora difendibili."),
  m(
    "open-4",
    "cart_open",
    "Guarda bene la lista. Quante di queste cose esistevano nella tua testa un’ora fa?",
    "meta",
  ),
  // checkout
  m("checkout-1", "checkout", "Ah. Quindi hai scelto il rituale completo.", "ominous"),
  m("checkout-2", "checkout", "Il pulsante dice “Continua”. Non specifica verso cosa."),
  m(
    "checkout-3",
    "checkout",
    "C’è ancora tempo per fingere che questa scheda non sia mai esistita.",
  ),
  m(
    "checkout-4",
    "checkout",
    "Il checkout ha iniziato a respirare. Lento. Paziente.",
    "horror_cute",
  ),
  // payment
  m(
    "payment-1",
    "payment",
    "Ultima domanda: vuoi possedere l’oggetto, o vuoi solo essere posseduta dal processo d’acquisto?",
    "ominous",
  ),
  m("payment-2", "payment", "Il pagamento è pronto. Anche il pentimento."),
  m(
    "payment-3",
    "payment",
    "Non è un’offerta a tempo. È il tempo che ti offre un’ultima possibilità.",
    "meta",
  ),
  m(
    "payment-4",
    "payment",
    "Questo è l’ultimo pulsante. Stranamente, ha il tuo nome.",
    "horror_cute",
  ),
  // repeat_visit
  m("repeat-1", "repeat_visit", "Sei tornata. Anche {{productName}}.", "ominous"),
  m(
    "repeat-2",
    "repeat_visit",
    "Ancora questa scheda. Ora il prodotto pensa che sia una relazione.",
    "horror_cute",
  ),
  m(
    "repeat-3",
    "repeat_visit",
    "Torni sempre qui. Forse la cosa che cerchi non è in vendita.",
    "meta",
  ),
  // late_night
  m(
    "late-1",
    "late_night",
    "Sono le {{hour}}. Il browser è sveglio. Il tuo giudizio forse no.",
    "sarcastic",
  ),
  m("late-2", "late_night", "Gli acquisti notturni maturano male alla luce del giorno.", "ominous"),
  m(
    "late-3",
    "late_night",
    "A quest’ora comprano solo l’insonnia e la noia. Con quale delle due sei?",
    "meta",
  ),
  // override
  m(
    "override-1",
    "override",
    "Hai premuto “Continua comunque”. Il “comunque” era la parte importante.",
    "meta",
  ),
  m("override-2", "override", "Hai chiuso la finestra. Non me.", "ominous"),
  // purchase_avoided
  m(
    "saved-1",
    "purchase_avoided",
    "L’oggetto è tornato nel nulla da cui era emerso.",
    "horror_cute",
  ),
  m(
    "saved-2",
    "purchase_avoided",
    "Hai scelto di non scegliere adesso. È comunque una scelta forte.",
    "subtle",
  ),
];
