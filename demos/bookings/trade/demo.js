window.demo = {
 "title": "Dealer prices and orders",
 "app": "app.html?lang=en",
 "words": {
  "language": "Language",
  "again": "Start over",
  "loading": "Getting the demo ready.",
  "places": "Try this",
  "made": "A demo with made-up data"
 },
 "languages": [
  {
   "label": "English",
   "lang": "en",
   "at": "./",
   "isHere": true
  },
  {
   "label": "Deutsch",
   "lang": "de",
   "at": "de/",
   "isHere": false
  },
  {
   "label": "Français",
   "lang": "fr",
   "at": "fr/",
   "isHere": false
  },
  {
   "label": "Nederlands",
   "lang": "nl",
   "at": "nl/",
   "isHere": false
  },
  {
   "label": "Español",
   "lang": "es",
   "at": "es/",
   "isHere": false
  }
 ],
 "starts": [
  {
   "label": "Own prices",
   "at": "own-prices",
   "go": {
    "screen": "order",
    "ownPrices": true
   }
  },
  {
   "label": "The order arrives",
   "at": "order-sheet",
   "go": {
    "screen": "mail",
    "ownPrices": true
   }
  },
  {
   "label": "The last cases",
   "at": "the-last-cases",
   "go": {
    "screen": "two"
   }
  }
 ],
 "back": {
  "at": "../../../bookings.html",
  "label": "Back to our site"
 }
};
