// Tests du composant avec jsdom : `npm test`
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { JSDOM } from "jsdom";

let dom;
let LithaLoader, createLoader;

function setupDom({ reduced = false } = {}) {
  dom = new JSDOM('<!doctype html><html lang="fr"><body><main id="app"><button id="opener">Ouvrir</button></main></body></html>', {
    pretendToBeVisual: true,
    url: "http://localhost/",
  });
  const { window } = dom;
  window.matchMedia = (q) => ({
    matches: reduced && q.includes("reduce"),
    media: q,
    addEventListener() {},
    removeEventListener() {},
  });
  for (const key of ["window", "document", "CustomEvent", "requestAnimationFrame", "cancelAnimationFrame"]) {
    Object.defineProperty(globalThis, key, { value: key === "window" ? window : window[key].bind?.(window) ?? window[key], configurable: true, writable: true });
  }
  globalThis.document = window.document;
  globalThis.CustomEvent = window.CustomEvent;
}

beforeEach(async () => {
  setupDom();
  ({ LithaLoader, createLoader } = await import("../src/index.js"));
});

afterEach(() => {
  dom.window.close();
});

const shadow = () => document.querySelector("[data-litha-loader]")?.shadowRoot;
const q = (sel) => shadow()?.querySelector(sel);

test("importer le module et créer une instance ne touche pas au DOM", () => {
  const l = new LithaLoader();
  assert.equal(l.isOpen, false);
  assert.equal(document.querySelector("[data-litha-loader]"), null);
});

test("rendu côté serveur : sans document ni window, tout est sans effet et sans erreur", () => {
  const code = `import("${new URL("../src/index.js", import.meta.url).href}").then((m) => {
    const l = m.createLoader();
    l.start(); l.setProgress(50); l.complete(); l.stop(); l.destroy();
    console.log(JSON.stringify({ open: l.isOpen, drinks: m.LithaLoader.drinks }));
  });`;
  const out = spawnSync(process.execPath, ["-e", code], { encoding: "utf8" });
  assert.equal(out.status, 0, out.stderr);
  assert.deepEqual(JSON.parse(out.stdout), { open: false, drinks: ["espresso", "long", "cappuccino"] });
});

test("start() ouvre une fenêtre modale accessible", () => {
  const l = createLoader({ reduceMotion: true });
  l.start();
  assert.equal(l.isOpen, true);
  const dialog = q("[role=dialog]");
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("aria-modal"), "true");
  assert.ok(dialog.getAttribute("aria-labelledby"));
  assert.equal(q(".title").textContent, "Litha Espresso");
  assert.equal(q("[role=status]").getAttribute("aria-live"), "polite");
  assert.ok(q(".status").textContent.length > 3, "un message est affiché");
  l.destroy();
});

test("durée indéterminée : pas de aria-valuenow ; progression réelle : valeur bornée", () => {
  const l = new LithaLoader({ reduceMotion: true });
  l.start();
  const bar = q("[role=progressbar]");
  assert.equal(bar.hasAttribute("aria-valuenow"), false);
  l.setProgress(40);
  assert.equal(bar.getAttribute("aria-valuenow"), "40");
  l.setProgress(-5); // ne recule jamais
  assert.equal(bar.getAttribute("aria-valuenow"), "40");
  l.setProgress(Number.NaN); // ignoré
  assert.equal(bar.getAttribute("aria-valuenow"), "40");
  assert.equal(l.progress, 40);
  l.destroy();
});

test("setProgress() ouvre la fenêtre s'il le faut, et 100 termine le chargement", () => {
  const events = [];
  const l = new LithaLoader({ reduceMotion: true, autoClose: false });
  l.on("complete", () => events.push("complete"));
  l.on("progress", (p) => events.push(p));
  l.setProgress(30).setProgress(100);
  assert.equal(l.isOpen, true);
  assert.deepEqual(events, [30, 100, "complete"]);
  assert.equal(q(".status").textContent.includes("prêt"), true);
  assert.equal(q("[role=progressbar]").getAttribute("aria-valuenow"), "100");
  assert.equal(q("#btn").hidden, false);
  l.destroy();
});

test("complete() puis fermeture automatique après closeDelay", async () => {
  const closes = [];
  const l = new LithaLoader({ reduceMotion: true, closeDelay: 30, onClose: (info) => closes.push(info) });
  l.start();
  l.complete();
  assert.equal(l.isOpen, true);
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(l.isOpen, false);
  assert.equal(document.querySelector("[data-litha-loader]"), null);
  assert.deepEqual(closes, [{ reason: "done", completed: true }]);
});

test("stop() ferme tout de suite, sans événement 'complete'", () => {
  let completed = false;
  const l = new LithaLoader({ reduceMotion: true });
  l.on("complete", () => (completed = true));
  l.start().stop();
  assert.equal(l.isOpen, false);
  assert.equal(document.querySelector("[data-litha-loader]"), null);
  assert.equal(completed, false);
});

test("le reste de la page devient inerte puis est rétabli, le focus revient à son origine", () => {
  const opener = document.getElementById("opener");
  opener.focus();
  const l = new LithaLoader({ reduceMotion: true });
  l.start();
  assert.equal(document.getElementById("app").hasAttribute("inert"), true);
  assert.equal(document.documentElement.style.overflow, "hidden");
  l.stop();
  assert.equal(document.getElementById("app").hasAttribute("inert"), false);
  assert.equal(document.documentElement.style.overflow, "");
  assert.equal(document.activeElement, opener);
});

