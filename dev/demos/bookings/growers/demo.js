window.demo = {
 "title": "A plant grower's order page",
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
   "at": "../../../../demos/bookings/growers/de/",
   "isHere": false
  },
  {
   "label": "Français",
   "lang": "fr",
   "at": "../../../../demos/bookings/growers/fr/",
   "isHere": false
  },
  {
   "label": "Nederlands",
   "lang": "nl",
   "at": "../../../../demos/bookings/growers/nl/",
   "isHere": false
  },
  {
   "label": "Español",
   "lang": "es",
   "at": "../../../../demos/bookings/growers/es/",
   "isHere": false
  }
 ],
 "starts": [
  {
   "label": "Order on a phone",
   "at": "order",
   "go": {
    "screen": "order"
   }
  },
  {
   "label": "This week's list",
   "at": "this-week-s-list",
   "go": {
    "screen": "list"
   }
  },
  {
   "label": "The last trays",
   "at": "the-last-trays",
   "go": {
    "screen": "two"
   }
  },
  {
   "label": "Own prices",
   "at": "own-prices",
   "go": {
    "screen": "order",
    "ownPrices": true
   }
  }
 ],
 "back": {
  "at": "../../../growers.html",
  "label": "Back to our site"
 }
};
