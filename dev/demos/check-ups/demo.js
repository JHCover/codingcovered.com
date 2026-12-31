window.demo = {
  title: "An app check-up",
  back: { at: "../../check-ups.html", label: "Back to our site" },
  starts: [
    { label: "The report", note: "What an owner gets. Press Fix it and check again on any finding and watch the list get shorter.", go: "report:0" },
    { label: "Run a check", note: "All 20 checks run on a made-up booking app, right here in your browser.", go: "run:0" },
    { label: "Pick an app", note: "One app in trouble, one with a few weak spots, one that is nearly fine.", go: "pick" },
    { label: "Nearly fine", note: "A well kept app gets a short report. Most of it says what is fine.", go: "report:2" },
    { label: "After the fixes", note: "The first app again with every fix made, checked a second time.", go: "fixed:0" },
  ],
};
