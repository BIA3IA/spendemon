import { getCopy } from "../shared/i18n";
import type { ExtensionSettings } from "../shared/types";
import { nextPhrase, randomPhrase } from "./phrases";

export interface OverlayRequest {
  message: string;
  settings: ExtensionSettings;
  delay: number;
  onContinue(): void;
  onDefer(): void;
  onCancel(): void;
}

const TOAST_MS = 6000;
const WHISPER_INTERVAL_MS = 4200;
const WHISPER_FADE_MS = 180;

/** Tiny hyperscript helper — builds DOM without innerHTML (AMO-safe). */
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean> = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false) continue;
    if (key === "class") node.className = value as string;
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children);
  return node;
}

export class OverlayManager {
  private host?: HTMLElement;
  private root?: ShadowRoot;

  /** Small transient notice in the corner. */
  showToast(message: string): void {
    this.remove();
    const root = this.mount();
    const card = el("div", { class: "toast", role: "status" }, [
      el("span", { class: "toast-eye", "aria-hidden": true }),
      el("span", { class: "toast-text" }, [`Spendemon — ${message}`]),
    ]);
    root.append(card);
    requestAnimationFrame(() => card.classList.add("in"));
    window.setTimeout(() => this.remove(), TOAST_MS);
  }

  /** The blocking reflection dialog with the Yes/No question and the timer. */
  show(request: OverlayRequest): void {
    this.remove();
    const root = this.mount();
    const animate =
      request.settings.enableAnimations &&
      !request.settings.reducedMotion &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const copy = getCopy(request.settings.language).overlay;

    const title = el("h1", { id: "sg-title" });
    const messageField = el("p", { class: "message", id: "sg-message" });
    const countdown = el("p", { class: "countdown", "aria-live": "polite" });
    const answerNote = el("p", { class: "answer-note", "aria-live": "polite" });
    const yesButton = el("button", { class: "answer yes", type: "button" }, [copy.yes]);
    const noButton = el("button", { class: "answer no", type: "button" }, [copy.no]);
    const cancelButton = el("button", { class: "cancel", type: "button" }, [copy.cancel]);
    const deferButton = el("button", { class: "defer", type: "button" }, [copy.defer]);
    const continueButton = el("button", { class: "continue", type: "button", disabled: true }, [
      copy.continue,
    ]);
    const closeButton = el("button", { class: "close", type: "button", "aria-label": copy.close }, [
      "×",
    ]);

    const modal = el(
      "div",
      {
        class: "modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "sg-title",
        "aria-describedby": "sg-message",
      },
      [
        ...(request.settings.enableMascot
          ? [
              el("div", { class: "eyes", "aria-hidden": true }, [
                el("span", { class: "eye" }),
                el("span", { class: "eye" }),
              ]),
            ]
          : []),
        el("p", { class: "brand" }, ["SPENDEMON ", el("span", {}, [copy.watching])]),
        title,
        messageField,
        el("div", { class: "decision" }, [
          el("p", { class: "question" }, [copy.question]),
          el(
            "div",
            { class: "reflection-actions", role: "group", "aria-label": copy.answerGroup },
            [yesButton, noButton],
          ),
        ]),
        answerNote,
        countdown,
        el("div", { class: "actions" }, [cancelButton, deferButton, continueButton]),
        closeButton,
      ],
    );
    root.append(
      el("section", { class: `veil ${animate ? "alive" : "still"}`, role: "presentation" }, [
        modal,
      ]),
    );

    title.textContent = nextPhrase(request.settings.language);
    messageField.textContent = request.message;

    let answer: "yes" | "no" | undefined;
    let seconds = request.delay;
    let elapsed = seconds === 0;

    const render = () => {
      countdown.textContent = elapsed ? copy.unlocked : copy.countdown(seconds);
      yesButton.classList.toggle("selected", answer === "yes");
      noButton.classList.toggle("selected", answer === "no");
      answerNote.textContent =
        answer === "no" ? copy.answerNo : answer === "yes" ? copy.answerYes : copy.answerPrompt;
      continueButton.hidden = answer === "no";
      continueButton.disabled = answer !== "yes" || !elapsed;
    };
    render();

    const timer = window.setInterval(() => {
      seconds--;
      if (seconds <= 0) {
        elapsed = true;
        window.clearInterval(timer);
      }
      render();
    }, 1000);

    // While open, drift through the phrase repertoire.
    const whisperTimer = animate
      ? window.setInterval(() => {
          const next = randomPhrase(
            request.settings.language,
            messageField.textContent || undefined,
          );
          messageField.classList.add("changing");
          window.setTimeout(() => {
            messageField.textContent = next;
            messageField.classList.remove("changing");
          }, WHISPER_FADE_MS);
        }, WHISPER_INTERVAL_MS)
      : undefined;

    const close = () => {
      window.clearInterval(timer);
      if (whisperTimer !== undefined) window.clearInterval(whisperTimer);
      this.remove();
    };

    yesButton.onclick = () => {
      answer = "yes";
      render();
    };
    noButton.onclick = () => {
      answer = "no";
      render();
    };
    cancelButton.onclick = () => {
      close();
      request.onCancel();
    };
    closeButton.onclick = () => {
      close();
      request.onCancel();
    };
    deferButton.onclick = () => {
      close();
      request.onDefer();
    };
    continueButton.onclick = () => {
      if (continueButton.disabled) return;
      close();
      request.onContinue();
    };

    // Trap focus within the dialog and allow Escape to cancel.
    const focusables = () => [...root.querySelectorAll<HTMLElement>("button:not([disabled])")];
    root.addEventListener("keydown", (rawEvent) => {
      const event = rawEvent as KeyboardEvent;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        request.onCancel();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      const index = items.indexOf(root.activeElement as HTMLElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (!event.shiftKey && index === items.length - 1) {
        event.preventDefault();
        items[0]?.focus();
      }
    });

    window.setTimeout(() => yesButton.focus(), 0);
  }

  remove(): void {
    this.host?.remove();
    this.host = undefined;
    this.root = undefined;
  }

  /** Mount a fresh closed shadow root with our styles, and return it. */
  private mount(): ShadowRoot {
    const host = document.createElement("div");
    host.setAttribute("data-spendemon-root", "true");
    document.documentElement.append(host);
    this.host = host;
    this.root = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = CSS;
    this.root.append(style);
    return this.root;
  }
}

const CSS = `:host{all:initial}.veil{position:fixed;z-index:2147483647;inset:0;display:grid;place-items:center;padding:18px;background:rgba(9,4,18,.78);backdrop-filter:blur(3px);font:16px/1.45 system-ui,sans-serif;color:#f8efff}.modal{box-sizing:border-box;position:relative;display:flex;flex-direction:column;gap:14px;width:min(620px,100%);max-height:calc(100vh - 36px);overflow:auto;border:1px solid #ae79ff;border-radius:25px;padding:30px;background:linear-gradient(135deg,#1c0d32,#0d0717);box-shadow:0 24px 90px #000,0 0 36px #6e36c9}.eyes{display:flex;justify-content:center;gap:18px;height:38px}.eye{position:relative;width:28px;height:22px;border:2px solid #d5a5ff;border-radius:50% 50% 46% 46%;background:#2b0d44;box-shadow:0 0 14px #a94dff}.eye::before{content:"";position:absolute;left:7px;top:3px;width:10px;height:14px;border-radius:50%;background:#f2c7ff;box-shadow:0 0 8px #fff}.eye::after{content:"";position:absolute;left:10px;top:6px;width:4px;height:7px;border-radius:50%;background:#180322}.brand{margin:0;color:#d8baff;font-weight:700;letter-spacing:.16em;font-size:12px}.brand span{opacity:.7;font-weight:400;letter-spacing:0}h1{margin:0;font-size:25px;line-height:1.12}.message{min-height:52px;margin:0;font-size:18px;white-space:pre-line;color:#e5d5ff;transition:opacity .18s ease,transform .18s ease}.message.changing{opacity:0;transform:translateY(-4px)}.decision{display:flex;align-items:center;justify-content:space-between;gap:16px}.question{margin:0;color:#f5e8ff;font-weight:750}.reflection-actions{display:flex;flex:0 0 auto;gap:7px}.answer{min-width:62px;padding:8px 12px}.answer.selected.yes{background:#4b2675;border-color:#dfc3ff;box-shadow:0 0 0 2px #8c56c9}.answer.selected.no{background:#4b1433;border-color:#ff9ac9;box-shadow:0 0 0 2px #a53268}.answer-note{min-height:22px;margin:0;color:#d9c0ed;font-size:14px}.countdown{min-height:23px;margin:0;color:#e6c7ff;font-weight:650}.actions{display:flex;flex-wrap:wrap;gap:8px}button{border:1px solid #a779df;border-radius:10px;padding:10px 13px;background:#291143;color:#fff;font:inherit;font-weight:700;cursor:pointer;transition:transform .16s ease,background .16s ease,border-color .16s ease}button:hover{background:#44216b;transform:translateY(-1px)}button:focus-visible{outline:3px solid #c997f8;outline-offset:2px}.continue{background:#8d43db}.continue:disabled{opacity:.45;cursor:not-allowed;transform:none}.cancel{background:transparent}.close{position:absolute;right:14px;top:14px;border:0;padding:3px 8px;font-size:24px}.toast{position:fixed;z-index:2147483647;right:18px;bottom:18px;display:flex;align-items:center;gap:11px;max-width:340px;border:1px solid #a574df;border-radius:16px;padding:14px 17px;background:#190d2b;color:#faf4ff;box-shadow:0 8px 30px #000;font:15px/1.4 system-ui,sans-serif;opacity:0;transform:translateY(10px);transition:opacity .22s ease,transform .22s ease}.toast.in{opacity:1;transform:none}.toast-eye{flex:0 0 auto;position:relative;width:22px;height:17px;border:2px solid #d5a5ff;border-radius:50% 50% 46% 46%;background:#2b0d44;box-shadow:0 0 10px #a94dff}.toast-eye::before{content:"";position:absolute;left:5px;top:2px;width:8px;height:11px;border-radius:50%;background:#f2c7ff}.alive{animation:veil-pulse 5s ease-in-out infinite}.alive .modal{animation:modal-drift 4.5s ease-in-out infinite}.alive .eye:first-child{animation:eye-look-left 3.8s ease-in-out infinite}.alive .eye:last-child{animation:eye-blink 5.6s ease-in-out infinite}.alive h1{animation:title-flicker 7s steps(1,end) infinite}@keyframes veil-pulse{50%{background:rgba(20,7,36,.84)}}@keyframes modal-drift{50%{transform:translateY(-4px)}}@keyframes eye-look-left{30%,55%{transform:translateX(-4px) rotate(-5deg)}70%{transform:translateX(3px) rotate(4deg)}}@keyframes eye-blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.12)}}@keyframes title-flicker{0%,93%,100%{text-shadow:none}94%{text-shadow:2px 0 #d4a3ff,-2px 0 #7f2ec0}96%{text-shadow:none}}@media(max-width:520px){.modal{padding:24px}.decision{align-items:flex-start;flex-direction:column}.reflection-actions{width:100%}.answer{flex:1}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}`;
