window.demo = {
 "title": "La página de pedidos de un vivero",
 "app": "../app.html?lang=es",
 "words": {
  "demo": "Demo.",
  "by": "Hecha por Coding Covered, con datos de ejemplo.",
  "shownAs": "Ver como",
  "language": "Idioma",
  "again": "Empezar de nuevo",
  "loading": "Preparando la demo.",
  "places": "Por dónde empezar"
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
   "isHere": false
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
   "isHere": true
  }
 ],
 "starts": [
  {
   "label": "Pedir desde el móvil",
   "at": "order",
   "go": {
    "screen": "order"
   }
  },
  {
   "label": "El disponible semanal",
   "at": "this-week-s-list",
   "go": {
    "screen": "list"
   }
  },
  {
   "label": "Las últimas bandejas",
   "at": "the-last-trays",
   "go": {
    "screen": "two"
   }
  },
  {
   "label": "Precios por cliente",
   "at": "own-prices",
   "go": {
    "screen": "order",
    "ownPrices": true
   }
  }
 ]
};
