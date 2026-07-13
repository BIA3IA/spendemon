import { formatMoney } from "../shared/currency";
import type { ExtensionSettings, ProductInfo, TriggerType } from "../shared/types";

export interface OverlayRequest { trigger: TriggerType; message: string; product: ProductInfo; settings: ExtensionSettings; delay: number; onContinue(reason?: string): void; onDefer(reason?: string): void; onCancel(): void }

const WHISPERS = [
  "C’è ancora tempo per fingere che questa scheda non sia mai esistita.",
  "Il carrello non ha fretta. Sa che tornerai.",
  "Da qualche parte, una mensola si prepara a ricevere un altro oggetto.",
  "Il bottone aspetta. È sorprendentemente paziente.",
  "Il tuo budget non ha detto di sì. Ha solo smesso di parlare.",
  "Domani questa pagina avrà un’aria diversa. Tu pure."
];

export class OverlayManager {
  private host?: HTMLElement;
  private root?: ShadowRoot;
  private dismiss?: () => void;
  showToast(message: string): void {
    this.remove(); const host = this.mount(); const card = document.createElement("div"); card.className = "toast"; card.setAttribute("role", "status"); card.textContent = `◉ Spendemon — ${message}`; this.root!.append(card); window.setTimeout(() => this.remove(), 6000);
  }
  show(request: OverlayRequest): void {
    this.remove(); const host = this.mount(); const root = this.root!;
    const animate = request.settings.enableAnimations && !request.settings.reducedMotion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const title = request.settings.severity >= 4
      ? request.trigger === "payment" ? "Il pulsante finale conosce il tuo nome." : "Il checkout ha iniziato a respirare."
      : "Il carrello si è voltato verso di te.";
    const knownPrice = Boolean(request.product.price && request.product.price.confidence >= .7);
    const details = [
      request.product.name ? '<div><dt>Oggetto</dt><dd class="product"></dd></div>' : "",
      knownPrice ? '<div><dt>Prezzo rilevato</dt><dd class="price"></dd></div>' : "",
    ].filter(Boolean).join("");
    const content = document.createElement("div");
    content.innerHTML = `<section class="veil ${animate ? "alive" : "still"}" role="presentation"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="sg-title" aria-describedby="sg-message">
      <div class="eyes" aria-hidden="true"><span class="eye"></span><span class="eye"></span></div><p class="brand">SPENDEMON <span>sta osservando</span></p><h1 id="sg-title"></h1>
      <p class="message" id="sg-message"></p>${details ? `<dl>${details}</dl>` : ""}
      <div class="decision"><p class="question">Pensaci bene. Lo compreresti anche domani?</p><div class="reflection-actions" role="group" aria-label="Risposta alla domanda"><button class="answer yes" type="button">Sì</button><button class="answer no" type="button">No</button></div></div><p class="answer-note" aria-live="polite"></p>
      <p class="countdown" aria-live="polite"></p><div class="actions"><button class="cancel">Annulla acquisto</button><button class="defer">Metti in quarantena</button><button class="continue" disabled>Continua comunque</button></div><button class="close" aria-label="Chiudi la finestra">×</button>
    </div></section>`;
    root.append(content);
    root.querySelector("#sg-title")!.textContent = title;
    const messageField = root.querySelector<HTMLElement>(".message")!;
    messageField.textContent = request.message;
    const productField = root.querySelector(".product");
    if (productField) productField.textContent = request.product.name || "";
    const priceField = root.querySelector(".price");
    if (priceField && knownPrice) priceField.textContent = formatMoney(request.product.price?.amount, request.product.price?.currency || request.settings.currency);
    const continueButton = root.querySelector<HTMLButtonElement>(".continue")!;
    const remaining = root.querySelector<HTMLElement>(".countdown")!;
    const yesButton = root.querySelector<HTMLButtonElement>(".answer.yes")!;
    const noButton = root.querySelector<HTMLButtonElement>(".answer.no")!;
    const answerNote = root.querySelector<HTMLElement>(".answer-note")!;
    let answer: "yes" | "no" | undefined;
    let seconds = request.delay; let elapsed = seconds === 0;
    const update = () => {
      remaining.textContent = elapsed ? "Il sigillo è scaduto. La scelta è di nuovo tua." : `Il pulsante si sblocca tra ${seconds} secondi.`;
      yesButton.classList.toggle("selected", answer === "yes"); noButton.classList.toggle("selected", answer === "no");
      answerNote.textContent = answer === "no" ? "Allora niente scorciatoie. Puoi annullare o metterlo in quarantena." : answer === "yes" ? "Bene. Ora dimostralo al timer." : "Rispondi prima di decidere.";
      continueButton.hidden = answer === "no";
      continueButton.disabled = answer !== "yes" || !elapsed;
    };
    update(); const timer = window.setInterval(() => { seconds--; if (seconds <= 0) { elapsed = true; window.clearInterval(timer); } update(); }, 1000);
    yesButton.onclick = () => { answer = "yes"; update(); };
    noButton.onclick = () => { answer = "no"; update(); };
    let whisperIndex = 0;
    const whisperTimer = animate ? window.setInterval(() => {
      whisperIndex = (whisperIndex + 1) % WHISPERS.length;
      messageField.classList.add("changing");
      window.setTimeout(() => { messageField.textContent = WHISPERS[whisperIndex]; messageField.classList.remove("changing"); }, 180);
    }, 4200) : undefined;
    const close = () => { window.clearInterval(timer); if (whisperTimer !== undefined) window.clearInterval(whisperTimer); this.remove(); };
    root.querySelector<HTMLButtonElement>(".cancel")!.onclick = () => { close(); request.onCancel(); };
    root.querySelector<HTMLButtonElement>(".close")!.onclick = () => { close(); request.onCancel(); };
    root.querySelector<HTMLButtonElement>(".defer")!.onclick = () => { close(); request.onDefer(); };
    continueButton.onclick = () => { if (continueButton.disabled) return; close(); request.onContinue(); };
    const focusables = () => [...root.querySelectorAll<HTMLElement>('button:not([disabled])')];
    root.addEventListener("keydown", (rawEvent) => { const event = rawEvent as KeyboardEvent; if (event.key === "Escape") { event.preventDefault(); close(); request.onCancel(); } if (event.key === "Tab") { const items = focusables(); const index = items.indexOf(root.activeElement as HTMLElement); if (event.shiftKey && index <= 0) { event.preventDefault(); items.at(-1)?.focus(); } else if (!event.shiftKey && index === items.length - 1) { event.preventDefault(); items[0]?.focus(); } } });
    window.setTimeout(() => yesButton.focus(), 0); this.dismiss = close;
  }
  remove(): void { this.dismiss = undefined; this.host?.remove(); this.host = undefined; this.root = undefined; }
  private mount(): HTMLElement { const host = document.createElement("div"); host.setAttribute("data-spendemon-root", "true"); document.documentElement.append(host); this.host = host; this.root = host.attachShadow({ mode: "closed" }); const style = document.createElement("style"); style.textContent = CSS; this.root.append(style); return host; }
}

