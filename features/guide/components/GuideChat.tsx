"use client";

/**
 * Le Curateur : la discussion (en-tête, messages, réponses rapides, saisie), affichée dans le panneau de GuideWidget.
 * - Répond sur l'appareil (RAG sans LLM) ou via le serveur si NEXT_PUBLIC_GUIDE_API_URL est défini.
 * - Sous chaque réponse : 🔊 Écouter + « Sources et détails » (PDF + page, mode, appels IA).
 * - Bouton ⓘ : « Comment marche le guide ? ». Aucune question n'est enregistrée.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { API_URL, ask } from "../lib/ask";
import { useGuideData, useOnline } from "../lib/hooks";
import { addMesure, averageMs } from "../lib/mesures";
import type { Strings } from "../lib/strings";
import MuseumIcon from "./MuseumIcon";
import type { Exhibit, FaqData, FaqItem, GuideAnswer, Lang } from "../lib/types";

const VOICE_LANG: Record<Lang, string> = { fr: "fr-FR", en: "en-US", ar: "ar-SA" };

type Message = { role: "user"; text: string; at: Date } | { role: "guide"; res: GuideAnswer; at: Date };

// Les étiquettes [ex-005] / [faq-…] restent dans la réponse (traçabilité), mais on les cache à l'écran.
const sansEtiquettes = (text: string) =>
  String(text).replace(/\s*\[(?:ex-\d{3}|faq-[a-z0-9-]+-\d+|conv-\d+)\]/g, "").trim();
const heure = (date: Date, lang: Lang) => date.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
const sameQuestion = (x: string) => x.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();

/** Réponses rapides : les autres questions de la même fiche ou salle ; après une question par année, d'autres périodes. */
function followUps(res: GuideAnswer, faq: FaqData, lang: Lang, fallback: string[], years: string[]): string[] {
  if (res.methode === "chronologie") return years;
  const qs = faq.questions;
  const first = res.sources?.[0];
  if (faq.conversation?.find((c) => c.id === first)?.sujet === "au_revoir") return []; // après « au revoir », on n'insiste pas
  const item = qs.find((f) => f.id === first);
  const fiche = first?.startsWith("ex-") ? first : item?.fiche;
  let list: FaqItem[] = [];
  if (fiche) list = qs.filter((f) => f.fiche === fiche && !res.sources?.includes(f.id));
  else if (item) list = qs.filter((f) => !f.fiche && f.salle === item.salle && f.id !== item.id);
  const out = list.slice(0, 3).map((f) => f.question[lang]);
  return out.length ? out : fallback;
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const headerButton =
  "grid h-9 w-9 shrink-0 place-items-center rounded-full text-paper/80 transition hover:bg-white/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moon";

function Avatar({ online }: { online?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-night text-moon ring-1 ring-night/20"
    >
      <MuseumIcon className="h-4 w-4" />
      {online !== undefined && (
        <span
          className={`absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full ring-2 ring-night ${
            online ? "bg-emerald-400" : "bg-amber-400"
          }`}
        />
      )}
    </span>
  );
}

function Listen({ text, t, lang }: { text: string; t: Strings; lang: Lang }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!("speechSynthesis" in window)) return null;
  const toggle = () => {
    window.speechSynthesis.cancel();
    if (on) {
      setOn(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE_LANG[lang];
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    setOn(true);
    window.speechSynthesis.speak(u);
  };
  return (
    <button type="button" onClick={toggle} aria-pressed={on} className="hover:text-night hover:underline">
      {on ? t.stop : t.listen}
    </button>
  );
}

/** Sous une réponse : écouter + sources repliées (PDF et page, fiche, mode, appels IA). */
function Details({
  res,
  t,
  lang,
  exhibits,
  faq,
}: {
  res: GuideAnswer;
  t: Strings;
  lang: Lang;
  exhibits: Exhibit[];
  faq: FaqData;
}) {
  const byId = new Map<string, Exhibit | FaqItem>([...exhibits, ...faq.questions].map((e) => [e.id, e]));
  const urlOf = new Map((res.documents ?? []).map((d) => [d.id, d.url]));
  const docs = [...new Map((res.documents ?? []).map((d) => [`${d.fichier}#${d.page}`, d])).values()];
  const modes = t.modes as Record<string, string>;
  const methodes = t.methodes as Record<string, string>;
  const levels = t.confLevels as Record<string, string>;

  return (
    <div className="mt-1 flex flex-wrap items-start gap-3 ps-1 text-xs text-night/70">
      <Listen text={sansEtiquettes(res.answer)} t={t} lang={lang} />
      <details>
        <summary className="cursor-pointer select-none hover:text-night hover:underline">{t.details}</summary>
        <div className="mt-2 space-y-2 rounded-xl border border-night/10 bg-white p-3 text-night shadow-sm">
          {!!res.sources?.length && (
            <ul className="flex flex-wrap gap-2">
              {res.sources.map((id) => {
                const it = byId.get(id);
                if (!it) return null;
                return (
                  <li key={id}>
                    {"question" in it ? (
                      <span className="inline-block rounded-full bg-moon/30 px-2 py-0.5">
                        {t.faqLabel} · {it.question[lang]}
                      </span>
                    ) : (
                      <a
                        href={urlOf.get(id)}
                        target="_blank"
                        rel="noopener"
                        className="inline-block rounded-full bg-night/10 px-2 py-0.5 underline"
                      >
                        {it.titre[lang]} · {it.annee}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {docs.length > 0 && (
            <p className="flex flex-wrap items-center gap-x-2">
              <span aria-hidden="true">📄</span>
              <span className="font-semibold">{t.docs} :</span>
              {docs.map((d) => (
                <a key={d.url} href={d.url} target="_blank" rel="noopener" className="underline">
                  {d.fichier} · {t.page} {d.page}
                </a>
              ))}
            </p>
          )}
          <p>
            {modes[res.mode] ?? res.mode}
            {res.methode ? ` · ${methodes[res.methode] ?? res.methode}` : ""} · {t.conf}{" "}
            {levels[res.confiance] ?? res.confiance} · {res.temps_ms} ms · {res.llm_calls} {t.calls}
          </p>
        </div>
      </details>
    </div>
  );
}

function BotMessage({ children, time, extra }: { children: ReactNode; time: string; extra?: ReactNode }) {
  return (
    <li className="flex items-end gap-2">
      <Avatar />
      <div className="min-w-0 max-w-[85%]">
        <div className="rounded-[18px] rounded-es-md bg-white px-3.5 py-2 text-sm leading-relaxed text-night shadow-sm">
          {children}
        </div>
        {extra}
        <p className="mt-0.5 ps-1 text-[11px] text-night/70">{time}</p>
      </div>
    </li>
  );
}

function UserMessage({ text, time }: { text: string; time: string }) {
  return (
    <li className="flex justify-end">
      <div className="max-w-[85%]">
        <div className="whitespace-pre-line rounded-[18px] rounded-ee-md bg-night px-3.5 py-2 text-sm leading-relaxed text-paper">
          {text}
        </div>
        <p className="mt-0.5 pe-1 text-end text-[11px] text-night/70">{time}</p>
      </div>
    </li>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <li className="flex items-end gap-2">
      <Avatar />
      <div role="status" className="flex items-center gap-1 rounded-[18px] rounded-es-md bg-white px-4 py-3 shadow-sm">
        <span className="sr-only">{label}</span>
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            aria-hidden="true"
            className="h-2 w-2 animate-bounce rounded-full bg-night/40 motion-reduce:animate-none"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </li>
  );
}

/** Panneau ⓘ : à quoi sert le guide, quelles données, combien d'appels IA, quelles limites. */
function Info({ t, onClose }: { t: Strings; onClose: () => void }) {
  const [model, setModel] = useState<string | null | false>(API_URL ? null : false);
  const [avg] = useState(averageMs);

  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/copilote`)
      .then((r) => r.json() as Promise<{ modele?: string | null }>)
      .then((cfg) => setModel(cfg.modele ?? false))
      .catch(() => setModel(false));
  }, []);

  const tile = "rounded-xl bg-white p-2.5 text-center shadow-sm";
  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold">{t.infoTitle}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-night/20 px-3 py-1 text-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night"
        >
          {t.close}
        </button>
      </div>
      <dl className="mt-3 space-y-3 text-sm">
        {t.info.map(([titre, texte]) => (
          <div key={titre}>
            <dt className="font-semibold">{titre}</dt>
            <dd className="text-night/80">{texte}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <li className={`${tile} col-span-2`}>
          <p className="text-night/70">{t.infoModel}</p>
          <p className="font-semibold">{typeof model === "string" ? model : model === false ? t.infoNoModel : "…"}</p>
        </li>
        <li className={tile}>
          <p className="text-night/70">{t.infoDevice}</p>
          <p className="font-semibold">0 Ko</p>
        </li>
        <li className={tile}>
          <p className="text-night/70">{t.infoAvg}</p>
          <p className="font-semibold">{avg != null ? `${avg} ms` : "—"}</p>
        </li>
      </ul>
    </div>
  );
}

export default function GuideChat({
  t,
  lang,
  setLang,
  onClose,
}: {
  t: Strings;
  lang: Lang;
  setLang: (lang: Lang) => void;
  onClose: () => void;
}) {
  const { exhibits, faq, index, ready, error } = useGuideData();
  const online = useOnline();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [info, setInfo] = useState(false);
  const [debut] = useState(() => new Date());
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  useEffect(() => {
    // toujours voir le dernier message
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(question: string) {
    const text = question.trim();
    if (!text || busy || !ready) return;
    setBusy(true);
    setQ("");
    setInfo(false);
    setMessages((m) => [...m, { role: "user", text, at: new Date() }]);
    const res = await ask(index, text, lang);
    addMesure(res); // seulement le mode, le temps et les octets (panneau ⓘ), jamais la question
    setMessages((m) => [...m, { role: "guide", res, at: new Date() }]);
    setBusy(false);
    inputRef.current?.focus();
  }

  const hour = debut.getHours();
  const greeting = hour >= 5 && hour < 18 ? t.helloDay : t.helloEvening;
  const lastGuide = [...messages].reverse().find((m) => m.role === "guide");
  const dejaPosees = new Set(messages.filter((m) => m.role === "user").map((m) => sameQuestion(m.text))); // on ne repropose pas une question déjà posée
  const rapides = busy
    ? []
    : (lastGuide?.role === "guide"
        ? followUps(lastGuide.res, faq, lang, t.suggest, t.suggestYears)
        : t.suggest
      ).filter((r) => !dejaPosees.has(sameQuestion(r)));

  return (
    <>
      {/* --- en-tête : le Curateur, son état, les actions, la langue */}
      <header className="flex shrink-0 items-center gap-2 bg-night px-3 py-2.5 text-paper">
        <Avatar online={online} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold leading-tight">{t.guideName}</h2>
          <p className="truncate text-xs text-paper/70">{online ? t.online : t.offline}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMessages([]);
            setInfo(false);
          }}
          title={t.newChat}
          aria-label={t.newChat}
          className={headerButton}
        >
          <svg {...iconProps} className="h-[18px] w-[18px]">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setInfo((v) => !v)}
          title={t.infoTitle}
          aria-label={t.infoTitle}
          aria-pressed={info}
          className={`${headerButton} ${info ? "bg-white/10 text-paper" : ""}`}
        >
          <svg {...iconProps} className="h-[18px] w-[18px]">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
          </svg>
        </button>
        <label className="shrink-0">
          <span className="sr-only">{t.lang}</span>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className="rounded-lg border border-white/20 bg-night px-1.5 py-1 text-sm text-paper hover:border-white/40 focus-visible:outline-2 focus-visible:outline-moon"
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">AR</option>
          </select>
        </label>
        <button type="button" onClick={onClose} title={t.close} aria-label={t.close} className={headerButton}>
          <svg {...iconProps} className="h-[18px] w-[18px]">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </header>

      {info && <Info t={t} onClose={() => setInfo(false)} />}

      {/* --- messages */}
      <div ref={listRef} hidden={info} className="min-h-0 flex-1 overflow-y-auto">
        <ol className="space-y-3 px-3.5 py-4" aria-live="polite" aria-busy={busy}>
          <li className="text-center text-[11px] font-semibold uppercase tracking-wider text-night/70">
            {t.todayLabel} · {heure(debut, lang)}
          </li>
          <BotMessage time={heure(debut, lang)}>
            <p>{t.welcome.replace("{greeting}", greeting)}</p>
          </BotMessage>
          {error && (
            <li role="alert" className="rounded-xl bg-moon/30 px-3 py-2 text-center text-sm">
              {t.dataError}
            </li>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <UserMessage key={i} text={m.text} time={heure(m.at, lang)} />
            ) : (
              <BotMessage
                key={i}
                time={heure(m.at, lang)}
                extra={<Details res={m.res} t={t} lang={lang} exhibits={exhibits} faq={faq} />}
              >
                <p className="whitespace-pre-line">{sansEtiquettes(m.res.answer)}</p>
                {m.res.incertain && !!m.res.sources?.length && (
                  <p className="mt-1 text-sm font-semibold">⚠ {t.uncertain}</p>
                )}
              </BotMessage>
            ),
          )}
          {busy && <Typing label={t.thinking} />}
        </ol>
      </div>

      {/* --- réponses rapides + saisie */}
      <div className="shrink-0 border-t border-night/10 bg-paper px-3 pb-2.5 pt-2">
        {rapides.length > 0 && (
          <div
            className="mb-2 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label={t.tryThese}
          >
            {rapides.map((r) => (
              <button
                key={r}
                type="button"
                disabled={!ready}
                onClick={() => send(r)}
                className="shrink-0 rounded-full border border-night/20 bg-white px-3 py-1.5 text-start text-[13px] text-night transition hover:border-night/40 hover:bg-moon/30 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night"
              >
                {r}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(q);
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor="guide-question" className="sr-only">
            {t.composer}
          </label>
          <input
            id="guide-question"
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={500}
            placeholder={t.composer}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border border-night/15 bg-white px-4 py-2 text-[15px] text-night placeholder:text-night/60 focus-visible:outline-2 focus-visible:outline-night"
          />
          <button
            disabled={busy || !ready || !q.trim()}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-night text-moon transition hover:brightness-125 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-night"
          >
            <span className="sr-only">{t.send}</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5 rtl:-scale-x-100" fill="currentColor" aria-hidden="true">
              <path d="M3.4 20.4 21 12 3.4 3.6l-.01 6.53L15 12 3.39 13.87Z" />
            </svg>
          </button>
        </form>
        <p className="mt-1.5 text-center text-[11px] text-night/70">{t.privacyNote}</p>
      </div>
    </>
  );
}