test("dismissible : Échap ferme ; sinon Échap est sans effet", () => {
  const strict = new LithaLoader({ reduceMotion: true });
  strict.start();
  const esc = () => q("[role=dialog]").dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
  esc();
  assert.equal(strict.isOpen, true);
  strict.destroy();

  const loose = new LithaLoader({ reduceMotion: true, dismissible: true });
  loose.start();
  assert.equal(q("#x").hidden, false);
  esc();
  assert.equal(loose.isOpen, false);
});

test("track() : complète en cas de succès, ferme et relance l'erreur en cas d'échec", async () => {
  const ok = new LithaLoader({ reduceMotion: true, autoClose: false });
  const value = await ok.track(Promise.resolve(42));
  assert.equal(value, 42);
  assert.equal(q(".status").textContent.includes("prêt"), true);
  ok.destroy();

  const ko = new LithaLoader({ reduceMotion: true });
  await assert.rejects(() => ko.track(async () => { throw new Error("boum"); }), /boum/);
  assert.equal(ko.isOpen, false);
});

test("options : boisson, messages personnalisés, thème, titre, anglais", () => {
  const l = new LithaLoader({
    reduceMotion: true,
    drink: "cappuccino",
    title: "Mon app",
    lang: "en",
    messages: { loading: ["Un", "Deux"], ready: "Servi !" },
    theme: { accent: "#ff0066", "--litha-coffee": "#123456" },
  });
  l.start();
  assert.equal(q(".title").textContent, "Mon app");
  assert.equal(q(".kicker").textContent, "Cappuccino brewing");
  assert.equal(q(".status").textContent, "Un");
  const host = document.querySelector("[data-litha-loader]");
  assert.equal(host.style.getPropertyValue("--litha-accent"), "#ff0066");
  assert.equal(host.style.getPropertyValue("--litha-coffee"), "#123456");
  l.setProgress(100);
  assert.equal(q(".status").textContent, "Servi !");
  l.destroy();
});

test("messages neutres si humor: false ; message épinglé avec setMessage()", () => {
  const l = new LithaLoader({ reduceMotion: true, humor: false });
  l.start();
  assert.match(q(".status").textContent, /Préparation de votre boisson/);
  l.setMessage("Téléchargement des textures…");
  assert.equal(q(".status").textContent, "Téléchargement des textures…");
  l.setMessage(null);
  assert.match(q(".status").textContent, /Préparation de votre boisson/);
  l.destroy();
});

test("le verre se remplit : la hauteur de la couche de café suit la progression", () => {
  const l = new LithaLoader({ reduceMotion: true });
  l.start();
  l.setProgress(50);
  const half = Number(q("#layer-coffee").getAttribute("height"));
  l.setProgress(100);
  const full = Number(q("#layer-coffee").getAttribute("height"));
  assert.ok(half > 5 && full > half * 1.8, `demi=${half} plein=${full}`);
  l.destroy();
});

test("cappuccino : les couches se remplissent dans l'ordre café, lait, mousse", () => {
  const l = new LithaLoader({ reduceMotion: true, drink: "cappuccino", autoClose: false });
  l.start();
  l.setProgress(40);
  assert.ok(Number(q("#layer-coffee").getAttribute("height")) > 0);
  assert.equal(Number(q("#layer-milk").getAttribute("height")), 0);
  l.setProgress(70);
  assert.ok(Number(q("#layer-milk").getAttribute("height")) > 0);
  assert.equal(Number(q("#layer-foam").getAttribute("height")), 0);
  l.setProgress(100);
  assert.ok(Number(q("#layer-foam").getAttribute("height")) > 0);
  l.destroy();
});

test("prefers-reduced-motion : le mode réduit est activé automatiquement", async () => {
  dom.window.close();
  setupDom({ reduced: true });
  const mod = await import("../src/index.js?reduced");
  const l = new mod.LithaLoader();
  l.start();
  assert.equal(q("#root").hasAttribute("data-reduced"), true);
  l.destroy();
});

test("sans option reduceMotion et sans préférence système, les animations restent actives", () => {
  const l = new LithaLoader();
  l.start();
  assert.equal(q("#root").hasAttribute("data-reduced"), false);
  l.destroy();
});

test("le son est désactivé par défaut (aucun AudioContext créé)", () => {
  let created = 0;
  dom.window.AudioContext = function () { created++; throw new Error("ne doit pas être appelé"); };
  const l = new LithaLoader({ reduceMotion: true });
  l.start();
  assert.equal(created, 0);
  l.destroy();
});

test("minDuration : complete() attend la durée minimale avant de finir", async () => {
  const l = new LithaLoader({ reduceMotion: true, minDuration: 120, autoClose: false });
  l.start();
  l.complete();
  assert.equal(q("#root").getAttribute("data-state"), "loading");
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(q("#root").getAttribute("data-state"), "done");
  l.destroy();
});

test("un écouteur qui plante ne bloque pas le loader", () => {
  const l = new LithaLoader({ reduceMotion: true });
  const original = console.error;
  console.error = () => {};
  l.on("open", () => { throw new Error("oups"); });
  l.start();
  console.error = original;
  assert.equal(l.isOpen, true);
  l.destroy();
});

test("progression réelle : le message suit l'avancement", () => {
  const l = new LithaLoader({ reduceMotion: true, messages: ["début", "milieu", "fin"] });
  l.start();
  l.setProgress(5);
  assert.equal(q(".status").textContent, "début");
  l.setProgress(50);
  assert.equal(q(".status").textContent, "milieu");
  l.setProgress(90);
  assert.equal(q(".status").textContent, "fin");
  l.destroy();
});
