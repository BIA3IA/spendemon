import type { AttemptAction, Language } from "./types";

type UiCopy = {
  languageLabel: string;
  languageNames: Record<Language, string>;
  popup: {
    watching: string;
    sleeping: string;
    description: string;
    avoided: string;
    quarantined: string;
    deferred: string;
    overrides: string;
    pause: string;
    resume: string;
    currentSite: string;
    activeOnPage: string;
    notConnected: string;
    resumeSite: string;
    ignoreSite: string;
    settings: string;
    archive: string;
  };
  options: {
    title: string;
    localConfiguration: string;
    privacyNote: string;
    pauseTitle: string;
    pauseDescription: string;
    delayLabel: string;
    delayNote: string;
    appearanceTitle: string;
    mascot: string;
    animations: string;
    reducedMotion: string;
    ignoredSitesTitle: string;
    noIgnoredSites: string;
    reactivate: string;
    statisticsTitle: string;
    resetProgress: string;
    resetNote: string;
    save: string;
    saved: string;
    deleteData: string;
    confirmReset: string;
    confirmDelete: string;
  };
  dashboard: {
    loading: string;
    archive: string;
    title: string;
    trendTitle: string;
    trendDescription: string;
    trendLabel: string;
    waitingTitle: string;
    unidentifiedItem: string;
    unlocked: string;
    unlockedUntil: string;
    openProduct: string;
    markPurchased: string;
    dismiss: string;
    noWaiting: string;
    historyTitle: string;
    noHistory: string;
    actions: Record<AttemptAction, string>;
  };
  overlay: {
    watching: string;
    question: string;
    yes: string;
    no: string;
    cancel: string;
    defer: string;
    continue: string;
    close: string;
    answerGroup: string;
    countdown: (seconds: number) => string;
    unlocked: string;
    answerYes: string;
    answerNo: string;
    answerPrompt: string;
  };
  content: {
    fallbackMessage: string;
    deferredToast: string;
    avoidedToast: string;
  };
};

