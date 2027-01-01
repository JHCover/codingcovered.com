// others, by a plant: trays gone to buyers who have no sheet here, split over the three trucks.
// others, by a truck: those same trays, cart by cart, with the name on the tape. They add up to the plants' numbers.
// also: what else people call it. at: about when Toby gets there, a guess from the drive and 25 minutes a stop.
const DATA = {
 firm: 'Stillhouse Bottom Growers', me: 'Ruthanne Crist',
 now: 'Wed 9:10 pm',
 today: 'Wed Apr 28, 9:10 pm',
 low: 31,
 minimum: 250, delivery: 35, freeAt: 500, latePull: 25, load: 11,
 perCart: {'1204': 25, '32-cell': 25, '4.5 in': 25, 'quart': 20, '#1': 15},
 trucks: {
  wed: {day: 'Wednesday', date: '2027-04-28', state: 'gone', cut: 'noon Tuesday', leaves: '6:00', stops: ['Harrisonburg', 'Staunton', 'Waynesboro', 'Charlottesville'], others: {
   Harrisonburg: {Gene: {DIC: 2, HEU: 2, ECH: 1, CAL: 3, GER: 3, BAS: 2, PNC: 3, PAC: 2, NPH: 2}, Pam: {HEU: 1, ANG: 2, GER: 2, EWB: 2, CAL: 1, SAL: 2, MAR: 2, RUD: 3}},
   Staunton: {Steve: {NEP: 2, GER: 2, EUP: 2, PDR: 5, ALY: 2, PAN: 2, SNP: 1}},
   Waynesboro: {Linda: {ECH: 2, HEU: 1, GER: 1, SNP: 5, PEP: 4, CAB: 3, PDR: 3}, Craig: {HOS: 2, COL: 4, GER: 3, EWB: 3, MAR: 2, MIX: 2}},
   Charlottesville: {Diane: {HOS: 1, GER: 2, CEL: 5, ALY: 3, SAL: 2, RUD: 2}}}},
  thu: {day: 'Thursday', date: '2027-04-29', state: 'loaded', cut: 'noon Wednesday', leaves: '6:00', stops: ['Strasburg', 'Front Royal', 'Winchester'], at: {Strasburg: '6:30', 'Front Royal': '7:20', Winchester: '8:15'}, others: {
   Strasburg: {Walt: {COL: 2, CAL: 1, PDR: 5, SAL: 4, ALY: 3, MAR: 1, PEP: 1}, Carol: {EWB: 4, BAS: 2, CAL: 1, CAB: 5, CEL: 3, PEP: 2, PNC: 2, MIX: 1}, Ray: {CAL: 3, COL: 2, EWB: 2, EUP: 1, MAR: 2, PEP: 2, SAL: 2, RUD: 3, NPH: 1}, Denise: {NEP: 2, DIC: 1, HOS: 1, HEU: 2, GER: 1, CEL: 4, SNP: 4, PEP: 2, MIX: 1}},
   'Front Royal': {Beth: {ECH: 3, HEU: 2, COL: 1, GER: 1, ANG: 1, SNP: 5, CEL: 1, PNC: 3, RUD: 2}, Doug: {DIC: 1, BAS: 3, GER: 2, ANG: 1, ALY: 4, PDR: 3, CAB: 1, PAN: 1, PEP: 1}, Anita: {DIC: 1, GER: 3, EWB: 3, ANG: 3, CAL: 2, EUP: 1, CEL: 3, MAR: 1}},
   Winchester: {Marcy: {HOS: 2, ECH: 2, EUP: 1, PDR: 5, SNP: 3, PAC: 1, RUD: 1}, Joe: {HEU: 3, COL: 3, GER: 3, MAR: 5, ALY: 2, RUD: 2}}}},
  fri: {day: 'Friday', date: '2027-04-30', state: 'open', cut: 'noon Thursday', leaves: '6:00', stops: ['Luray', 'Sperryville', 'Culpeper'], at: {Luray: '6:40', Sperryville: '7:35', Culpeper: '8:30'}, others: {
   Luray: {Teresa: {DIC: 1, HOS: 1, COL: 1, ANG: 1, EUP: 1, PDR: 4, SNP: 3, SAL: 2, PNC: 1}},
   Sperryville: {Janet: {EWB: 2, CEL: 5, MAR: 5, PEP: 4, SNP: 4}, Rob: {HOS: 1, ECH: 1, CAL: 3, COL: 3, BAS: 2, PDR: 5, ALY: 1, CEL: 1, MIX: 1}},
   Culpeper: {Phil: {NEP: 1, HEU: 3, EWB: 3, ALY: 5, SAL: 2, CAB: 2, RUD: 3}}}},
  fetch: {day: 'Friday', date: '2027-04-30', state: 'open', cut: 'noon Thursday', leaves: '7:00', stops: [], others: {}}
 },
 where: {Strasburg: 'by the door', 'Front Royal': 'in the middle', Winchester: 'against the nose'},
 sizes: {'1204': '12 packs of 4', '4.5 in': '4.5 in, 10 to a tray', 'quart': 'Quarts, 10 to a tray', '#1': '#1, 6 to a tray', '32-cell': '32s, 32 to a tray', '10 in HB': '10 in baskets, 5 to a pole, no splits'},
 plants: [
  {id: 'PAN', latin: "Viola x wittrockiana 'Matrix Mix'", common: "Pansy", also: ["garden pansy", "viola"], size: '1204', per: 48, price: 9.0, ready: 14, others: {wed: 2, thu: 1, fri: 0}, remark: "last wk's, stretched, was 16.80, as is"},
  {id: 'ALY', latin: "Lobularia maritima 'Snow Crystals'", common: "Sweet alyssum", also: ["sweet Alison", "carpet flower"], size: '1204', per: 48, price: 16.8, ready: 39, others: {wed: 5, thu: 9, fri: 6}, remark: "in color, outside since 4/19", color: true},
  {id: 'SNP', latin: "Antirrhinum majus 'Snapshot Mix'", common: "Snapdragon", also: ["snaps", "dragon flower"], size: '1204', per: 48, price: 17.4, ready: 44, others: {wed: 6, thu: 12, fri: 7}, remark: "in bud, 1 in 5 open"},
  {id: 'PDR', latin: "Petunia x hybrida 'Dreams Red'", common: "Petunia", also: ["garden petunia", "grandiflora petunia"], size: '1204', per: 48, price: 17.4, ready: 52, others: {wed: 8, thu: 13, fri: 9}, remark: "cracking color, D pad", color: true},
  {id: 'MAR', latin: "Tagetes patula 'Janie Bright Yellow'", common: "French marigold", also: ["dwarf marigold", "bedding marigold"], size: '1204', per: 48, price: 16.8, ready: 45, others: {wed: 4, thu: 9, fri: 5}, remark: "IN PLACE OF 'Bonanza Yellow', same color, 2 in shorter"},
  {id: 'SAL', latin: "Salvia farinacea 'Victoria Blue'", common: "Mealycup sage", also: ["mealy sage", "blue salvia"], size: '1204', per: 48, price: 17.4, ready: 28, others: {wed: 4, thu: 6, fri: 4}, remark: "green, spikes in 10 days"},
  {id: 'IMP', latin: "Impatiens walleriana 'Beacon Salmon'", common: "Impatiens", also: ["busy Lizzie", "patience plant"], size: '1204', per: 48, price: 17.4, ready: 44, others: {wed: 0, thu: 0, fri: 0}, remark: "NOT BEFORE Thu 5/6. Don't ask Wendell", wait: true},
  {id: 'CAB', latin: "Brassica oleracea 'Early Jersey Wakefield'", common: "Cabbage", also: ["pointed cabbage", "conehead cabbage"], size: '1204', per: 48, price: 15.6, ready: 22, others: {wed: 3, thu: 6, fri: 2}, remark: "hard as nails, can go out tonight"},
  {id: 'CEL', latin: "Solanum lycopersicum 'Celebrity'", common: "Tomato", also: ["slicer", "bush tomato"], size: '1204', per: 48, price: 16.8, ready: 48, others: {wed: 5, thu: 11, fri: 6}, remark: "stocky, 6 in, inside nights", tender: true},
  {id: 'PEP', latin: "Capsicum annuum 'California Wonder'", common: "Bell pepper", also: ["green pepper", "sweet pepper"], size: '1204', per: 48, price: 16.8, ready: 33, others: {wed: 4, thu: 8, fri: 4}, remark: "small yet, keep warm", tender: true},
  {id: 'CHP', latin: "Solanum lycopersicum 'Cherokee Purple'", common: "Tomato", also: ["heirloom tomato", "black tomato"], size: '4.5 in', per: 10, price: 31.0, ready: 18, others: {wed: 0, thu: 0, fri: 0}, remark: "SHORT, shared out Tuesday", tender: true},
  {id: 'BAS', latin: "Ocimum basilicum 'Genovese'", common: "Sweet basil", also: ["Italian basil", "Genoa basil"], size: '4.5 in', per: 10, price: 27.5, ready: 24, others: {wed: 2, thu: 5, fri: 2}, remark: "pinched 4/20, no cold", tender: true},
  {id: 'GER', latin: "Pelargonium 'Calliope Dark Red'", common: "Geranium", also: ["storksbill", "bedding geranium"], size: '4.5 in', per: 10, price: 41.0, ready: 46, others: {wed: 13, thu: 10, fri: 0}, remark: "in bud, 1-2 open, right for Mother's Day"},
  {id: 'EWB', latin: "Petunia 'Easy Wave Burgundy Velour'", common: "Spreading petunia", also: ["trailing petunia", "groundcover petunia"], size: '4.5 in', per: 10, price: 34.5, ready: 40, others: {wed: 5, thu: 9, fri: 5}, remark: "tight, water twice"},
  {id: 'CAL', latin: "Calibrachoa 'Cabaret Deep Blue'", common: "Million bells", also: ["mini petunia", "trailing petunia"], size: '4.5 in', per: 10, price: 38.0, ready: 26, others: {wed: 4, thu: 7, fri: 3}, remark: "full color, B2", color: true},
  {id: 'ANG', latin: "Angelonia angustifolia 'Serena Purple'", common: "Summer snapdragon", also: ["summer snaps", "narrowleaf angelon"], size: '4.5 in', per: 10, price: 34.5, ready: 19, others: {wed: 2, thu: 5, fri: 1}, remark: "B1, warm end, nothing under 55", tender: true},
  {id: 'COL', latin: "Coleus scutellarioides 'Wizard Mix'", common: "Coleus", also: ["painted nettle", "flame nettle", "poor man's croton"], size: '4.5 in', per: 10, price: 29.5, ready: 30, others: {wed: 4, thu: 8, fri: 4}, remark: "good color, soft, shade", color: true, tender: true},
  {id: 'EUP', latin: "Euphorbia hypericifolia 'Diamond Frost'", common: "Euphorbia", also: ["graceful spurge", "baby's breath euphorbia"], size: '4.5 in', per: 10, price: 42.5, ready: 14, others: {wed: 2, thu: 3, fri: 1}, remark: "white all over", color: true},
  {id: 'HEU', latin: "Heuchera micrantha 'Palace Purple'", common: "Coral bells", also: ["alumroot", "coralbells"], size: 'quart', per: 10, price: 49.0, ready: 30, others: {wed: 4, thu: 7, fri: 3}, remark: "full to the rim"},
  {id: 'MAY', latin: "Salvia nemorosa 'May Night'", common: "Meadow sage", also: ["woodland sage", "perennial salvia"], size: 'quart', per: 10, price: 46.0, ready: 24, others: {wed: 0, thu: 0, fri: 0}, remark: "cut back Tues, look again 5/18", wait: true},
  {id: 'ECH', latin: "Echinacea purpurea 'Magnus'", common: "Purple coneflower", also: ["eastern coneflower", "hedgehog coneflower"], size: 'quart', per: 10, price: 47.5, ready: 31, others: {wed: 3, thu: 5, fri: 1}, remark: "green, no bud, rooted hard"},
  {id: 'NEP', latin: "Nepeta 'Walker's Low'", common: "Catmint", also: ["garden catmint", "ornamental catnip"], size: '#1', per: 6, price: 49.5, ready: 23, others: {wed: 2, thu: 2, fri: 1}, remark: "in bud, bees already"},
  {id: 'HOS', latin: "Hosta 'Patriot'", common: "Hosta", also: ["plantain lily", "funkia"], size: '#1', per: 6, price: 54.0, ready: 18, others: {wed: 3, thu: 3, fri: 2}, remark: "unfurling, cover if frost", tender: true},
  {id: 'DIC', latin: "Lamprocapnos spectabilis", common: "Bleeding heart", also: ["dicentra", "lyre flower"], size: '#1', per: 6, price: 57.0, ready: 14, others: {wed: 2, thu: 3, fri: 1}, remark: "at its best NOW, gone in 10 days", color: true},
  {id: 'RUD', latin: "Rudbeckia fulgida 'Goldsturm'", common: "Black-eyed Susan", also: ["orange coneflower", "showy coneflower"], size: '32-cell', per: 32, price: 49.6, ready: 35, others: {wed: 5, thu: 8, fri: 3}, remark: "pulls clean from the cell"},
  {id: 'PAC', latin: "Packera aurea", common: "Golden ragwort", also: ["golden groundsel", "heart-leaved groundsel", "life root"], size: '32-cell', per: 32, price: 52.8, ready: 20, others: {wed: 2, thu: 1, fri: 0}, remark: "12 HELD for Pohl"},
  {id: 'PNC', latin: "Panicum virgatum 'Shenandoah'", common: "Switchgrass", also: ["switch grass", "panic grass"], size: '32-cell', per: 32, price: 56.0, ready: 22, others: {wed: 3, thu: 5, fri: 1}, remark: "just breaking, looks dead, isn't"},
  {id: 'NPH', latin: "Nephrolepis exaltata", common: "Boston fern", also: ["sword fern", "Boston sword fern", "hanging basket"], size: '10 in HB', per: 5, price: 62.5, ready: 9, others: {wed: 2, thu: 1, fri: 0}, remark: "BY THE POLE, 5 to a pole, no splits"},
  {id: 'MIX', latin: "Petunia + Calibrachoa + Verbena, sun mix", common: "Mixed basket", also: ["combination basket", "combo basket", "hanging basket"], size: '10 in HB', per: 5, price: 69.0, ready: 12, others: {wed: 2, thu: 2, fri: 1}, remark: "BY THE POLE, 5 to a pole, half in color", color: true},
 ],
 held: {PAC: {buyer: 'mules', n: 12}},
 buyers: [
  {id: 'plank', who: 'Dale', name: 'Umstead Feed', town: 'Culpeper', truck: 'fri', net: 15},
  {id: 'nettie', who: 'Nettie', name: "Nettie's Corner Stand", town: 'Luray', truck: 'fri', pay: 'Check with the sheet', toby: 'check'},
  {id: 'mules', who: 'Garrett', name: 'Pohl Landscaping', town: 'Winchester', truck: 'thu', pay: 'Check to the driver', toby: 'check', noTags: true, plants: true, site: true},
  {id: 'egg', who: 'Luis', name: 'Carmody Produce', town: 'Front Royal', truck: 'thu', pay: 'Cash on the tailgate', toby: 'cash'},
  {id: 'third', who: 'Corinne', name: 'Third Gate Garden Center', town: 'Staunton', truck: 'wed', net: 30, offAt: 40, off: 5, carts: 4},
  {id: 'hobb', who: 'Imogen', name: 'Hobb & Thistle', town: 'Charlottesville', truck: 'wed', card: true}
 ],
 // In the order they came in. asked = trays asked for, gets = trays given, loaded = trays on a cart in Thursday's truck.
 orders: [
  {id: 'N1', buyer: 'nettie', by: 'fri', state: 'in', came: 'Fri Apr 23, 7:40 am', how: 'sheet, by Toby', lines: [
   {p: 'CHP', asked: 5, gets: 3, settled: true},
   {p: 'MAR', asked: 10, gets: 10, wrote: '10 marigold'},
   {p: 'GER', asked: 2, gets: 2},
   {p: 'PDR', asked: 3, gets: 3},
   {p: 'MIX', asked: 1, gets: 1}
  ]},
  {id: 'A1', buyer: 'third', by: 'wed', state: 'gone', came: 'Tue 6:10 am', how: 'sheet, by email', note: "Usual back door.", lines: [
   {p: 'GER', asked: 12, gets: 12},
   {p: 'CHP', asked: 8, gets: 5, settled: true},
   {p: 'EWB', asked: 8, gets: 8},
   {p: 'SNP', asked: 6, gets: 6},
   {p: 'MAR', asked: 6, gets: 6},
   {p: 'CEL', asked: 6, gets: 6},
   {p: 'HEU', asked: 4, gets: 4},
   {p: 'DIC', asked: 5, gets: 5}
  ]},
  {id: 'A4', buyer: 'hobb', by: 'wed', state: 'gone', came: 'Tue 9:20 am', how: 'email', changed: "Tue 6:40 pm", lines: [
   {p: 'CAL', asked: 3, gets: 3},
   {p: 'COL', asked: 4, gets: 4},
   {p: 'EUP', asked: 2, gets: 2},
   {p: 'HEU', asked: 3, gets: 3},
   {p: 'BAS', asked: 2, gets: 2},
   {p: 'ALY', asked: 4, gets: 4},
   {p: 'MIX', asked: 2, gets: 2}
  ]},
  {id: 'E1', buyer: 'egg', by: 'thu', state: 'in', came: 'Tue 4:50 pm', how: 'voice note, then a text', lines: [
   {p: 'CHP', asked: 6, gets: 3, loaded: 3, settled: true},
   {p: 'CEL', asked: 8, gets: 8, loaded: 8, twice: {n: 4, first: 'voice note Tue 4:50 pm', then: 'text Tue 7:15 pm'}},
   {p: 'BAS', asked: 3, gets: 3, loaded: 3},
   {p: 'EWB', asked: 2, gets: 2, loaded: 2}
  ]},
  {id: 'A2', buyer: 'plank', by: 'fri', state: 'in', came: 'Wed 6:52 am', how: 'phone, to Wendell', lines: [
   {p: 'GER', asked: 14, gets: 9},
   {p: 'CHP', asked: 12, gets: 7, settled: true},
   {p: 'CEL', asked: 8, gets: 8},
   {p: 'PEP', asked: 6, gets: 6},
   {p: 'CAB', asked: 5, gets: 5},
   {p: 'PAN', asked: 6, gets: 6},
   {p: 'NPH', asked: 2, gets: 2}
  ]},
  {id: 'A3', buyer: 'mules', by: 'thu', state: 'late', came: 'Wed 9:04 pm', how: 'text', note: "Site opens 7. Tomorrow ok?", fee: true, lines: [
   {p: 'PAC', asked: 12, gets: 12, loaded: 12},
   {p: 'RUD', asked: 10, gets: 10, typed: 300},
   {p: 'PNC', asked: 3, gets: 3},
   {p: 'NEP', asked: 16, gets: 16, typed: 96}
  ]},
 ]
};
