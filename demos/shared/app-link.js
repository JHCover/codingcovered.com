/**
 * The app's side of the frame around a demo. Works alone too, when the app is opened without the frame.
 *   demoLink.onGo((go) => ...)   a place to start was pressed. `go` comes from the list in index.html
 *   demoLink.progress(0.4)       while loading
 *   demoLink.ready()             the app can be used. Always call onGo first
 *   demoLink.problem("words")    it can't start
 */
{
  let handler = () => {};
  // Only a page of the same site is told anything, and only such a page is listened to.
  const to = self.origin === "null" ? "*" : self.origin;
  const tell = (message) => {
    if (parent !== window) parent.postMessage({ from: "demo-app", ...message }, to);
  };
  addEventListener("message", ({ source, origin, data }) => {
    if (origin === self.origin && source === parent && parent !== window && data?.from === "demo-frame" && data.go !== undefined) handler(data.go);
  });
  window.demoLink = {
    onGo: (run) => { handler = run; },
    progress: (part) => tell({ progress: part }),
    ready: () => tell({ ready: true }),
    problem: (words) => tell({ problem: String(words) }),
  };
}
