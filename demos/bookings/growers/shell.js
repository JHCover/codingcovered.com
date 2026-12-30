/**
 * The frame around a demo. The page sets `window.demo` first:
 *   { title, app, look: "page" | "phone", starts: [{ label, note, go }] }
 * `brands`, when there are any: [{ label, go }] shows a switch between businesses. The app is told `{ brand: go }`.
 * `languages`, when there are any: [{ label, lang, at, isHere }], `at` being the address of the same demo in that language. `words` holds
 * the frame's own words in the language of the page. `at` on a start is the ending of its address.
 * `go` is whatever the app understands, usually an address inside it. The app sits in its own frame and talks back
 * through app-link.js. Nothing here sends anything anywhere.
 */
{
  const { title, app = "app.html", look = "page", starts = [], brands = [], languages = [], words = {} } = window.demo;
  const say = { demo: "Demo.", by: "Built by Coding Covered, sample data.", shownAs: "Shown as", language: "Language", again: "Start over", loading: "Getting the demo ready.", places: "Places to start", ...words };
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
    note.textContent = starts[index]?.note ?? "";
    if (isReady) tellApp({ go: starts[index]?.go });
  };

  const buttons = starts.map(({ label }, index) => make("button", { type: "button", textContent: label, onclick: () => { remember(index); show(index); } }));

  const startOver = () => {
    isReady = false;
    waiting.hidden = false;
    bar.hidden = false;
    bar.removeAttribute("value");
    waitingText.textContent = say.loading;
    frame.src = `${app}${app.includes("?") ? "&" : "?"}again=${Date.now()}`;
    show(0);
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
      if (brands.length && picker.selectedIndex > 0) tellApp({ brand: brands[picker.selectedIndex].go });
      tellApp({ go: starts[current]?.go });
    }
  });

  const label = make("p", { className: "label" }, `${say.demo} `, make("span", { textContent: say.by }));
  const picker = make("select", { onchange: () => { if (isReady) tellApp({ brand: brands[picker.selectedIndex].go }); } }, ...brands.map(({ label: name }) => make("option", { textContent: name })));
  const brandBox = make("label", { className: "brands", hidden: brands.length < 2 }, make("span", { textContent: say.shownAs }), picker);
  picker.setAttribute("aria-label", say.shownAs);
  // Another language is another page with the same demo, opened at the same place.
  const tongue = make("select", { onchange: () => { location.href = languages[tongue.selectedIndex].at + location.hash; } }, ...languages.map(({ label: name, lang, isHere }) => make("option", { textContent: name, lang, selected: Boolean(isHere) })));
  tongue.setAttribute("aria-label", say.language);
  const tongueBox = make("span", { className: "tongues", hidden: languages.length < 2 }, tongue);
  const list = make("ul", { className: "starts" }, ...buttons.map((button) => make("li", {}, button)));
  list.setAttribute("aria-label", say.places);
  const top = make("header", { className: "bar" }, label, list, brandBox, tongueBox, make("button", { type: "button", textContent: say.again, onclick: startOver }), note);
  const stage = make("main", { className: look === "phone" ? "stage phone" : "stage" }, frame, waiting);
  document.title = `${title} | Coding Covered`;
  document.body.append(top, stage);
  frame.src = app;
  show(first);
}
