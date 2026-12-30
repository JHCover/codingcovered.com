/**
 * The frame around a demo. The page sets `window.demo` first:
 *   { title, app, look: "page" | "phone", starts: [{ label, note, go }] }
 * `brands`, when there are any: [{ label, go }] shows a switch between businesses. The app is told `{ brand: go }`.
 * `go` is whatever the app understands, usually an address inside it. The app sits in its own frame and talks back
 * through app-link.js. Nothing here sends anything anywhere.
 */
{
  const { title, app = "app.html", look = "page", starts = [], brands = [] } = window.demo;
  const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
  };

  const note = make("p", { className: "note" });
  note.setAttribute("aria-live", "polite");
  const frame = make("iframe", { title });
  const bar = make("progress", { max: 1 });
  bar.setAttribute("aria-label", "Getting the demo ready");
  const waitingText = make("p", { textContent: "Getting the demo ready." });
  const waiting = make("div", { className: "waiting" }, waitingText, bar);
  waiting.setAttribute("role", "status");
  // Every place to start has an address of its own, like "#the-week", so a link can lead right to it.
  const word = ({ label }) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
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
    waitingText.textContent = "Getting the demo ready.";
    frame.src = `${app}?again=${Date.now()}`;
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

  const label = make("p", { className: "label" }, "Demo. ", make("span", { textContent: "Built by Coding Covered, sample data." }));
  const picker = make("select", { onchange: () => { if (isReady) tellApp({ brand: brands[picker.selectedIndex].go }); } }, ...brands.map(({ label: name }) => make("option", { textContent: name })));
  const brandBox = make("label", { className: "brands", hidden: brands.length < 2 }, make("span", { textContent: "Shown as" }), picker);
  picker.setAttribute("aria-label", "Shown as");
  const list = make("ul", { className: "starts" }, ...buttons.map((button) => make("li", {}, button)));
  list.setAttribute("aria-label", "Places to start");
  const top = make("header", { className: "bar" }, label, list, brandBox, make("button", { type: "button", textContent: "Start over", onclick: startOver }), note);
  const stage = make("main", { className: look === "phone" ? "stage phone" : "stage" }, frame, waiting);
  document.title = `${title}, a demo by Coding Covered`;
  document.body.append(top, stage);
  frame.src = app;
  show(first);
}