const COPY: Record<Language, UiCopy> = {
  en: {
    languageLabel: "Language",
    languageNames: { en: "English", it: "Italiano" },
    popup: {
      watching: "It is watching you.",
      sleeping: "It is sleeping.",
      description: "A local guardian against questionable decisions.",
      avoided: "Purchases avoided",
      quarantined: "In quarantine",
      deferred: "Deferred",
      overrides: "Overrides",
      pause: "Pause guardian",
      resume: "Resume guardian",
      currentSite: "Current site",
      activeOnPage: "● Guardian active on this page",
      notConnected: "● Not connected. Reload this page.",
      resumeSite: "Resume on this site",
      ignoreSite: "Ignore this site",
      settings: "Settings",
      archive: "Archive",
    },
    options: {
      title: "Guardian settings",
      localConfiguration: "LOCAL CONFIGURATION",
      privacyNote: "Everything stays in your browser. No telemetry, backend, or payment data.",
      pauseTitle: "The pause",
      pauseDescription:
        "The one thing you can adjust. Spendemon does not negotiate with checkout; it only changes how long you pause before the button unlocks.",
      delayLabel: "Base timer (seconds)",
      delayNote: "The pause automatically doubles late at night.",
      appearanceTitle: "Appearance and accessibility",
      mascot: "Show the creature (eyes) in the overlay",
      animations: "Enable animations",
      reducedMotion: "Reduce motion",
      ignoredSitesTitle: "Ignored sites",
      noIgnoredSites: "No ignored sites. You can pause one from the popup.",
      reactivate: "Reactivate",
      statisticsTitle: "Local statistics",
      resetProgress: "Reset purchases and statistics",
      resetNote: "Resets all counts, history, and quarantine. Your settings are left untouched.",
      save: "Save settings",
      saved: "Saved locally.",
      deleteData: "Delete all data",
      confirmReset: "Reset all purchases and statistics? Your settings will remain unchanged.",
      confirmDelete: "Delete local settings, wishlist, and statistics?",
    },
    dashboard: {
      loading: "The corridor is loading…",
      archive: "ARCHIVE",
      title: "Decisions in quarantine",
      trendTitle: "Last 14 days",
      trendDescription: "Each column is a day of managed temptations.",
      trendLabel: "Activity over the last 14 days",
      waitingTitle: "Wishlist waiting room",
      unidentifiedItem: "Unidentified item",
      unlocked: "● The seal has expired. The choice is yours again.",
      unlockedUntil: "○ Sealed until",
      openProduct: "Open product",
      markPurchased: "Mark as purchased",
      dismiss: "I do not want it anymore",
      noWaiting: "Nothing is waiting. For now, the cart does not own you.",
      historyTitle: "Recent history",
      noHistory: "No traces yet.",
      actions: {
        viewed: "viewed",
        added_to_cart: "added to cart",
        checkout_started: "checkout started",
        payment_attempted: "payment attempted",
        continued: "continued",
        deferred: "quarantined",
        avoided: "avoided",
      },
    },
    overlay: {
      watching: "is watching",
      question: "Think carefully. Would you still want it tomorrow?",
      yes: "Yes",
      no: "No",
      cancel: "Cancel purchase",
      defer: "Put in quarantine",
      continue: "Continue anyway",
      close: "Close dialog",
      answerGroup: "Answer to the question",
      countdown: (seconds) => `The button unlocks in ${seconds} seconds.`,
      unlocked: "The seal has expired. The choice is yours again.",
      answerYes: "Good. Now prove it to the timer.",
      answerNo: "Then no shortcuts. You can cancel or put it in quarantine.",
      answerPrompt: "Answer before deciding.",
    },
    content: {
      fallbackMessage: "Spendemon has turned toward you.",
      deferredToast: "The item is in quarantine. The seal will not expire just yet.",
      avoidedToast: "Purchase avoided. The room can breathe again.",
    },
  },
  it: {
    languageLabel: "Lingua",
    languageNames: { en: "English", it: "Italiano" },
    popup: {
      watching: "Ti sta osservando.",
      sleeping: "Sta dormendo.",
      description: "Un guardiano locale contro le decisioni discutibili.",
      avoided: "Acquisti evitati",
      quarantined: "In quarantena",
      deferred: "Rinviati",
      overrides: "Override",
      pause: "Metti in pausa",
      resume: "Riattiva",
      currentSite: "Sito attuale",
      activeOnPage: "● Guardiano attivo su questa pagina",
      notConnected: "● Non collegato. Ricarica la pagina.",
      resumeSite: "Riattiva su questo sito",
      ignoreSite: "Ignora questo sito",
      settings: "Impostazioni",
      archive: "Archivio",
    },
    options: {
      title: "Impostazioni del guardiano",
      localConfiguration: "CONFIGURAZIONE LOCALE",
      privacyNote:
        "Ogni dato resta nel browser. Nessuna telemetria, nessun backend, nessun dato di pagamento.",
      pauseTitle: "La pausa",
      pauseDescription:
        "L’unica cosa da regolare. Spendemon non negozia con il checkout: cambia solo quanto dura il respiro prima di sbloccare il pulsante.",
      delayLabel: "Timer base (secondi)",
      delayNote: "A tarda notte la pausa raddoppia automaticamente.",
      appearanceTitle: "Aspetto e accessibilità",
      mascot: "Mostra la creatura (occhi) nell’overlay",
      animations: "Abilita animazioni",
      reducedMotion: "Riduci movimento",
      ignoredSitesTitle: "Siti ignorati",
      noIgnoredSites: "Nessun sito ignorato. Puoi metterne in pausa uno dal popup.",
      reactivate: "Riattiva",
      statisticsTitle: "Statistiche locali",
      resetProgress: "Azzera acquisti e statistiche",
      resetNote:
        "Azzera tutti i conteggi, la cronologia e la quarantena. Le impostazioni non vengono toccate.",
      save: "Salva impostazioni",
      saved: "Salvato localmente.",
      deleteData: "Cancella tutti i dati",
      confirmReset:
        "Azzerare tutti gli acquisti e tutte le statistiche? Le impostazioni restano invariate.",
      confirmDelete: "Eliminare impostazioni, wishlist e statistiche locali?",
    },
    dashboard: {
      loading: "Il corridoio sta caricando…",
      archive: "ARCHIVIO",
      title: "Decisioni messe in quarantena",
      trendTitle: "Ultimi 14 giorni",
      trendDescription: "Ogni colonna è una giornata di tentazioni gestite.",
      trendLabel: "Andamento degli ultimi 14 giorni",
      waitingTitle: "Wishlist in attesa",
      unidentifiedItem: "Oggetto non identificato",
      unlocked: "● Il sigillo è scaduto. La scelta è di nuovo tua.",
      unlockedUntil: "○ Sigillo fino al",
      openProduct: "Riapri prodotto",
      markPurchased: "Segna acquistato",
      dismiss: "Non lo voglio più",
      noWaiting: "Nessun oggetto in attesa. Per ora il carrello non ti possiede.",
      historyTitle: "Cronologia sintetica",
      noHistory: "Ancora nessuna traccia.",
      actions: {
        viewed: "guardato",
        added_to_cart: "nel carrello",
        checkout_started: "checkout",
        payment_attempted: "pagamento",
        continued: "continuato",
        deferred: "in quarantena",
        avoided: "evitato",
      },
    },
    overlay: {
      watching: "sta osservando",
      question: "Pensaci bene. Lo vorresti anche domani?",
      yes: "Sì",
      no: "No",
      cancel: "Annulla acquisto",
      defer: "Metti in quarantena",
      continue: "Continua comunque",
      close: "Chiudi la finestra",
      answerGroup: "Risposta alla domanda",
      countdown: (seconds) => `Il pulsante si sblocca tra ${seconds} secondi.`,
      unlocked: "Il sigillo è scaduto. La scelta è di nuovo tua.",
      answerYes: "Bene. Ora dimostralo al timer.",
      answerNo: "Allora niente scorciatoie. Puoi annullare o metterlo in quarantena.",
      answerPrompt: "Rispondi prima di decidere.",
    },
    content: {
      fallbackMessage: "Spendemon si è voltato verso di te.",
      deferredToast: "L’oggetto è in quarantena. Il sigillo non scade subito.",
      avoidedToast: "Acquisto evitato. La stanza ha ripreso a respirare.",
    },
  },
};

export function getCopy(language: Language): UiCopy {
  return COPY[language];
}
