/**
 * The app's side of the frame around a demo. Opened on its own it goes to the frame, which says that this is a demo.
 *   demoLink.onGo((go) => ...)   a place to start was pressed. `go` comes from the list in index.html
 *   demoLink.onBrand((brand) => ...)   show the app as another business, on the spot, keeping the place
 *   demoLink.progress(0.4)       while loading
 *   demoLink.ready()             the app can be used. Always call onGo first
 *   demoLink.problem("words")    it can't start
 */
{
  if (parent === window && /^https?:$/.test(location.protocol)) location.replace("index.html");
  let handler = () => {};
  let dress = () => {};
  // Only a page of the same site is told anything, and only such a page is listened to.
  const to = self.origin === "null" ? "*" : self.origin;
  const tell = (message) => {
    if (parent !== window) parent.postMessage({ from: "demo-app", ...message }, to);
  };
  addEventListener("message", ({ source, origin, data }) => {
    if (origin === self.origin && source === parent && parent !== window && data?.from === "demo-frame") {
      if (data.go !== undefined) handler(data.go);
      if (data.brand !== undefined) dress(data.brand);
    }
  });
  window.demoLink = {
    onGo: (run) => { handler = run; },
    onBrand: (run) => { dress = run; },
    progress: (part) => tell({ progress: part }),
    ready: () => tell({ ready: true }),
    problem: (words) => tell({ problem: String(words) }),
  };
}
