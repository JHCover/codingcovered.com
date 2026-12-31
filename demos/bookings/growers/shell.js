/**
 * The frame around a demo. The page sets `window.demo` first:
 *   { title, app, look: "page" | "phone", back: { at, label }, starts: [{ label, note, go }] }
 * `back` is the page of our site that this demo belongs to. `languages`, when there are any: [{ label, lang, at, isHere }],
 * `at` being the address of the same demo in that language. `words` holds the frame's own words in the language of the page.
 * `at` on a start is the ending of its address. `go` is whatever the app understands. The app sits in its own frame and
 * talks back through app-link.js. Nothing here sends anything anywhere.
 */
{
  const { title, app = "app.html", look = "page", starts = [], languages = [], words = {}, back } = window.demo;
  const say = { back: "Back to Coding Covered", made: "A demo with made-up data", language: "Language", again: "Start over", loading: "Getting the demo ready.", places: "Try this", ...words };
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };

  const note = make("p", { className: "note" });
  note.setAttribute("aria-live", "polite");
  const frame = make("iframe", { title });
  const bar = make("progress", { max: 1 });
  bar.setAttribute("aria-label", say.loading.replace(/\.$/, ""));
  const waitingText = make("p", { textContent: say.loading });
  const waiting = make("div", { className: "waiting" }, waitingText, bar);
  waiting.setAttribute("role", "status");
  // Every place to start has an address of its own, like "#the-week", so a link can lead right to it.
  const word = ({ label, at }) => at ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const first = Math.max(0, starts.findIndex((start) => word(start) === location.hash.slice(1)));
  let current = first;
  let isReady = false;

  const tellApp = (message) => frame.contentWindow?.postMessage({ from: "demo-frame", ...message }, self.origin === "null" ? "*" : self.origin);
  const remember = (index) => { try { history.replaceState(null, "", index ? `#${word(starts[index])}` : location.pathname); } catch { /* a page inside another page may not */ } };

  const show = (index) => {
    current = index;
    buttons.forEach((button, place) => button.setAttribute("aria-current", String(place === index)));
    list.selectedIndex = index;
    note.textContent = starts[index]?.note ?? "";
    if (isReady) tellApp({ go: starts[index]?.go });
  };
  const goTo = (index) => { remember(index); show(index); };

  const buttons = starts.map(({ label }, index) => make("button", { type: "button", textContent: label, onclick: () => goTo(index) }));
  // On a phone the same places are one ordinary list, so nothing runs off the screen.
  const list = make("select", { onchange: () => goTo(list.selectedIndex) }, ...starts.map(({ label }) => make("option", { textContent: label })));

  const startOver = () => {
    isReady = false;
    waiting.hidden = false;
    bar.hidden = false;
    bar.removeAttribute("value");
    waitingText.textContent = say.loading;
    frame.src = `${app}${app.includes("?") ? "&" : "?"}again=${Date.now()}`;
    goTo(0);
  };

  addEventListener("message", ({ source, origin, data }) => {
    if (origin !== self.origin || source !== frame.contentWindow || data?.from !== "demo-app") return;
    if (typeof data.progress === "number") bar.value = data.progress;
    if (typeof data.problem === "string") {
      waitingText.textContent = data.problem;
      bar.hidden = true;
      waiting.hidden = false;
    }
    if (data.ready) {
      isReady = true;
      waiting.hidden = true;
      tellApp({ go: starts[current]?.go });
    }
  });

  const tongue = make("select", { className: "tongue", hidden: languages.length < 2, onchange: () => { location.href = languages[tongue.selectedIndex].at + location.hash; } }, ...languages.map(({ label: name, lang, isHere }) => make("option", { textContent: name, lang, selected: Boolean(isHere) })));
  tongue.setAttribute("aria-label", say.language);
  const places = make("nav", { className: "places" }, make("b", { textContent: say.places }), ...buttons, make("label", {}, make("span", { textContent: say.places }), list));
  places.setAttribute("aria-label", say.places);
  const home = make("a", { className: "back", href: back?.at ?? "/" }, make("span", { textContent: "\u2190" }), ` ${back?.label ?? say.back}`);
  const top = make("header", { className: "bar" },
    make("div", { className: "row" }, home, make("p", { className: "what" }, make("b", { textContent: title }), make("span", { textContent: say.made })), tongue, make("button", { type: "button", className: "again", textContent: say.again, onclick: startOver })),
    make("div", { className: "row two", hidden: starts.length < 2 }, places, note));
  const stage = make("main", { className: look === "phone" ? "stage phone" : "stage" }, frame, waiting);
  document.title = `${title} | Coding Covered`;
  document.body.append(top, stage);
  frame.src = app;
  show(first);
}
