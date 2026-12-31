window.demo = {
 "title": "La page de commande d'un pépiniériste",
 "app": "../app.html?lang=fr",
 "words": {
  "language": "Langue",
  "again": "Recommencer",
  "loading": "La démo se charge.",
  "places": "À essayer",
  "made": "Une démo avec des données inventées"
 },
 "languages": [
  {
   "label": "English",
   "lang": "en",
   "at": "../",
   "isHere": false
  },
  {
   "label": "Deutsch",
   "lang": "de",
   "at": "../de/",
   "isHere": false
  },
  {
   "label": "Français",
   "lang": "fr",
   "at": "../fr/",
   "isHere": true
  },
  {
   "label": "Nederlands",
   "lang": "nl",
   "at": "../nl/",
   "isHere": false
  },
  {
   "label": "Español",
   "lang": "es",
   "at": "../es/",
   "isHere": false
  }
 ],
 "starts": [
  {
   "label": "Commander sur mobile",
   "at": "order",
   "go": {
    "screen": "order"
   }
  },
  {
   "label": "La liste de la semaine",
   "at": "this-week-s-list",
   "go": {
    "screen": "list"
   }
  },
  {
   "label": "Les dernières plaques",
   "at": "the-last-trays",
   "go": {
    "screen": "two"
   }
  },
  {
   "label": "Tarifs par client",
   "at": "own-prices",
   "go": {
    "screen": "order",
    "ownPrices": true
   }
  }
 ],
 "back": {
  "at": "../../../../fr/growers.html",
  "label": "Retour à notre site"
 }
};
