window.demo = {
 "title": "Precios y pedidos para tiendas",
 "app": "../app.html?lang=es",
 "words": {
  "language": "Idioma",
  "again": "Empezar de nuevo",
  "loading": "Preparando la demo.",
  "places": "Pruebe esto",
  "made": "Una demo con datos inventados"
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
   "label": "Precios por cliente",
   "at": "own-prices",
   "go": {
    "screen": "order",
    "ownPrices": true
   }
  },
  {
   "label": "Llega el pedido",
   "at": "order-sheet",
   "go": {
    "screen": "mail",
    "ownPrices": true
   }
  },
  {
   "label": "Las últimas cajas",
   "at": "the-last-cases",
   "go": {
    "screen": "two"
   }
  }
 ],
 "back": {
  "at": "../../../../es/bookings.html",
  "label": "Volver a nuestra web"
 }
};
