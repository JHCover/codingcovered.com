window.demo = {
  title: "A booking app, before and after repair",
  back: { at: "../../fix-an-app.html", label: "Back to our site" },
  starts: [
    { label: "Book twice", note: "The old version. Press Book twice and see what lands in My bookings.", go: "before:twice" },
    { label: "Someone else's", note: "Change 1042 to 1041 in the address. The old app shows you a stranger's booking.", go: "before:other" },
    { label: "Wrong total", note: "Change the hours from 2 to 4. The old total stays where it was.", go: "before:total" },
    { label: "After the repair", note: "A slip in the form. Everything you typed stays, and the app says what is wrong.", go: "after:lost" },
    { label: "Code check", note: "Our own tool reads the old code here. Switch to After and it finds nothing more.", go: "before:code" },
  ],
};
