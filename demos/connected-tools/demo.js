window.demo = {
  title: "Shop, books and delivery, connected",
  back: { at: "../../connected-tools.html", label: "Back to our site" },
  starts: [
    { label: "Place an order", note: "Press Place order in the shop. Watch it arrive in the books and on the delivery list.", go: "new-order" },
    { label: "A tool goes down", note: "The books are down and two orders wait. Turn the books on, then go to the next try.", go: "tool-down" },
    { label: "Stuck order", note: "Take the cafe off hold in the books, then press Try again.", go: "stuck" },
    { label: "Sent twice", note: "Press Send the last order again. It is counted once and nothing doubles.", go: "twice" },
    { label: "Morning mail", note: "Every morning the link counts what the shop sent and what arrived.", go: "mail" },
  ],
};