const CSS = `:host{all:initial}.veil{position:fixed;z-index:2147483647;inset:0;display:grid;place-items:center;padding:18px;background:rgba(9,4,18,.78);font:16px/1.45 system-ui,sans-serif;color:#f8efff}.modal{box-sizing:border-box;position:relative;width:min(620px,100%);max-height:calc(100vh - 36px);overflow:auto;border:1px solid #ae79ff;border-radius:25px;padding:30px;background:linear-gradient(135deg,#1c0d32,#0d0717);box-shadow:0 24px 90px #000,0 0 36px #6e36c9}.eyes{display:flex;justify-content:center;gap:18px;height:38px;margin-bottom:2px}.eye{position:relative;width:28px;height:22px;border:2px solid #d5a5ff;border-radius:50% 50% 46% 46%;background:#2b0d44;box-shadow:0 0 14px #a94dff}.eye::before{content:"";position:absolute;left:7px;top:3px;width:10px;height:14px;border-radius:50%;background:#f2c7ff;box-shadow:0 0 8px #fff}.eye::after{content:"";position:absolute;left:10px;top:6px;width:4px;height:7px;border-radius:50%;background:#180322}.brand{margin:5px 0;color:#d8baff;font-weight:700;letter-spacing:.16em;font-size:12px}.brand span{opacity:.7;font-weight:400;letter-spacing:0}h1{margin:0 0 12px;font-size:25px;line-height:1.12}.message{min-height:52px;margin:0 0 12px;font-size:18px;white-space:pre-line;color:#e5d5ff;transition:opacity .18s ease,transform .18s ease}.message.changing{opacity:0;transform:translateY(-4px)}dl{display:grid;gap:7px;padding:13px 0;border-block:1px solid #58357c}dl div{display:flex;justify-content:space-between;gap:20px}dt{color:#baa4d5}dd{margin:0;text-align:right;font-weight:700}.decision{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:12px;padding:12px 0;border-top:1px solid #58357c}.question{margin:0;color:#f5e8ff;font-weight:750}.reflection-actions{display:flex;flex:0 0 auto;gap:7px}.answer{min-width:62px;padding:8px 12px}.answer.selected.yes{background:#4b2675;border-color:#dfc3ff;box-shadow:0 0 0 2px #8c56c9}.answer.selected.no{background:#4b1433;border-color:#ff9ac9;box-shadow:0 0 0 2px #a53268}.answer-note{min-height:22px;margin:0 0 10px;color:#d9c0ed;font-size:14px}.countdown{min-height:23px;margin:10px 0;color:#e6c7ff;font-weight:650}.actions{display:flex;flex-wrap:wrap;gap:8px}button{border:1px solid #a779df;border-radius:10px;padding:10px 13px;background:#291143;color:#fff;font:inherit;font-weight:700;cursor:pointer;transition:transform .16s ease,background .16s ease,border-color .16s ease}button:hover{background:#44216b;transform:translateY(-1px)}button:focus-visible{outline:3px solid #c997f8;outline-offset:2px}.continue{background:#8d43db}.continue:disabled{opacity:.45;cursor:not-allowed;transform:none}.cancel{background:transparent}.close{position:absolute;right:14px;top:14px;border:0;padding:3px 8px;font-size:24px}.toast{position:fixed;z-index:2147483647;right:18px;bottom:18px;max-width:330px;border:1px solid #a574df;border-radius:16px;padding:14px 17px;background:#190d2b;color:#faf4ff;box-shadow:0 8px 30px #000;font:15px/1.4 system-ui,sans-serif}.alive{animation:veil-pulse 5s ease-in-out infinite}.alive .modal{animation:modal-drift 4.5s ease-in-out infinite}.alive .eye:first-child{animation:eye-look-left 3.8s ease-in-out infinite}.alive .eye:last-child{animation:eye-blink 5.6s ease-in-out infinite}.alive h1{animation:title-flicker 7s steps(1,end) infinite}@keyframes veil-pulse{50%{background:rgba(20,7,36,.84)}}@keyframes modal-drift{50%{transform:translateY(-4px)}}@keyframes eye-look-left{30%,55%{transform:translateX(-4px) rotate(-5deg)}70%{transform:translateX(3px) rotate(4deg)}}@keyframes eye-blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.12)}}@keyframes title-flicker{0%,93%,100%{text-shadow:none}94%{text-shadow:2px 0 #d4a3ff,-2px 0 #7f2ec0}96%{text-shadow:none}}@media(max-width:520px){.modal{padding:24px}.decision{align-items:flex-start;flex-direction:column}.reflection-actions{width:100%}.answer{flex:1}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}`;
