/* Kua Farmers App — real app logic (v1.0.0).
   Offline-first: all farm data lives on this device in localStorage.
   No account, no server. Payments: PayPal Subscriptions (Kua Farmers App plan). */
'use strict';

var STORE_KEY = 'kua-farmers-app-v1';
var SMALL_PRICE = '$0.99 / month';
var SMALL_PRICE_YEARLY = '$9.90 / year';
var FARM_PRICE = '$2.99 / month';
var FARM_PRICE_YEARLY = '$29.99 / year';
var COMMERCIAL_PRICE = '$19.99 / month';
var COMMERCIAL_PRICE_YEARLY = '$199.90 / year';
var PAYPAL_CLIENT_ID = 'AeG62OZurGcvcyqpjXGcX4orrxnjFzcV7oMW4X2vGhB3SODfaSseGv739J9aJMLKps6yY5-yfz73BKbf';
/* Farm plan ($2.99 / month) — the original monthly plan, unchanged. */
var PAYPAL_PLAN_ID = 'P-2Y923127109934506NMIVIOQ';
var PAYPAL_BUTTON_ID = 'paypal-button-container-P-2Y923127109934506NMIVIOQ';
/* Farm plan, yearly ($29.99 / year — ten months' price for twelve). */
var PAYPAL_PLAN_ID_YEARLY = 'P-5HA503132M2656021NMJAQUI';
var PAYPAL_BUTTON_ID_YEARLY = 'paypal-button-container-yearly';
/* Small plan ($0.99 / month and $9.90 / year) — plans created Dec 4, 2026
   in PayPal (same Business account, product "Kua Farmers App"). */
var PAYPAL_PLAN_ID_SMALL = 'P-88R17004YJ851373UNMJNUGI';
var PAYPAL_PLAN_ID_SMALL_YEARLY = 'P-4PL51229CF749821BNMJNVLQ';
var PAYPAL_BUTTON_ID_SMALL = 'paypal-button-container-small';
var PAYPAL_BUTTON_ID_SMALL_YEARLY = 'paypal-button-container-small-yearly';
/* Commercial plan ($19.99 / month and $199.90 / year) — plans created
   Dec 4, 2026 in PayPal (same Business account, product
   "Kua Farmers App"). */
var PAYPAL_PLAN_ID_COMMERCIAL = 'P-23V3114632599344NNMJNWFI';
var PAYPAL_PLAN_ID_COMMERCIAL_YEARLY = 'P-70B12942L1433283NNMJNW5Q';
var PAYPAL_BUTTON_ID_COMMERCIAL = 'paypal-button-container-commercial';
var PAYPAL_BUTTON_ID_COMMERCIAL_YEARLY = 'paypal-button-container-commercial-yearly';
/* PayPal trial plans — monthly plans with a 7-day $0 trial built
   in, then the monthly price. Created Dec 5, 2026 in PayPal (same
   Business account, product "Kua Farmers App", USD, no setup fee,
   Status On). The trial flow below uses these; the no-trial monthly
   plan IDs above stay as the pay-now plans. */
var TRIAL_PLAN_ID_SMALL_MONTHLY = 'P-8BM54208W9450614NNMJ2K7I';
var TRIAL_PLAN_ID_FARM_MONTHLY = 'P-39K60156N0650311NNMJ2LQQ';
var TRIAL_PLAN_ID_COMMERCIAL_MONTHLY = 'P-0LR60270D21853746NMJ2MCI';
var TRIAL_PLAN_BUTTON_ID_SMALL = 'paypal-button-container-trial-small';
var TRIAL_PLAN_BUTTON_ID_FARM = 'paypal-button-container-trial-farm';
var TRIAL_PLAN_BUTTON_ID_COMMERCIAL = 'paypal-button-container-trial-commercial';

/* ---- Tester codes: invite-only 30-day trials for chosen farmers.
   ONE code per tester. A code unlocks everything (unlimited
   animals, ponds and acres) free for 30 days, with NO PayPal and
   NO payment taken — for testing only. Checked offline on the
   phone: the app has no server, so a code cannot be switched off
   from here once it is given out.
   Codes are 8 characters MAXIMUM, counting every character
   including the dash: a 3-letter farm code, a dash, then 4
   characters. No confusing characters (no 0/O, 1/I/l) so a code is
   easy to type on a phone keypad and easy to read aloud.
   Keys are stored WITHOUT the dash and matched after the entered
   code is uppercased and stripped of spaces and dashes, so
   "bvs4829" works just like "BVS-4829".
   To add a tester, add ONE line here: 'XXX0000': 'Farm name'.
   This list is the ONLY place codes live — do not copy them
   anywhere else. */
var TESTER_CODES = {
  'BVS4829': 'BVS Butchery' /* BVS Butchery, Accra — 500+ cattle pilot, Dec 5, 2026 */
};

/* ---- countries: alphabetical, no country first. Choosing sets currency.
   lat/lon are the capital cities, for the MET Norway live weather. ---- */
var COUNTRIES = [
  { code: 'BFA', name: 'Burkina Faso', currency: 'XOF', symbol: 'CFA ', decimals: 0, lat: 12.37, lon: -1.52 },
  { code: 'CIV', name: "Côte d'Ivoire", currency: 'XOF', symbol: 'CFA ', decimals: 0, lat: 6.83, lon: -5.29 },
  { code: 'GHA', name: 'Ghana', currency: 'GHS', symbol: '₵', decimals: 2, lat: 5.56, lon: -0.20 },
  { code: 'IND', name: 'India', currency: 'INR', symbol: '₹', decimals: 2, lat: 28.61, lon: 77.21 },
  { code: 'KEN', name: 'Kenya', currency: 'KES', symbol: 'KSh ', decimals: 2, lat: -1.29, lon: 36.82 },
  { code: 'NGA', name: 'Nigeria', currency: 'NGN', symbol: '₦', decimals: 2, lat: 9.06, lon: 7.50 },
  { code: 'ZAF', name: 'South Africa', currency: 'ZAR', symbol: 'R ', decimals: 2, lat: -25.75, lon: 28.23 },
  { code: 'TZA', name: 'Tanzania', currency: 'TZS', symbol: 'TSh ', decimals: 2, lat: -6.16, lon: 35.75 },
  { code: 'UGA', name: 'Uganda', currency: 'UGX', symbol: 'USh ', decimals: 0, lat: 0.35, lon: 32.58 },
  { code: 'ZMB', name: 'Zambia', currency: 'ZMW', symbol: 'ZK ', decimals: 2, lat: -15.39, lon: 28.32 }
];

/* ---- towns for the live weather: the farmer picks the town nearest
   their farm and the forecast is for that town. NO GPS — the app never
   reads the phone's location. Ghana is organised by region (16
   regions); other countries use a flat list, capital first and
   default. Coordinates verified against OpenStreetMap/Nominatim,
   max 4 decimals (MET Norway rejects 5+). If a farmer's town is not
   listed, they pick the nearest one — the capital is the default. ---- */
var GHANA_REGIONS = [
  { name: 'Greater Accra', towns: [
    { name: 'Accra', lat: 5.5571, lon: -0.2012 },
    { name: 'Tema', lat: 5.6596, lon: -0.0097 },
    { name: 'Madina', lat: 5.6865, lon: -0.1677 },
    { name: 'Ashaiman', lat: 5.6944, lon: -0.0295 },
    { name: 'Dodowa', lat: 5.88, lon: -0.1047 }
  ]},
  { name: 'Ashanti', towns: [
    { name: 'Kumasi', lat: 6.6986, lon: -1.6233 },
    { name: 'Obuasi', lat: 6.2115, lon: -1.6894 },
    { name: 'Ejisu', lat: 6.714, lon: -1.4666 },
    { name: 'Mampong', lat: 7.0561, lon: -1.4042 },
    { name: 'Konongo', lat: 6.6231, lon: -1.2148 }
  ]},
  { name: 'Eastern', towns: [
    { name: 'Koforidua', lat: 6.1003, lon: -0.2615 },
    { name: 'Nkawkaw', lat: 6.5528, lon: -0.7698 },
    { name: 'Nsawam', lat: 5.8144, lon: -0.3458 },
    { name: 'Akim Oda', lat: 5.9204, lon: -0.9854 },
    { name: 'Somanya', lat: 6.1048, lon: -0.0148 }
  ]},
  { name: 'Central', towns: [
    { name: 'Cape Coast', lat: 5.1081, lon: -1.2417 },
    { name: 'Winneba', lat: 5.3501, lon: -0.6213 },
    { name: 'Elmina', lat: 5.0859, lon: -1.3506 },
    { name: 'Agona Swedru', lat: 5.5345, lon: -0.7008 },
    { name: 'Kasoa', lat: 5.5326, lon: -0.4375 }
  ]},
  { name: 'Western', towns: [
    { name: 'Takoradi', lat: 4.8874, lon: -1.7519 },
    { name: 'Sekondi', lat: 4.9275, lon: -1.749 },
    { name: 'Tarkwa', lat: 5.3109, lon: -1.9924 },
    { name: 'Axim', lat: 4.8654, lon: -2.2422 },
    { name: 'Bogoso', lat: 5.5687, lon: -2.0055 }
  ]},
  { name: 'Western North', towns: [
    { name: 'Sefwi Wiawso', lat: 6.2053, lon: -2.4882 },
    { name: 'Bibiani', lat: 6.4529, lon: -2.315 },
    { name: 'Enchi', lat: 5.8232, lon: -2.8237 },
    { name: 'Juaboso', lat: 6.3416, lon: -2.8235 }
  ]},
  { name: 'Volta', towns: [
    { name: 'Ho', lat: 6.6127, lon: 0.4689 },
    { name: 'Hohoe', lat: 7.1532, lon: 0.4777 },
    { name: 'Keta', lat: 5.9216, lon: 0.9911 },
    { name: 'Aflao', lat: 6.116, lon: 1.1914 },
    { name: 'Kpando', lat: 6.9972, lon: 0.2937 }
  ]},
  { name: 'Oti', towns: [
    { name: 'Dambai', lat: 8.0676, lon: 0.1795 },
    { name: 'Jasikan', lat: 7.4112, lon: 0.4706 },
    { name: 'Nkwanta', lat: 8.2627, lon: 0.5214 },
    { name: 'Kadjebi', lat: 7.5259, lon: 0.4761 }
  ]},
  { name: 'Northern', towns: [
    { name: 'Tamale', lat: 9.4052, lon: -0.8424 },
    { name: 'Yendi', lat: 9.4466, lon: -0.0035 },
    { name: 'Savelugu', lat: 9.6261, lon: -0.8259 },
    { name: 'Bimbilla', lat: 8.8593, lon: 0.0557 }
  ]},
  { name: 'Savannah', towns: [
    { name: 'Damongo', lat: 9.0851, lon: -1.8201 },
    { name: 'Bole', lat: 9.0325, lon: -2.4895 },
    { name: 'Salaga', lat: 8.5506, lon: -0.5197 },
    { name: 'Sawla', lat: 9.2727, lon: -2.4139 }
  ]},
  { name: 'North East', towns: [
    { name: 'Nalerigu', lat: 10.5255, lon: -0.3702 },
    { name: 'Walewale', lat: 10.3477, lon: -0.8023 },
    { name: 'Gambaga', lat: 10.5309, lon: -0.4382 },
    { name: 'Bunkpurugu', lat: 10.5188, lon: 0.0963 }
  ]},
  { name: 'Upper East', towns: [
    { name: 'Bolgatanga', lat: 10.7854, lon: -0.8487 },
    { name: 'Bawku', lat: 11.0608, lon: -0.2423 },
    { name: 'Navrongo', lat: 10.8928, lon: -1.0884 },
    { name: 'Zebilla', lat: 10.9399, lon: -0.483 }
  ]},
  { name: 'Upper West', towns: [
    { name: 'Wa', lat: 10.0623, lon: -2.5054 },
    { name: 'Tumu', lat: 10.8925, lon: -1.9841 },
    { name: 'Lawra', lat: 10.6428, lon: -2.8931 },
    { name: 'Jirapa', lat: 10.5366, lon: -2.7009 }
  ]},
  { name: 'Bono', towns: [
    { name: 'Sunyani', lat: 7.3384, lon: -2.3309 },
    { name: 'Berekum', lat: 7.4505, lon: -2.5825 },
    { name: 'Dormaa Ahenkro', lat: 7.2712, lon: -2.8733 },
    { name: 'Wenchi', lat: 7.738, lon: -2.1035 }
  ]},
  { name: 'Bono East', towns: [
    { name: 'Techiman', lat: 7.585, lon: -1.9364 },
    { name: 'Kintampo', lat: 8.0537, lon: -1.7289 },
    { name: 'Atebubu', lat: 7.7535, lon: -0.9878 },
    { name: 'Nkoranza', lat: 7.5625, lon: -1.7039 }
  ]},
  { name: 'Ahafo', towns: [
    { name: 'Goaso', lat: 6.8035, lon: -2.5172 },
    { name: 'Bechem', lat: 7.0878, lon: -2.0246 },
    { name: 'Duayaw Nkwanta', lat: 7.1723, lon: -2.1027 },
    { name: 'Kenyasi', lat: 6.9781, lon: -2.3836 }
  ]}
];
var COUNTRY_CITIES = {
  BFA: [
    { name: 'Ouagadougou', lat: 12.3682, lon: -1.5271 },
    { name: 'Bobo-Dioulasso', lat: 11.1766, lon: -4.2961 },
    { name: 'Koudougou', lat: 12.2515, lon: -2.3652 },
    { name: 'Banfora', lat: 10.6427, lon: -4.7526 },
    { name: 'Ouahigouya', lat: 13.581, lon: -2.4177 },
    { name: 'Kaya', lat: 13.0856, lon: -1.084 },
    { name: "Fada N'gourma", lat: 12.0608, lon: 0.3592 },
    { name: 'Dédougou', lat: 12.4629, lon: -3.4601 }
  ],
  CIV: [
    { name: 'Yamoussoukro', lat: 6.82, lon: -5.2776 },
    { name: 'Abidjan', lat: 5.3204, lon: -4.0161 },
    { name: 'Bouaké', lat: 7.689, lon: -5.0284 },
    { name: 'Korhogo', lat: 9.4581, lon: -5.6316 },
    { name: 'San-Pédro', lat: 4.759, lon: -6.6464 },
    { name: 'Daloa', lat: 6.8869, lon: -6.453 },
    { name: 'Man', lat: 7.4103, lon: -7.5504 },
    { name: 'Gagnoa', lat: 6.1335, lon: -5.9511 }
  ],
  IND: [
    { name: 'New Delhi', lat: 28.6139, lon: 77.209 },
    { name: 'Mumbai', lat: 19.055, lon: 72.8692 },
    { name: 'Bengaluru', lat: 12.9768, lon: 77.5901 },
    { name: 'Chennai', lat: 13.0801, lon: 80.2808 },
    { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
    { name: 'Hyderabad', lat: 17.3606, lon: 78.4741 },
    { name: 'Pune', lat: 18.5214, lon: 73.8545 },
    { name: 'Jaipur', lat: 26.9155, lon: 75.819 }
  ],
  KEN: [
    { name: 'Nairobi', lat: -1.3024, lon: 36.8289 },
    { name: 'Mombasa', lat: -4.0505, lon: 39.6672 },
    { name: 'Kisumu', lat: -0.1029, lon: 34.7542 },
    { name: 'Nakuru', lat: -0.2803, lon: 36.0712 },
    { name: 'Eldoret', lat: 0.5198, lon: 35.2715 },
    { name: 'Thika', lat: -1.0366, lon: 37.0775 },
    { name: 'Malindi', lat: -3.2296, lon: 39.9751 },
    { name: 'Kitale', lat: 1.0181, lon: 35.0002 }
  ],
  NGA: [
    { name: 'Abuja', lat: 9.0643, lon: 7.4893 },
    { name: 'Lagos', lat: 6.4551, lon: 3.3942 },
    { name: 'Kano', lat: 11.994, lon: 8.522 },
    { name: 'Ibadan', lat: 7.3784, lon: 3.8972 },
    { name: 'Port Harcourt', lat: 4.7677, lon: 7.0189 },
    { name: 'Kaduna', lat: 10.5183, lon: 7.436 },
    { name: 'Enugu', lat: 6.5536, lon: 7.4143 },
    { name: 'Maiduguri', lat: 11.8395, lon: 13.1536 }
  ],
  ZAF: [
    { name: 'Pretoria', lat: -25.7459, lon: 28.1879 },
    { name: 'Johannesburg', lat: -26.205, lon: 28.0497 },
    { name: 'Cape Town', lat: -33.9288, lon: 18.4172 },
    { name: 'Durban', lat: -29.8618, lon: 31.0099 },
    { name: 'Gqeberha', lat: -33.9619, lon: 25.6187 },
    { name: 'Bloemfontein', lat: -29.1164, lon: 26.2155 },
    { name: 'Polokwane', lat: -23.9058, lon: 29.4614 },
    { name: 'Mbombela', lat: -25.4729, lon: 30.9773 }
  ],
  TZA: [
    { name: 'Dodoma', lat: -6.1791, lon: 35.7468 },
    { name: 'Dar es Salaam', lat: -6.8161, lon: 39.2804 },
    { name: 'Arusha', lat: -3.3697, lon: 36.6881 },
    { name: 'Mwanza', lat: -2.5197, lon: 32.9014 },
    { name: 'Mbeya', lat: -8.9065, lon: 33.4687 },
    { name: 'Morogoro', lat: -6.8162, lon: 37.6694 },
    { name: 'Tanga', lat: -5.0691, lon: 39.0977 },
    { name: 'Moshi', lat: -3.3486, lon: 37.3435 }
  ],
  UGA: [
    { name: 'Kampala', lat: 0.3177, lon: 32.5814 },
    { name: 'Jinja', lat: 0.4353, lon: 33.2056 },
    { name: 'Mbarara', lat: -0.6108, lon: 30.6533 },
    { name: 'Gulu', lat: 2.7702, lon: 32.3044 },
    { name: 'Mbale', lat: 0.9766, lon: 34.2022 },
    { name: 'Masaka', lat: -0.339, lon: 31.7466 },
    { name: 'Entebbe', lat: 0.0612, lon: 32.4699 },
    { name: 'Fort Portal', lat: 0.6562, lon: 30.2779 }
  ],
  ZMB: [
    { name: 'Lusaka', lat: -15.4163, lon: 28.2818 },
    { name: 'Ndola', lat: -12.9693, lon: 28.6366 },
    { name: 'Kitwe', lat: -12.8204, lon: 28.2156 },
    { name: 'Livingstone', lat: -17.8531, lon: 25.8614 },
    { name: 'Chipata', lat: -13.6391, lon: 32.6458 },
    { name: 'Kabwe', lat: -14.4434, lon: 28.4465 },
    { name: 'Chingola', lat: -12.5475, lon: 27.86 },
    { name: 'Solwezi', lat: -12.1821, lon: 26.3991 }
  ]
};

/* ---- town helpers: resolve the farmer's chosen town (or the capital
   default) to coordinates for the weather. Saved profiles from before
   towns existed carry no town — they fall back to the capital. ---- */
function townSlug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
function ghanaRegionTowns(regionName) {
  for (var i = 0; i < GHANA_REGIONS.length; i++) {
    if (GHANA_REGIONS[i].name === regionName) return GHANA_REGIONS[i].towns;
  }
  return GHANA_REGIONS[0].towns;
}
function defaultTown(code) {
  if (code === 'GHA') {
    var t0 = GHANA_REGIONS[0].towns[0];
    return { name: t0.name, region: GHANA_REGIONS[0].name, lat: t0.lat, lon: t0.lon };
  }
  var list = COUNTRY_CITIES[code] || [];
  if (list.length) return { name: list[0].name, region: '', lat: list[0].lat, lon: list[0].lon };
  for (var i = 0; i < COUNTRIES.length; i++) {
    if (COUNTRIES[i].code === code) return { name: COUNTRIES[i].name, region: '', lat: COUNTRIES[i].lat, lon: COUNTRIES[i].lon };
  }
  return { name: '', region: '', lat: null, lon: null };
}
function profileTown() {
  var code = state.profile.country || 'GHA';
  var t = state.profile.town || '';
  var r = state.profile.region || '';
  if (code === 'GHA') {
    for (var i = 0; i < GHANA_REGIONS.length; i++) {
      var towns = GHANA_REGIONS[i].towns;
      for (var j = 0; j < towns.length; j++) {
        if (towns[j].name === t && (!r || GHANA_REGIONS[i].name === r)) {
          return { name: towns[j].name, region: GHANA_REGIONS[i].name, lat: towns[j].lat, lon: towns[j].lon };
        }
      }
    }
    return defaultTown('GHA');
  }
  var list = COUNTRY_CITIES[code] || [];
  for (var k = 0; k < list.length; k++) {
    if (list[k].name === t) return { name: list[k].name, region: '', lat: list[k].lat, lon: list[k].lon };
  }
  return defaultTown(code);
}
function townLabel(t) { return t.region ? t.name + ' · ' + t.region : t.name; }
function weatherCacheKeyFor(code, t) {
  return 'kua-weather-' + code + '-' + townSlug((t.region ? t.region + ' ' : '') + t.name);
}
/* ---- SAMPLE market prices and fallback weather (labelled as samples in the UI).
   Live weather is fetched from MET Norway; these samples are only the
   offline fallback. Live prices come with the next update. ---- */
var SAMPLE_PRICES = {
  BFA: { maize: [22000, '100 kg bag'], catfish: [2500, 'kg'], tilapia: [2200, 'kg'] },
  CIV: { maize: [23000, '100 kg bag'], catfish: [2600, 'kg'], tilapia: [2300, 'kg'] },
  GHA: { maize: [700, '100 kg bag'], catfish: [60, 'kg'], tilapia: [50, 'kg'] },
  IND: { maize: [2600, '100 kg bag'], catfish: [280, 'kg'], tilapia: [240, 'kg'] },
  KEN: { maize: [4800, '90 kg bag'], catfish: [550, 'kg'], tilapia: [480, 'kg'] },
  NGA: { maize: [65000, '100 kg bag'], catfish: [2800, 'kg'], tilapia: [2400, 'kg'] },
  ZAF: { maize: [550, '100 kg bag'], catfish: [120, 'kg'], tilapia: [110, 'kg'] },
  TZA: { maize: [90000, '100 kg bag'], catfish: [9000, 'kg'], tilapia: [8000, 'kg'] },
  UGA: { maize: [140000, '100 kg bag'], catfish: [12000, 'kg'], tilapia: [10000, 'kg'] },
  ZMB: { maize: [650, '50 kg bag'], catfish: [90, 'kg'], tilapia: [75, 'kg'] }
};
var SAMPLE_WEATHER = {
  BFA: { temp: 34, cond: 'Sunny', rain: 10, wind: 14 },
  CIV: { temp: 30, cond: 'Cloudy', rain: 40, wind: 11 },
  GHA: { temp: 31, cond: 'Sunny intervals', rain: 30, wind: 12 },
  IND: { temp: 32, cond: 'Hazy sunshine', rain: 10, wind: 10 },
  KEN: { temp: 26, cond: 'Partly cloudy', rain: 25, wind: 13 },
  NGA: { temp: 32, cond: 'Sunny', rain: 20, wind: 10 },
  ZAF: { temp: 24, cond: 'Partly cloudy', rain: 15, wind: 16 },
  TZA: { temp: 29, cond: 'Sunny intervals', rain: 20, wind: 12 },
  UGA: { temp: 27, cond: 'Rain showers', rain: 55, wind: 9 },
  ZMB: { temp: 28, cond: 'Sunny', rain: 10, wind: 11 }
};
/* Market chip for the home prices card (spec §14): the best-known
   wholesale market for the farmer's country. Display only — the
   prices themselves stay the labelled samples in SAMPLE_PRICES. */
var MARKET_CHIP = {
  'Burkina Faso': 'Ouagadougou · Grand Marché',
  "Côte d'Ivoire": 'Abidjan · Treichville',
  'Ghana': 'Accra · Makola',
  'India': 'Delhi · Azadpur',
  'Kenya': 'Nairobi · Wakulima',
  'Nigeria': 'Lagos · Mile 12',
  'South Africa': 'Joburg · Market',
  'Tanzania': 'Dar es Salaam · Kariakoo',
  'Uganda': 'Kampala · Owino',
  'Zambia': 'Lusaka · Soweto Market'
};

/* ---- live weather: MET Norway Locationforecast 2.0.
   Free, no key. Commercial use allowed (Norwegian Licence for Open
   Government Data / CC BY 4.0) — the app shows "Data from MET Norway".
   Rain is shown in MILLIMETRES, never as a %: this API has no rain
   probability. Cached 3 hours per the MET terms; cached data is always
   labelled "Last updated ...". Offline or fetch failed: the labelled
   sample weather stays on screen. ---- */
var WEATHER_URL = 'https://api.met.no/weatherapi/locationforecast/2.0/complete';
var WEATHER_CACHE_MS = 3 * 60 * 60 * 1000;
var WEATHER_RETRY_MS = 10 * 60 * 1000;
var WEATHER_REFRESH_MS = 15 * 60 * 1000; /* live auto-refresh while the app is open */
var WEATHER_NEAR_KM = 50; /* "Near <town>" only if a listed town is within this distance */
var weatherState = { key: '', entry: null, fetching: false, failedAt: 0 };

/* ---- "Use my location": tap-only, in-memory only. The coordinates are
   never saved (no localStorage, no state) and are sent only to the MET
   Norway forecast request for that one fetch. The region/town picker
   stays the default — location is an extra way to get the forecast. ---- */
var locForecast = null; /* { lat, lon, label } while a location forecast is showing */
function haversineKm(lat1, lon1, lat2, lon2) {
  var R = 6371;
  var dLa = (lat2 - lat1) * Math.PI / 180, dLo = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLa / 2) * Math.sin(dLa / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLo / 2) * Math.sin(dLo / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}
/* Nearest listed town in the farmer's country, for labelling a
   location forecast ("Near Accra"). Ghana uses its regions; other
   countries use their flat town lists. */
function nearestTown(lat, lon) {
  var code = state.profile.country || 'GHA';
  var towns = [];
  if (code === 'GHA') {
    GHANA_REGIONS.forEach(function (r) {
      r.towns.forEach(function (t) { towns.push({ name: t.name, region: r.name, lat: t.lat, lon: t.lon }); });
    });
  } else {
    (COUNTRY_CITIES[code] || []).forEach(function (t) { towns.push({ name: t.name, region: '', lat: t.lat, lon: t.lon }); });
  }
  var best = null, bestD = Infinity;
  towns.forEach(function (t) {
    var d = haversineKm(lat, lon, t.lat, t.lon);
    if (d < bestD) { bestD = d; best = t; }
  });
  return best ? { town: best, km: bestD } : null;
}
/* Where the forecast on screen comes from: the location point while
   one is active, else the farmer's picked town. Location forecasts are
   never cached on the device (cache: false) — the coordinates must not
   be stored, and a cache key would hold them. */
function weatherSource() {
  var c = country();
  if (locForecast) {
    return {
      town: { name: locForecast.label, region: '', lat: locForecast.lat, lon: locForecast.lon },
      key: 'loc:' + locForecast.lat.toFixed(2) + ':' + locForecast.lon.toFixed(2),
      cache: false
    };
  }
  var town = profileTown();
  return { town: town, key: weatherCacheKeyFor(c.code, town), cache: true };
}
function setLocNote(msg) {
  var el = $('weatherLocNote');
  if (!el) return;
  if (msg) { el.textContent = msg; el.hidden = false; } else { el.hidden = true; el.textContent = ''; }
}
/* Tap-only: the phone's location is read once, here, and nowhere else
   — never on page load, never in the background, never repeatedly. */
function useMyLocation() {
  var btn = $('weatherLocBtn');
  if (!navigator.geolocation) {
    setLocNote('Location is not available on this phone — pick your town in your profile instead.');
    return;
  }
  if (btn) btn.disabled = true;
  setLocNote('Getting your location…');
  navigator.geolocation.getCurrentPosition(function (pos) {
    if (btn) btn.disabled = false;
    /* MET Norway rejects 5+ decimals; 4 is plenty for a forecast. */
    var lat = Math.round(pos.coords.latitude * 10000) / 10000;
    var lon = Math.round(pos.coords.longitude * 10000) / 10000;
    var near = nearestTown(lat, lon);
    var label = (near && near.km <= WEATHER_NEAR_KM) ? 'Near ' + near.town.name : 'Your location';
    locForecast = { lat: lat, lon: lon, label: label };
    setLocNote('');
    renderWeather();
    refreshWeatherLive(); /* fetch straight away for the new point */
  }, function (err) {
    if (btn) btn.disabled = false;
    if (err && err.code === 1) setLocNote('Location is off — pick your town in your profile instead.');
    else setLocNote('Could not get your location — pick your town in your profile instead.');
  }, { timeout: 10000, maximumAge: 0 });
}

function loadCachedWeather(key) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (!parsed || !parsed.data || !parsed.data.properties || !parsed.data.properties.timeseries) return null;
    return parsed;
  } catch (e) { return null; }
}
function saveCachedWeather(key, json) {
  try {
    localStorage.setItem(key, JSON.stringify({ fetchedAt: Date.now(), data: json }));
  } catch (e) { /* cache is a nice-to-have; samples cover a full cache */ }
}

/* ---- weather derivation (pure functions; the test harness extracts
   the block between __KUA_WEATHER_DERIVE_START__ and __KUA_WEATHER_DERIVE_END__) ---- */
/* __KUA_WEATHER_DERIVE_START__ */
function localDayKey(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
var SYMBOL_LABELS = {
  clearsky: 'Clear sky', fair: 'Fair', partlycloudy: 'Partly cloudy', cloudy: 'Cloudy',
  lightrainshowers: 'Light rain showers', rainshowers: 'Rain showers', heavyrainshowers: 'Heavy rain showers',
  lightrain: 'Light rain', rain: 'Rain', heavyrain: 'Heavy rain',
  lightsnowshowers: 'Light snow showers', snowshowers: 'Snow showers', heavysnowshowers: 'Heavy snow showers',
  lightsnow: 'Light snow', snow: 'Snow', heavysnow: 'Heavy snow',
  lightsleetshowers: 'Light sleet showers', sleetshowers: 'Sleet showers', heavysleetshowers: 'Heavy sleet showers',
  lightsleet: 'Light sleet', sleet: 'Sleet', heavysleet: 'Heavy sleet',
  lightrainshowersandthunder: 'Rain showers and thunder', rainshowersandthunder: 'Rain and thunder',
  heavyrainshowersandthunder: 'Heavy rain and thunder',
  lightrainandthunder: 'Light rain and thunder', rainandthunder: 'Rain and thunder',
  fog: 'Fog'
};
function symbolLabel(code) {
  if (!code) return '';
  var base = String(code).replace(/_(day|night|polartwilight)$/, '');
  if (SYMBOL_LABELS[base]) return SYMBOL_LABELS[base];
  return base.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, function (c) { return c.toUpperCase(); });
}
/* Derive today + the next 3 days from a Locationforecast response.
   Times are UTC in the response; days are grouped by the farmer's LOCAL
   date on this device. Rain = sum of hourly (next_1_hours)
   precipitation_amount in millimetres. Beyond the hourly range MET only
   sends 6-hour steps: for a day with no next_1_hours data at all, rain
   is the sum of that day's next_6_hours blocks instead (each block
   covers its own 6 hours, so they add up to the day). Never sum both:
   a 6-hour block overlaps the hourly entries inside it. */
function deriveWeather(json, now) {
  now = now || new Date();
  var series = (json && json.properties && json.properties.timeseries) || [];
  var byDay = {};
  var order = [];
  series.forEach(function (e) {
    var t = new Date(e.time);
    if (isNaN(t.getTime())) return;
    var key = localDayKey(t);
    if (!byDay[key]) { byDay[key] = []; order.push(key); }
    byDay[key].push(e);
  });
  if (!order.length) return null;
  /* current conditions: the latest entry at or before now, else the first */
  var current = null;
  for (var i = 0; i < series.length; i++) {
    var t = new Date(series[i].time);
    if (t <= now) current = series[i]; else break;
  }
  if (!current) current = series[0];
  function daySummary(key) {
    var es = byDay[key] || [];
    var high = null, low = null, rain1h = 0, rain6h = 0, has1h = false;
    var symCounts = {};
    es.forEach(function (e) {
      var det = (e.data && e.data.instant && e.data.instant.details) || {};
      if (typeof det.air_temperature === 'number') {
        high = high === null ? det.air_temperature : Math.max(high, det.air_temperature);
        low = low === null ? det.air_temperature : Math.min(low, det.air_temperature);
      }
      var n1 = e.data && e.data.next_1_hours;
      if (n1 && n1.details && typeof n1.details.precipitation_amount === 'number') {
        rain1h += n1.details.precipitation_amount;
        has1h = true;
      }
      var n6 = e.data && e.data.next_6_hours;
      if (n6 && n6.details && typeof n6.details.precipitation_amount === 'number') {
        rain6h += n6.details.precipitation_amount;
      }
      var sym = (n1 && n1.summary && n1.summary.symbol_code) ||
        (e.data && e.data.next_6_hours && e.data.next_6_hours.summary && e.data.next_6_hours.summary.symbol_code);
      if (sym) {
        var base = String(sym).replace(/_(day|night|polartwilight)$/, '');
        symCounts[base] = (symCounts[base] || 0) + 1;
      }
    });
    var cond = '';
    var best = 0;
    Object.keys(symCounts).forEach(function (s) {
      if (symCounts[s] > best) { best = symCounts[s]; cond = s; }
    });
    /* Rain: hourly sums where they exist; 6-hour blocks only for days
       beyond the hourly range (otherwise the day would read 0 mm). */
    return { key: key, high: high, low: low, rain: has1h ? rain1h : rain6h, cond: symbolLabel(cond) };
  }
  var todayKey = localDayKey(now);
  var todayIdx = order.indexOf(todayKey);
  if (todayIdx === -1) { todayKey = order[0]; todayIdx = 0; }
  var todaySum = daySummary(todayKey);
  var curDet = (current.data && current.data.instant && current.data.instant.details) || {};
  var curSym = (current.data && current.data.next_1_hours && current.data.next_1_hours.summary && current.data.next_1_hours.summary.symbol_code) ||
    (current.data && current.data.next_6_hours && current.data.next_6_hours.summary && current.data.next_6_hours.summary.symbol_code);
  var days = [];
  for (var d = 1; d <= 3; d++) {
    var key = order[todayIdx + d];
    if (!key) break;
    var s = daySummary(key);
    var date = new Date(key + 'T12:00:00');
    s.label = d === 1 ? 'Tomorrow' : date.toLocaleDateString('en-GB', { weekday: 'short' });
    days.push(s);
  }
  /* Next hours for the hourly strip: the hourly entries from now on —
     hour, temperature, rain in mm for that hour, condition. Only hourly
     steps are used: stop at the first gap over 70 minutes, which is
     where MET switches to 6-hour steps further out. */
  var hours = [];
  var lastHourT = null;
  for (var h = 0; h < series.length && hours.length < 12; h++) {
    var ht = new Date(series[h].time);
    if (ht < now) continue;
    if (lastHourT && (ht - lastHourT) > 70 * 60 * 1000) break;
    var hdet = (series[h].data && series[h].data.instant && series[h].data.instant.details) || {};
    if (typeof hdet.air_temperature !== 'number') continue;
    var hn1 = series[h].data && series[h].data.next_1_hours;
    var hrain = (hn1 && hn1.details && typeof hn1.details.precipitation_amount === 'number')
      ? hn1.details.precipitation_amount : null;
    var hsym = (hn1 && hn1.summary && hn1.summary.symbol_code) ||
      (series[h].data && series[h].data.next_6_hours && series[h].data.next_6_hours.summary && series[h].data.next_6_hours.summary.symbol_code);
    hours.push({
      label: ht.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      temp: hdet.air_temperature,
      rain: hrain,
      cond: symbolLabel(hsym)
    });
    lastHourT = ht;
  }
  return {
    today: {
      temp: (typeof curDet.air_temperature === 'number') ? curDet.air_temperature : todaySum.high,
      cond: symbolLabel(curSym) || todaySum.cond,
      humidity: (typeof curDet.relative_humidity === 'number') ? curDet.relative_humidity : null,
      windKmh: (typeof curDet.wind_speed === 'number') ? curDet.wind_speed * 3.6 : null,
      rain: todaySum.rain,
      high: todaySum.high,
      low: todaySum.low
    },
    days: days,
    hours: hours
  };
}
/* __KUA_WEATHER_DERIVE_END__ */

/* ---- weather icons: inline SVG only, never emoji. The icon must match
   the condition words next to it — the old static rain cloud showed rain
   even on a clear day. Pale green strokes (Dec 5 — Godwin: "not that
   blue" / "pale green will work"); .weather-ico CSS colours whatever
   SVG sits inside it. Mapped from the condition label so live, cached
   and sample weather all get the right icon. Order matters:
   thunder/snow/rain are checked before cloud. ---- */
var WEATHER_ICON_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var WEATHER_ICON_PARTLY = '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><path d="M8 2.5v1.5M2.5 8h1.5M4.1 4.1l1.1 1.1M11.9 4.1l-1.1 1.1"/><path d="M8 19h10a3 3 0 0 0 .6-5.9 4.4 4.4 0 0 0-8.5-.9A3.2 3.2 0 0 0 8 19z"/></svg>';
var WEATHER_ICON_CLOUD = '<svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/></svg>';
var WEATHER_ICON_RAIN = '<svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/><path d="M8 18l-1 2m6-2l-1 2m6-2l-1 2"/></svg>';
var WEATHER_ICON_THUNDER = '<svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/><path d="M13 16.5l-3 4h2l-1.5 4 4-5h-2l1.5-3z" fill="currentColor" stroke="none"/></svg>';
var WEATHER_ICON_SNOW = '<svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/><circle cx="8" cy="19.5" r="1" fill="currentColor" stroke="none"/><circle cx="13" cy="19.5" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="19.5" r="1" fill="currentColor" stroke="none"/></svg>';
var WEATHER_ICON_FOG = '<svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/><path d="M7 18.5h10M9.5 21.5h7"/></svg>';
var WEATHER_ICON_HAZE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="3.5"/><path d="M12 2.5v1.5M12 15.5v1M5 6.5l1.2 1.2M17.8 6.5l-1.2 1.2M3.5 10h1.5M19 10h1.5"/><path d="M6 19h12M8.5 21.5h7"/></svg>';
function weatherIconFor(cond) {
  var c = String(cond || '').toLowerCase();
  if (/thunder/.test(c)) return WEATHER_ICON_THUNDER;
  if (/snow|sleet/.test(c)) return WEATHER_ICON_SNOW;
  if (/rain|shower/.test(c)) return WEATHER_ICON_RAIN;
  if (/fog/.test(c)) return WEATHER_ICON_FOG;
  if (/haze|hazy/.test(c)) return WEATHER_ICON_HAZE;
  if (/partly|intervals/.test(c)) return WEATHER_ICON_PARTLY;
  if (/cloudy|cloud/.test(c)) return WEATHER_ICON_CLOUD;
  if (/clear|sunny|fair/.test(c)) return WEATHER_ICON_SUN;
  return WEATHER_ICON_PARTLY;
}
function setWeatherIcon(cond) {
  var el = $('weatherIco');
  if (el) el.innerHTML = weatherIconFor(cond);
}
/* ---- stats row under the card (reference layout): rain in mm, humidity,
   wind — real MET Norway values only, never a % rain chance. A dash
   stands in where a value does not exist (sample weather has no rain
   or humidity). Tiny black one-word labels under the values
   (Dec 5 — Godwin: keep it simple). ---- */
var WEATHER_STAT_RAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a5 5 0 0 1 5 5c2 .5 3 2 3 4a4 4 0 0 1-4 4H8a4 4 0 0 1-3-6.5A5 5 0 0 1 12 3z"/><path d="M8 18l-1 2m6-2l-1 2m6-2l-1 2"/></svg>';
var WEATHER_STAT_HUM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>';
var WEATHER_STAT_WIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h9a3 3 0 1 0-3-3M3 12h13a3 3 0 1 1-3 3M3 16h7"/></svg>';
function weatherStatHtml(icon, val, label) {
  return '<div class="weather-stat"><div class="weather-stat-top">' + icon +
    '<span class="weather-stat-val">' + esc(val) + '</span></div>' +
    '<p class="weather-stat-label">' + esc(label) + '</p></div>';
}
function weatherStatsHtml(t) {
  var rain = (typeof t.rain === 'number') ? t.rain.toFixed(1) + ' mm' : '—';
  var hum = (typeof t.humidity === 'number') ? Math.round(t.humidity) + '%' : '—';
  var wind = (typeof t.windKmh === 'number') ? Math.round(t.windKmh) + ' km/h' : '—';
  return weatherStatHtml(WEATHER_STAT_RAIN, rain, 'Rain') +
    weatherStatHtml(WEATHER_STAT_HUM, hum, 'Humidity') +
    weatherStatHtml(WEATHER_STAT_WIND, wind, 'Wind');
}

function fetchWeather(key, town, useCache) {
  if (!town || typeof town.lat !== 'number') return Promise.resolve(null);
  var cached = useCache === false ? null : loadCachedWeather(key);
  if (!navigator.onLine) return Promise.resolve(cached);
  var url = WEATHER_URL + '?lat=' + town.lat + '&lon=' + town.lon;
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error('weather ' + r.status);
    return r.json();
  }).then(function (json) {
    if (!json || !json.properties || !json.properties.timeseries) throw new Error('weather bad data');
    var entry = { fetchedAt: Date.now(), data: json };
    if (useCache !== false) saveCachedWeather(key, json);
    return entry;
  }).catch(function () { return cached; });
}
function maybeFetchWeather(key, town, useCache) {
  if (weatherState.fetching) return;
  var entry = weatherState.entry;
  if (entry && entry.fetchedAt && (Date.now() - entry.fetchedAt) < WEATHER_CACHE_MS) return;
  if (weatherState.failedAt && (Date.now() - weatherState.failedAt) < WEATHER_RETRY_MS) return;
  weatherState.fetching = true;
  fetchWeather(key, town, useCache).then(function (fresh) {
    weatherState.fetching = false;
    if (!fresh) { weatherState.failedAt = Date.now(); return; }
    weatherState.failedAt = 0;
    if (weatherState.key === key) {
      weatherState.entry = fresh;
      renderWeather();
    }
  });
}
/* Live refresh: re-fetch the forecast for whatever is on screen now
   (picked town or location point), ignoring the 3-hour cache — this is
   what the 15-minute timer and the return-to-foreground check call.
   If a location forecast cannot load, fall back to the picked town
   instead of leaving the card stuck. */
function refreshWeatherLive() {
  if (weatherState.fetching) return;
  var src = weatherSource();
  if (!src || !src.town || typeof src.town.lat !== 'number') return;
  weatherState.fetching = true;
  fetchWeather(src.key, src.town, src.cache).then(function (fresh) {
    weatherState.fetching = false;
    if (!fresh) {
      weatherState.failedAt = Date.now();
      if (locForecast) {
        locForecast = null;
        setLocNote('Could not load the forecast for your location — showing your town instead.');
        weatherState.key = '';
        renderWeather();
      }
      return;
    }
    weatherState.failedAt = 0;
    if (weatherState.key === src.key) {
      weatherState.entry = fresh;
      renderWeather();
    }
  });
}
var weatherTimersStarted = false;
function startWeatherTimers() {
  if (weatherTimersStarted) return;
  weatherTimersStarted = true;
  setInterval(function () { if (!document.hidden) refreshWeatherLive(); }, WEATHER_REFRESH_MS);
  setInterval(tickWeatherUpdated, 60000);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    tickWeatherUpdated();
    var last = weatherState.entry && weatherState.entry.fetchedAt;
    if (!last || (Date.now() - last) > WEATHER_REFRESH_MS) refreshWeatherLive();
  });
}
/* "Updated 3 min ago" — the tiny line under the card that shows the
   forecast is current. Older than an hour it shows the clock time
   instead. Kept tiny and black (Dec 5 — Godwin: keep it simple, the
   LIVE badge plus this small line). */
function fmtUpdatedRel(ts) {
  var mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 1) return 'Updated just now';
  if (mins < 60) return 'Updated ' + mins + ' min ago';
  var d = new Date(ts);
  return 'Updated ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}
function tickWeatherUpdated() {
  var el = $('weatherUpdated');
  if (!el || el.hidden) return;
  if (weatherState.entry && weatherState.entry.fetchedAt) el.textContent = fmtUpdatedRel(weatherState.entry.fetchedAt);
}
/* Condition visuals for the card, matched the same way as the icon —
   rain, thunder, snow, fog, haze, partly, cloud, clear. */
function weatherFxClass(cond) {
  var c = String(cond || '').toLowerCase();
  if (/thunder/.test(c)) return 'fx-thunder';
  if (/snow|sleet/.test(c)) return 'fx-snow';
  if (/rain|shower/.test(c)) return 'fx-rain';
  if (/fog/.test(c)) return 'fx-fog';
  if (/haze|hazy/.test(c)) return 'fx-haze';
  if (/partly|intervals/.test(c)) return 'fx-partly';
  if (/cloudy|cloud/.test(c)) return 'fx-cloud';
  if (/clear|sunny|fair/.test(c)) return 'fx-sun';
  return '';
}
function setWeatherFx(cond) {
  var el = $('weatherFx');
  if (el) el.className = 'weather-fx' + (weatherFxClass(cond) ? ' ' + weatherFxClass(cond) : '');
}
function renderWeatherLive(town, live, fetchedAt) {
  var t = live.today;
  $('weatherPlace').textContent = town.name + ' · ' + country().name;
  $('weatherTemp').textContent = Math.round(t.temp) + '°C';
  $('weatherCond').textContent = t.cond;
  setWeatherIcon(t.cond);
  setWeatherFx(t.cond);
  $('weatherLive').hidden = false;
  $('weatherHilo').textContent = (typeof t.high === 'number' && typeof t.low === 'number')
    ? Math.round(t.high) + '°/' + Math.round(t.low) + '°' : '';
  $('weatherStats').innerHTML = weatherStatsHtml(t);
  $('weatherUpdated').textContent = fmtUpdatedRel(fetchedAt);
  $('weatherUpdated').hidden = false;
  $('weatherCredit').hidden = false;
  $('weatherSampleNote').hidden = true;
}
function renderWeatherSample(town, code) {
  var w = SAMPLE_WEATHER[code] || SAMPLE_WEATHER.GHA;
  $('weatherPlace').textContent = town.name + ' · ' + country().name;
  $('weatherTemp').textContent = w.temp + '°C';
  $('weatherCond').textContent = w.cond;
  setWeatherIcon(w.cond);
  setWeatherFx(w.cond);
  $('weatherLive').hidden = true;
  $('weatherHilo').textContent = '';
  $('weatherStats').innerHTML = weatherStatsHtml({ rain: null, humidity: null, windKmh: w.wind });
  $('weatherUpdated').hidden = true;
  $('weatherCredit').hidden = true;
  $('weatherSampleNote').hidden = false;
}
function renderWeather() {
  var c = country();
  var src = weatherSource();
  var town = src.town;
  var key = src.key;
  if (weatherState.key !== key) {
    weatherState.key = key;
    weatherState.entry = src.cache ? loadCachedWeather(key) : null;
    weatherState.fetching = false;
    weatherState.failedAt = 0;
  }
  var live = null;
  if (weatherState.entry && weatherState.entry.data) {
    try { live = deriveWeather(weatherState.entry.data, new Date()); } catch (e) { live = null; }
  }
  if (live && live.today && live.today.temp !== null) {
    renderWeatherLive(town, live, weatherState.entry.fetchedAt);
  } else {
    renderWeatherSample(town, c.code);
  }
  maybeFetchWeather(key, town, src.cache);
}

/* ---- state ---- */
function blankState() {
  return {
    v: 1, onboarded: false,
    profile: { name: '', farm: '', country: '', region: '', town: '', logo: '' },
    types: [],
    animals: [], ponds: [], plots: [], stock: [],
    sales: [], expenses: [], invoices: [], debts: [],
    reminders: [],
    plan: 'free',
    subscriptionId: '',
    subscriptionEnded: false,
    trialEndsAt: null,
    trialUsed: false,
    trialEndPrompted: false,
    testerTrial: false,
    testerCode: '',
    upgradeNotified: false,
    invoiceSeq: 0
  };
}
var state = blankState();

/* Merge a saved state over fresh defaults, so a state saved by an
   older app version (missing fields, or old field names) can never
   crash a render — missing fields just fall back to their defaults. */
function mergeState(parsed) {
  var fresh = blankState();
  Object.keys(fresh).forEach(function (k) {
    if (parsed[k] !== undefined) fresh[k] = parsed[k];
  });
  if (parsed.profile) fresh.profile = Object.assign(blankState().profile, parsed.profile);
  /* The old "pro" plan ($2.99) is now the Farm plan — same price. */
  if (fresh.plan === 'pro') fresh.plan = 'farm';
  if (['free', 'small', 'farm', 'commercial'].indexOf(fresh.plan) === -1) fresh.plan = 'free';
  ['animals', 'ponds', 'plots', 'stock', 'sales', 'expenses', 'invoices', 'debts', 'reminders', 'types'].forEach(function (k) {
    if (!Array.isArray(fresh[k])) fresh[k] = [];
  });
  return fresh;
}
function load() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.v === 1) { state = mergeState(parsed); return; }
    }
  } catch (e) { /* fresh start on corrupt data */ }
}
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    toast('Storage is full — back up your data, then delete a few photos.');
    return false;
  }
}

/* ---- Tiers: Small, Farm, Commercial. There is NO free plan —
   the 7-day free trial is the only free offer. A farm pays the
   HIGHEST step it reaches — the price follows the animal AND the
   size AND the acres, so a cattle farmer never pays the same as a
   rabbit farmer, a 5,000-bird poultry farm never pays the same as
   a 50-bird one, and a 25-acre crop farm never pays the same as a
   2-acre one.
   - Small ($0.99/mo): rabbits and poultry only, up to 50 birds and
     rabbits together, 1 pond, and up to 5 acres of crops.
   - Farm ($2.99/mo): goats, sheep and pigs up to 99; rabbits and
     poultry up to 499; cattle up to 9; ponds up to 4; and up to
     20 acres of crops.
   - Commercial ($19.99/mo): unlimited animals, ponds and acres.
     REQUIRED at 500+ birds/rabbits, 10+ cattle, 100+
     goats/sheep/pigs, 5+ ponds, or over 20 acres.
   Poultry (Chicken, Turkey, Duck, Pigeon — and old records stored
   as "Poultry") are kept in flocks: one record covers the whole
   flock, and the flock counts toward the plan by the number of
   birds. Every other species counts one record per animal.
   The trial: after sign-up the farmer CHOOSES a paid tier first,
   then approves it in PayPal — PayPal verifies the payment method
   and the 7-day free trial begins, with full access like
   Commercial, whatever tier was chosen. Every gate goes through
   canAddAnimals() / canAddPond() / canAddPlot(), so a trial
   unlocks adding exactly like a paid subscription does, and only
   while it lasts. After the trial PayPal charges the monthly price
   automatically unless the farmer cancels in PayPal — the app does
   nothing. If the subscription ends (cancelled, or payment failed)
   the farmer falls to the expired state: their records stay
   visible, read-only, the gates just block adding more, and nothing
   is ever deleted. A farmer with no subscription and no active
   trial — never chose a plan, or trial ended without one — is in
   the same expired state and must choose a plan to add anything. */
var POULTRY_SPECIES = ['Chicken', 'Turkey', 'Duck', 'Pigeon'];
function isPoultry(species) {
  return species === 'Poultry' || POULTRY_SPECIES.indexOf(species) !== -1;
}
function speciesGroup(species) {
  if (isPoultry(species)) return 'poultry';
  if (species === 'Rabbit') return 'rabbit';
  if (species === 'Cattle') return 'cattle';
  return 'medium'; /* Goat, Sheep, Pig, Other */
}
/* How many head one record counts as: a poultry flock counts by its
   bird count; every other animal counts as one. Records without a
   count (old saves) count as one. */
function animalCount(a) {
  if (!isPoultry(a.species)) return 1;
  var c = Number(a.count);
  return (isFinite(c) && c >= 1) ? Math.floor(c) : 1;
}
/* Acres for one plot: the numeric `acres` field (new saves), or the
   leading number of the old free-text `area` ("2 acres" → 2,
   "0.5 acre" → 0.5). Text with no number counts as 0 — never
   invent a number. */
function plotAcres(pl) {
  if (!pl) return 0;
  var n = Number(pl.acres);
  if (isFinite(n) && n > 0) return n;
  var m = String(pl.area || '').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 0;
}
/* Total acres across ALL of the farmer's plots. */
function totalAcres() {
  var t = 0;
  state.plots.forEach(function (pl) { t += plotAcres(pl); });
  return Math.round(t * 100) / 100;
}
/* Format acres with at most 2 decimals: "2 acres", "0.5 acres", "1 acre". */
function fmtAcres(n) {
  var v = Math.round((Number(n) || 0) * 100) / 100;
  return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + (v === 1 ? ' acre' : ' acres');
}
/* Head counts for the whole farm, by group. */
function farmCounts() {
  var c = { birds: 0, rabbits: 0, medium: 0, cattle: 0, individuals: 0, flocks: 0, ponds: state.ponds.length, plots: state.plots.length, acres: 0 };
  state.animals.forEach(function (a) {
    var g = speciesGroup(a.species);
    if (g === 'poultry') { c.birds += animalCount(a); c.flocks++; }
    else if (g === 'rabbit') { c.rabbits++; c.individuals++; }
    else if (g === 'cattle') { c.cattle++; c.individuals++; }
    else { c.medium++; c.individuals++; }
  });
  c.acres = totalAcres();
  return c;
}
function totalHead() {
  var c = farmCounts();
  return c.birds + c.rabbits + c.medium + c.cattle;
}
/* One-line summary of the farm, for the plan card and records note. */
function farmSummary() {
  var c = farmCounts();
  var parts = [];
  if (c.birds) parts.push(c.birds + (c.birds === 1 ? ' bird' : ' birds'));
  if (c.rabbits) parts.push(c.rabbits + (c.rabbits === 1 ? ' rabbit' : ' rabbits'));
  if (c.medium) parts.push(c.medium + ' goats, sheep & pigs');
  if (c.cattle) parts.push(c.cattle + (c.cattle === 1 ? ' cow' : ' cattle'));
  if (c.ponds) parts.push(c.ponds + (c.ponds === 1 ? ' pond' : ' ponds'));
  if (c.acres) parts.push(fmtAcres(c.acres));
  return parts.length ? parts.join(' · ') : 'No animals yet';
}
var TIER_RANK = { free: 0, small: 1, farm: 2, commercial: 3 };
function tierRank(tier) { return TIER_RANK[tier] || 0; }
/* Which paid tier a farm with these counts REQUIRES. The farm pays
   the HIGHER of its animal/pond tier and its acres tier — a mixed
   farm is priced by whichever side is bigger. There is no free
   plan: the lowest tier any farm needs is Small. Small for rabbits
   and poultry and for the first acres (crops start on Small); Farm
   for goats, sheep, pigs, cattle, bigger flocks, extra ponds and
   up to 20 acres; Commercial for genuinely commercial size,
   including over 20 acres. */
function requiredTierFor(c) {
  var small = c.birds + c.rabbits;
  var a = c.acres || 0;
  /* Commercial size is commercial whatever else fits: 500+ birds or
     rabbits, 10+ cattle, 100+ goats/sheep/pigs, 5+ ponds, over 20
     acres. */
  if (small >= 500 || c.cattle >= 10 || c.medium >= 100 || c.ponds >= 5 || a > 20) return 'commercial';
  /* No free plan: every farm needs at least Small. */
  var animalTier = 'small';
  if (c.cattle >= 1 || c.medium >= 1 || c.ponds >= 2 || small >= 51) animalTier = 'farm';
  var acresTier = 'small';
  if (a > 5) acresTier = 'farm';
  return tierRank(animalTier) >= tierRank(acresTier) ? animalTier : acresTier;
}
function requiredTier() {
  return requiredTierFor(farmCounts());
}
/* Which tier the farm would require if this add went ahead. Every
   count the add changes must move together — the group (medium,
   cattle, rabbits, birds) AND the totals (individuals, flocks) —
   or the required-tier check reads stale totals. */
function neededTierForAdd(species, n) {
  var c = farmCounts();
  var g = speciesGroup(species);
  if (g === 'poultry') { c.birds += n; c.flocks += 1; }
  else if (g === 'rabbit') { c.rabbits += n; c.individuals += n; }
  else if (g === 'cattle') { c.cattle += n; c.individuals += n; }
  else { c.medium += n; c.individuals += n; }
  return requiredTierFor(c);
}
function trialActive() {
  return !!state.trialEndsAt && Date.now() < state.trialEndsAt;
}
/* Has this farmer's trial run out? True once the trial end has
   passed — whether or not they went on to subscribe. */
function trialExpired() {
  return !!state.trialUsed && !!state.trialEndsAt && Date.now() >= state.trialEndsAt;
}
/* Is the farmer's CURRENT trial a tester trial (started with a
   tester code)? state.testerTrial stays true after it ends, so the
   expired copy can still say "tester trial" — the "current"
   question needs trialActive() as well. */
function testerTrialActive() {
  return !!state.testerTrial && trialActive();
}
/* Does this farmer have a live paid subscription? A plan set by a
   PayPal approval, and not marked as ended by the farmer. */
function subscriptionActive() {
  return state.plan !== 'free' && !state.subscriptionEnded;
}
/* Can this farmer add or record anything right now? Yes during the
   trial, and yes on a live paid plan. No for everyone else — no
   plan chosen yet, trial ended without a subscription, or the
   subscription ended. Those farmers can still see all their
   records; they just cannot add anything until they choose a plan. */
function hasAccess() {
  return trialActive() || subscriptionActive();
}
/* Why adding is blocked, in the farmer's own situation — so every
   refused add explains itself plainly. */
function noAccessWhy() {
  if (state.subscriptionEnded) return 'Your subscription has ended — resubscribe to keep adding. Your records are still here.';
  if (trialExpired()) return state.testerTrial ? 'Your tester trial has ended — choose a plan to keep adding. Your records are still here.' : 'Your free trial has ended — choose a plan to keep adding. Your records are still here.';
  return 'Choose a plan to start your 7-day free trial — full access for 7 days, then the monthly price.';
}
/* Monthly price of a tier, for trial and reminder copy. */
function tierMonthlyPrice(tier) {
  if (tier === 'commercial') return '$19.99';
  if (tier === 'farm') return '$2.99';
  if (tier === 'small') return '$0.99';
  return '';
}
/* The date the trial ends (and the first charge lands), in plain
   words — e.g. "12 Dec 2026". */
function trialChargeDate() {
  if (!state.trialEndsAt) return '';
  var d = new Date(state.trialEndsAt);
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
}
/* Block creating anything new without access — opens the plans
   sheet instead and explains why. Returns true when the caller
   must stop. Used by every form and button that records something
   new (sales, expenses, invoices, debtor payments, stock, reminders,
   health and weight records). Viewing and editing what is already
   there is never blocked. */
function blockIfNoAccess() {
  if (hasAccess()) return false;
  closeSheets();
  openPlansSheet();
  toast(noAccessWhy());
  return true;
}
/* Can this farm add n more of this species (n = birds for a poultry
   flock, records for every other species)? Returns { ok, need, why }.
   Trial and Commercial can always add. A farmer with no access —
   no plan and no active trial — cannot add anything. Exceeding a
   limit adds 0 and the upgrade sheet opens instead — the caller
   must not create. */
function canAddAnimals(species, n) {
  if (trialActive() || state.plan === 'commercial') return { ok: true };
  if (!hasAccess()) return { ok: false, need: 'small', why: noAccessWhy() };
  n = Math.max(1, Math.floor(Number(n) || 1));
  var c = farmCounts();
  var g = speciesGroup(species);
  if (state.plan === 'small') {
    if (g === 'poultry' || g === 'rabbit') {
      if (c.birds + c.rabbits + n > 50) return { ok: false, need: 'farm', why: 'Small covers up to 50 birds and rabbits. Farm covers up to 499 birds and rabbits, plus goats, sheep and pigs up to 99.' };
      return { ok: true };
    }
    return { ok: false, need: 'farm', why: 'Small covers rabbits and poultry only. Goats, sheep, pigs and cattle need Farm.' };
  }
  if (state.plan === 'farm') {
    if (g === 'poultry' || g === 'rabbit') {
      if (c.birds + c.rabbits + n > 499) return { ok: false, need: 'commercial', why: 'Farm covers up to 499 birds and rabbits. Commercial is unlimited.' };
      return { ok: true };
    }
    if (g === 'cattle') {
      if (c.cattle + n > 9) return { ok: false, need: 'commercial', why: 'Farm covers up to 9 cattle. Commercial is unlimited.' };
      return { ok: true };
    }
    if (c.medium + n > 99) return { ok: false, need: 'commercial', why: 'Farm covers up to 99 goats, sheep and pigs. Commercial is unlimited.' };
    return { ok: true };
  }
  return { ok: false, need: 'small', why: noAccessWhy() };
}
/* Can this farm add anything at all right now (any species)? Used
   before opening the add form, so a farmer at their limit goes
   straight to the upgrade sheet instead of a form they cannot use. */
function canAddAnything() {
  if (trialActive() || state.plan === 'commercial') return true;
  if (!hasAccess()) return false;
  var c = farmCounts();
  if (state.plan === 'small') return c.birds + c.rabbits < 50;
  if (state.plan === 'farm') return c.medium < 99 || c.birds + c.rabbits < 499 || c.cattle < 9;
  return false;
}
/* Can this farm add one more pond? Small holds 1 pond;
   Farm holds up to 4; Commercial is unlimited. */
function canAddPond() {
  if (trialActive() || state.plan === 'commercial') return { ok: true };
  if (!hasAccess()) return { ok: false, need: 'small', why: noAccessWhy() };
  var n = state.ponds.length;
  if (state.plan === 'farm') {
    if (n >= 4) return { ok: false, need: 'commercial', why: 'Farm holds up to 4 ponds. Commercial holds unlimited ponds.' };
    return { ok: true };
  }
  if (n >= 1) return { ok: false, need: 'farm', why: 'Small holds 1 pond. Farm holds up to 4 ponds.' };
  return { ok: true };
}
/* Can this farm add a plot of `acres` acres? Small holds up to 5
   acres in total, Farm up to 20, Commercial is unlimited. Trial
   unlocks like a paid subscription. Exceeding a limit adds 0 and
   the upgrade sheet opens instead — the caller must not create. */
function canAddPlot(acres) {
  if (trialActive() || state.plan === 'commercial') return { ok: true };
  if (!hasAccess()) return { ok: false, need: 'small', why: noAccessWhy() };
  acres = Math.max(0, Number(acres) || 0);
  var limit = state.plan === 'small' ? 5 : 20;
  if (totalAcres() + acres > limit) return { ok: false, need: state.plan === 'small' ? 'farm' : 'commercial', why: state.plan === 'small' ? 'Small covers up to 5 acres of crops. Farm covers up to 20 acres.' : 'Farm covers up to 20 acres of crops. Commercial is unlimited.' };
  return { ok: true };
}
/* Can this farm add ANY crop plot at all? Small holds up to 5 acres
   in total, Farm up to 20 — so the plot button is off once the farm's
   total acres reach the cap. A plot must fit within the remaining
   acres. */
function canAddAnyPlot() {
  if (trialActive() || state.plan === 'commercial') return true;
  if (!hasAccess()) return false;
  return totalAcres() < (state.plan === 'small' ? 5 : 20);
}
/* The next tier above the farmer's current plan — the lowest tier
   that lets them add again. Used when an add is refused before a
   species is known (the Add-animal button), so the upgrade sheet
   opens on the right tier. */
function nextTierUp() {
  if (state.plan === 'free') return 'small';
  if (state.plan === 'small') return 'farm';
  return 'commercial';
}
/* Is this farm at (or over) its plan limit? Only for farmers ON a
   paid plan: true when the farm already needs a higher tier than it
   is on, or when nothing more can be added under the plan at all —
   every capped add is full. While true, the add buttons, the Sell /
   Invoice / reminder shortcuts, and the My Farm, Stock and Money
   tabs are all off — the farmer can still see Home and Profile and
   open the plans sheet, and nothing is deleted: the records are all
   still on the phone and come back the moment the farmer upgrades.
   A farmer with NO plan (no trial, trial ended, subscription
   ended) is NOT over a limit — their tabs stay open so their
   records stay visible, read-only, and the gates alone block
   adding. Trial and Commercial are never over the limit. */
function isOverPlanLimit() {
  if (trialActive() || state.plan === 'commercial') return false;
  if (state.plan === 'free') return false;
  /* No access at all (trial ended, or subscription ended) is NOT
     "over the limit": those farmers keep Records / Stock / Money
     open, read-only. Only a paid farm that has outgrown its tier
     shuts its tabs. */
  if (!hasAccess()) return false;
  if (tierRank(requiredTier()) > tierRank(state.plan)) return true;
  return !canAddAnything() && !canAddPond().ok && !canAddAnyPlot();
}
/* The tier a refused add actually needs, so the upgrade sheet opens
   on it with the "Recommended" tag. Set by a refused add just
   before it opens the sheet; null everywhere else, so the sheet
   falls back to the tier the farm's current counts require.
   Reset whenever the sheets close. */
var upgradeNeedTier = null;
function tierName() {
  if (state.plan === 'commercial') return 'Commercial';
  if (state.plan === 'farm') return 'Farm';
  if (state.plan === 'small') return 'Small';
  return 'No plan';
}
function tierLabel(tier) {
  if (tier === 'commercial') return 'Commercial ($19.99 / month)';
  if (tier === 'farm') return 'Farm ($2.99 / month)';
  if (tier === 'small') return 'Small ($0.99 / month)';
  return 'Small ($0.99 / month)';
}
/* Message shown when the farmer hits a plan limit. Names the tier
   their farm actually needs. */
function limitToast(need) {
  need = need || requiredTier();
  if (need === 'commercial') return 'Your farm needs Commercial — $19.99 / month, unlimited animals, ponds and acres.';
  if (need === 'farm') return 'Your farm needs Farm — $2.99 / month.';
  return 'Small covers up to 50 birds and rabbits together, and up to 5 acres of crops — $0.99 / month.';
}
function trialDaysLeft() {
  if (!state.trialEndsAt) return 0;
  return Math.max(1, Math.ceil((state.trialEndsAt - Date.now()) / 86400000));
}
function trialLabel() {
  var d = trialDaysLeft();
  return d + (d === 1 ? ' day' : ' days');
}

/* ---- utils ---- */
function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function country() {
  for (var i = 0; i < COUNTRIES.length; i++) {
    if (COUNTRIES[i].code === state.profile.country) return COUNTRIES[i];
  }
  return COUNTRIES[2];
}
function money(n) {
  var c = country();
  var v = Number(n) || 0;
  var sign = v < 0 ? '-' : '';
  return sign + c.symbol + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: c.decimals, maximumFractionDigits: c.decimals });
}
function todayStr() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtDate(s) {
  if (!s) return '—';
  var d = new Date(s + 'T00:00:00');
  if (isNaN(d)) return s;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
/* Date-format rule: a date input shows the app's formatted date
   ("4 Dec 2026") as its visible value. The native input stays
   underneath with transparent text, so tapping the field still opens
   the native picker; the display span is pointer-events:none and
   only mirrors the value. Call after any render that injects date
   inputs (animal / pond / plot detail pages). */
function enhanceDateInputs(root) {
  var scope = root || document;
  if (!scope.querySelectorAll) return;
  scope.querySelectorAll('input[type="date"]').forEach(function (input) {
    if (input.getAttribute('data-date-enhanced')) return;
    input.setAttribute('data-date-enhanced', '1');
    var wrap = document.createElement('span');
    wrap.className = 'date-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    var disp = document.createElement('span');
    disp.className = 'date-display';
    disp.setAttribute('aria-hidden', 'true');
    wrap.appendChild(disp);
    var sync = function () {
      if (input.value) { disp.textContent = fmtDate(input.value); disp.classList.remove('date-display--empty'); }
      else { disp.textContent = input.getAttribute('placeholder') || 'Pick a date'; disp.classList.add('date-display--empty'); }
    };
    input.addEventListener('change', sync);
    input.addEventListener('input', sync);
    sync();
  });
}
function daysUntil(s) {
  if (!s) return null;
  var d = new Date(s + 'T00:00:00').getTime();
  return Math.round((d - new Date(todayStr() + 'T00:00:00').getTime()) / 86400000);
}
/* Age from date of birth: "N yrs M mo", or "N mo" under a year.
   No dob recorded: '' (the age segment is omitted, not invented). */
function animalAge(a) {
  if (!a || !a.dob) return '';
  var dob = new Date(a.dob + 'T00:00:00');
  if (isNaN(dob.getTime())) return '';
  var now = new Date();
  var yrs = now.getFullYear() - dob.getFullYear();
  var mos = now.getMonth() - dob.getMonth();
  if (now.getDate() < dob.getDate()) mos--;
  if (mos < 0) { yrs--; mos += 12; }
  if (yrs < 0) return '';
  if (yrs === 0) return mos + ' mo';
  return (yrs === 1 ? '1 yr ' : yrs + ' yrs ') + mos + ' mo';
}
function toast(msg) {
  var t = $('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(t._h);
  t._h = setTimeout(function () { t.hidden = true; }, 2600);
}
function typeLabel(t) {
  return { crop: 'Crop', livestock: 'Livestock', fish: 'Fish', mixed: 'Mixed' }[t] || t;
}
function typesDisplay() {
  if (!state.types.length) return '—';
  if (state.types.length > 1) return 'Mixed Farmer — ' + state.types.map(typeLabel).join(' · ');
  return typeLabel(state.types[0]) + ' Farmer';
}
function hasType(t) { return state.types.indexOf(t) !== -1; }
function moneyTotals() {
  var earned = 0, spent = 0;
  state.sales.forEach(function (s) { earned += Number(s.total) || 0; });
  state.expenses.forEach(function (e) { spent += Number(e.amount) || 0; });
  return { earned: earned, spent: spent, profit: earned - spent };
}

/* ---- weight: format a kg value with at most 2 decimals, e.g. 245, 245.5 ---- */
function fmtKg(n) {
  var v = Number(n) || 0;
  return (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
/* Latest weigh-in of an animal: the entry with the newest date; if
   several share that date, the last one recorded wins. Missing
   weights (animals saved before this feature) count as none. */
function latestWeight(a) {
  var ws = (a && a.weights) || [];
  if (!ws.length) return null;
  var best = ws[0];
  for (var i = 1; i < ws.length; i++) {
    if (ws[i].date >= best.date) best = ws[i];
  }
  return best;
}
/* Weigh-ins sorted oldest first (date, then the order recorded), so
   the first entry is the starting weight and the last is current. */
function weightsSorted(a) {
  var indexed = ((a && a.weights) || []).map(function (w, i) { return { w: w, i: i }; });
  indexed.sort(function (x, y) {
    var d = (x.w.date || '').localeCompare(y.w.date || '');
    return d !== 0 ? d : x.i - y.i;
  });
  return indexed.map(function (x) { return x.w; });
}

/* ---- credit ledger ("Who owes you") ----
   A debt is one credit sale: { id, buyer, amount, paidAmount, date,
   saleRef, invoiceNo }. What a buyer still owes is amount minus
   paidAmount. A debt never disappears when it is settled — it moves
   to the Settled list, so the history stays. */
function debtRemaining(d) {
  return Math.max(0, Math.round(((Number(d.amount) || 0) - (Number(d.paidAmount) || 0)) * 100) / 100);
}
function totalOwed() {
  var t = 0;
  (state.debts || []).forEach(function (d) { t += debtRemaining(d); });
  return Math.round(t * 100) / 100;
}
function debtBuyerKey(name) { return String(name || '').trim().toLowerCase(); }

/* ---- monthly report ----
   Built only from what the cash book already records: sales entries
   (income — a credit sale counts only when it is paid, because the
   payment itself is the cash-book entry) and expense entries.
   Income is grouped by source (the item sold; credit payments and
   invoice payments are their own sources). Expenses are grouped by
   their item text — the only kind the data stores. Groups beyond
   the top 6 merge into "Other"; nothing is guessed. */
function monthName(key) {
  var parts = String(key || '').split('-');
  var y = Number(parts[0]), m = Number(parts[1]);
  var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  if (!y || !m || m < 1 || m > 12) return key || '';
  return names[m - 1] + ' ' + y;
}
function topGroups(groups) {
  var arr = Object.keys(groups).map(function (k) { return { label: k, amount: groups[k] }; });
  arr.sort(function (a, b) { return b.amount - a.amount; });
  if (arr.length <= 6) return arr;
  var top = arr.slice(0, 6);
  var rest = arr.slice(6).reduce(function (s, x) { return s + x.amount; }, 0);
  var other = null;
  top.forEach(function (g) { if (g.label === 'Other') other = g; });
  if (other) other.amount += rest; else top.push({ label: 'Other', amount: rest });
  return top;
}
function reportData(key) {
  var earned = 0, incomeGroups = {};
  state.sales.forEach(function (s) {
    if ((s.date || '').indexOf(key) !== 0) return;
    var t = Number(s.total) || 0;
    earned += t;
    var label = s.kind === 'payment' ? 'Credit payments'
      : s.kind === 'invoice' ? 'Invoice payments'
      : ((s.item || '').trim() || 'Other');
    incomeGroups[label] = (incomeGroups[label] || 0) + t;
  });
  var spent = 0, expGroups = {};
  state.expenses.forEach(function (e) {
    if ((e.date || '').indexOf(key) !== 0) return;
    var a = Number(e.amount) || 0;
    spent += a;
    var label = (e.item || '').trim() || 'Other';
    expGroups[label] = (expGroups[label] || 0) + a;
  });
  return { earned: earned, spent: spent, profit: earned - spent, income: topGroups(incomeGroups), expenses: topGroups(expGroups) };
}
function reportShareText() {
  var key = state._reportMonth || todayStr().slice(0, 7);
  var d = reportData(key);
  var lines = [
    'Kua Farmers App — ' + monthName(key),
    'Earned: ' + money(d.earned),
    'Spent: ' + money(d.spent),
    'Profit: ' + money(d.profit)
  ];
  if (d.income.length) lines.push('Income: ' + d.income.map(function (g) { return g.label + ' ' + money(g.amount); }).join('; '));
  if (d.expenses.length) lines.push('Expenses: ' + d.expenses.map(function (g) { return g.label + ' ' + money(g.amount); }).join('; '));
  if (!d.income.length && !d.expenses.length) lines.push('No sales or expenses this month.');
  return lines.join('\n');
}

/* ---- Farm Analytics ----
   Four sections, all computed live from the farmer's own records —
   never invented. Money reuses reportData(); growth uses weightsSorted()
   and latestWeight(); records and practices count what the animal
   records actually hold. Empty states stay honest: no records, no
   chart. */
function lastSixMonths() {
  var out = [];
  var d = new Date();
  var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (var i = 5; i >= 0; i--) {
    var m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push({ key: m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0'), label: names[m.getMonth()] });
  }
  return out;
}
function analyticsMoney() {
  var months = lastSixMonths();
  var byMonth = [], incomeGroups = {}, expGroups = {}, earned = 0, spent = 0;
  months.forEach(function (mo) {
    var d = reportData(mo.key);
    earned += d.earned; spent += d.spent;
    byMonth.push({ label: mo.label, earned: d.earned, spent: d.spent, profit: d.profit });
    d.income.forEach(function (g) { incomeGroups[g.label] = (incomeGroups[g.label] || 0) + g.amount; });
    d.expenses.forEach(function (g) { expGroups[g.label] = (expGroups[g.label] || 0) + g.amount; });
  });
  return { months: byMonth, earned: earned, spent: spent, profit: earned - spent, income: topGroups(incomeGroups), expenses: topGroups(expGroups) };
}
function speciesLabel(s, n) {
  var map = { Goat: ['goat', 'goats'], Sheep: ['sheep', 'sheep'], Cattle: ['head of cattle', 'cattle'], Pig: ['pig', 'pigs'], Rabbit: ['rabbit', 'rabbits'], Chicken: ['bird', 'birds'], Turkey: ['bird', 'birds'], Duck: ['bird', 'birds'], Pigeon: ['bird', 'birds'], Other: ['animal', 'animals'] };
  var pair = map[s] || map.Other;
  return n + ' ' + (n === 1 ? pair[0] : pair[1]);
}
function analyticsGrowth() {
  var counts = {};
  state.animals.forEach(function (a) { counts[a.species] = (counts[a.species] || 0) + animalCount(a); });
  var gains = [], totalGain = 0, weighed = 0;
  state.animals.forEach(function (a) {
    var ws = weightsSorted(a);
    if (ws.length) weighed++;
    if (ws.length >= 2) {
      var gain = Math.round((Number(ws[ws.length - 1].kg) - Number(ws[0].kg)) * 100) / 100;
      totalGain += gain;
      gains.push({ name: a.name, species: a.species, gain: gain });
    }
  });
  gains.sort(function (x, y) { return y.gain - x.gain; });
  return { counts: counts, totalGain: Math.round(totalGain * 100) / 100, weighed: weighed, gains: gains.slice(0, 5) };
}
function analyticsRecords() {
  var n = state.animals.length, w = 0, d = 0, v = 0;
  state.animals.forEach(function (a) {
    if ((a.weights || []).length) w++;
    if (a.dob) d++;
    if ((a.vaccinations || []).length) v++;
  });
  if (!n) return { n: 0, score: null };
  return {
    n: n,
    score: Math.round(((w + d + v) / (3 * n)) * 100),
    weight: { pct: Math.round(w / n * 100), have: w },
    dob: { pct: Math.round(d / n * 100), have: d },
    vac: { pct: Math.round(v / n * 100), have: v }
  };
}
function analyticsPractices() {
  var n = state.animals.length, vac = 0, recent = 0;
  var cutoff = Date.now() - 30 * 86400000;
  state.animals.forEach(function (a) {
    if ((a.vaccinations || []).length) vac++;
    var lw = latestWeight(a);
    if (lw && lw.date) {
      var t = new Date(lw.date + 'T00:00:00').getTime();
      if (!isNaN(t) && t >= cutoff) recent++;
    }
  });
  if (!n) return { n: 0, vac: null, recent: null };
  return { n: n, vac: { pct: Math.round(vac / n * 100), have: vac }, recent: { pct: Math.round(recent / n * 100), have: recent } };
}
function anBarChart(months) {
  var max = 0;
  months.forEach(function (m) { max = Math.max(max, m.earned, m.spent); });
  if (!max) return '';
  var W = 360, H = 150, padB = 22, padT = 18, groupW = W / months.length, barW = 12, gap = 3, y0 = H - padB;
  var parts = ['<svg class="an-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly income and expenses chart">'];
  months.forEach(function (m, i) {
    var cx = i * groupW + groupW / 2;
    var hE = m.earned > 0 ? Math.max(2, (m.earned / max) * (H - padB - padT)) : 0;
    var hS = m.spent > 0 ? Math.max(2, (m.spent / max) * (H - padB - padT)) : 0;
    parts.push('<rect x="' + (cx - barW - gap) + '" y="' + (y0 - hE).toFixed(1) + '" width="' + barW + '" height="' + hE.toFixed(1) + '" rx="3" fill="#115740"/>');
    parts.push('<rect x="' + (cx + gap) + '" y="' + (y0 - hS).toFixed(1) + '" width="' + barW + '" height="' + hS.toFixed(1) + '" rx="3" fill="#c0392b"/>');
    parts.push('<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle" class="an-chart-label">' + m.label + '</text>');
  });
  parts.push('</svg>');
  return parts.join('');
}
function anDonut(pct) {
  var C = 2 * Math.PI * 54, off = C * (1 - pct / 100);
  return '<svg class="an-donut" viewBox="0 0 140 140" role="img" aria-label="Records score ' + pct + ' percent">' +
    '<circle cx="70" cy="70" r="54" fill="none" stroke="#e2ece1" stroke-width="14"/>' +
    '<circle cx="70" cy="70" r="54" fill="none" stroke="#115740" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 70 70)"/>' +
    '<text x="70" y="68" text-anchor="middle" class="an-donut-num">' + pct + '%</text>' +
    '<text x="70" y="88" text-anchor="middle" class="an-donut-sub">complete</text></svg>';
}
function anSplitDonut(earned, spent) {
  var total = earned + spent;
  if (!total) return '';
  var C = 2 * Math.PI * 54;
  var eShare = earned / total, sShare = spent / total;
  var donut = '<svg class="an-donut" viewBox="0 0 140 140" role="img" aria-label="Income versus expenses">' +
    '<circle cx="70" cy="70" r="54" fill="none" stroke="#e2ece1" stroke-width="14"/>' +
    '<circle cx="70" cy="70" r="54" fill="none" stroke="#115740" stroke-width="14" stroke-dasharray="' + (eShare * C).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 70 70)"/>' +
    '<circle cx="70" cy="70" r="54" fill="none" stroke="#c0392b" stroke-width="14" stroke-dasharray="' + (sShare * C).toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-eShare * C).toFixed(1) + '" transform="rotate(-90 70 70)"/>' +
    '</svg>';
  var legend = '<ul class="an-split-legend">' +
    '<li><i style="background:#115740"></i>Income<b>' + money(earned) + '</b></li>' +
    '<li><i style="background:#c0392b"></i>Expenses<b>' + money(spent) + '</b></li></ul>';
  return '<div class="an-split">' + donut + legend + '</div>';
}
function anMeter(label, pct, detail) {
  return '<div class="an-meter-row"><div class="an-meter-head"><span>' + esc(label) + '</span><b>' + pct + '%</b></div>' +
    '<div class="an-meter"><div class="an-meter-fill" style="width:' + pct + '%"></div></div>' +
    (detail ? '<p class="an-meter-detail">' + esc(detail) + '</p>' : '') + '</div>';
}
function anCatRows(groups) {
  if (!groups.length) return '<p class="an-empty">Nothing yet.</p>';
  var max = 0;
  groups.forEach(function (g) { max = Math.max(max, g.amount); });
  return groups.map(function (g) {
    var w = max ? Math.round(g.amount / max * 100) : 0;
    return '<div class="an-cat-row"><span class="an-cat-label">' + esc(g.label) + '</span><span class="an-cat-bar"><span style="width:' + w + '%"></span></span><b class="an-cat-val">' + money(g.amount) + '</b></div>';
  }).join('');
}
function renderAnalytics() {
  var m = analyticsMoney(), g = analyticsGrowth(), r = analyticsRecords(), p = analyticsPractices();
  var owed = totalOwed();
  var html = '';
  /* Top stat tiles (layout inspiration: the reference dashboard's
     tiles row) — all live numbers from the farmer's records. */
  html += '<div class="an-tiles">' +
    '<div class="an-tile"><span class="an-tile-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 16c-1 0-2-1-2-2s1-2 2-2 2 1 2 2-1 2-2 2zm16 0c-1 0-2-1-2-2s1-2 2-2 2 1 2 2-1 2-2 2zM6 14l2-5h8l2 5M9 9V7m6 2V7M7 14v4m10-4v4M9 18h6"/></svg></span><div><div class="an-tile-value">' + totalHead() + '</div><div class="an-tile-label">Animals</div></div></div>' +
    '<div class="an-tile"><span class="an-tile-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 12c3-4 7-6 10-6 4 0 7 3 8 6-1 3-4 6-8 6-3 0-7-2-10-6zm10-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg></span><div><div class="an-tile-value">' + state.ponds.length + '</div><div class="an-tile-label">Fish ponds</div></div></div>' +
    '<div class="an-tile"><span class="an-tile-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1-1.5-2-3-2s-3 .8-3 2 1 1.5 3 2 3 1 3 2-1.5 2-3 2-3-.8-3-2"/></svg></span><div><div class="an-tile-value">' + ((m.earned === 0 && m.spent === 0) ? '—' : money(m.profit)) + '</div><div class="an-tile-label">Profit · 6 months</div></div></div>' +
    '<div class="an-tile"><span class="an-tile-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l4 4L19 6"/></svg></span><div><div class="an-tile-value">' + (r.score === null ? '—' : r.score + '%') + '</div><div class="an-tile-label">Records complete</div></div></div></div>';
  /* 1 — Money health */
  html += '<div class="card"><div class="card-head"><p class="card-eyebrow">Money health</p></div>';
  if (m.earned === 0 && m.spent === 0) {
    html += '<p class="an-empty">No sales or expenses in the last 6 months. Record a sale or an expense and your money chart will appear here.</p>';
  } else {
    html += '<div class="an-kpi">' +
      '<div class="an-kpi-cell"><div class="an-kpi-label">Earned</div><div class="an-kpi-value">' + money(m.earned) + '</div></div>' +
      '<div class="an-kpi-cell"><div class="an-kpi-label">Spent</div><div class="an-kpi-value red">' + money(m.spent) + '</div></div>' +
      '<div class="an-kpi-cell"><div class="an-kpi-label">Profit</div><div class="an-kpi-value' + (m.profit < 0 ? ' red' : '') + '">' + money(m.profit) + '</div></div></div>' +
      '<p class="an-meter-detail">Last 6 months.</p>' +
      anBarChart(m.months) +
      '<p class="an-legend"><span><i style="background:#115740"></i>Income</span><span><i style="background:#c0392b"></i>Expenses</span></p>' +
      '<p class="an-subhead">Where the money went</p>' + anSplitDonut(m.earned, m.spent) +
      '<p class="an-subhead">Top income</p>' + anCatRows(m.income) +
      '<p class="an-subhead">Top expenses</p>' + anCatRows(m.expenses);
  }
  if (owed > 0) html += '<p class="an-subhead">Owed to you</p><div class="kv"><span>Money buyers still owe</span><b>' + money(owed) + '</b></div>';
  html += '</div>';
  /* 2 — Growth */
  html += '<div class="card"><div class="card-head"><p class="card-eyebrow">Growth</p></div>';
  if (!state.animals.length) {
    html += '<p class="an-empty">No animals yet. Add animals to see your herd and their weight gain here.</p>';
  } else {
    html += '<p class="an-subhead">Herd size</p>' + Object.keys(g.counts).map(function (s) {
      return '<div class="kv"><span>' + esc(s) + '</span><b>' + speciesLabel(s, g.counts[s]) + '</b></div>';
    }).join('');
    html += '<p class="an-subhead">Weight gain</p>';
    if (g.weighed === 0) {
      html += '<p class="an-empty">No weights recorded yet. Weigh your animals and their growth will show here.</p>';
    } else {
      html += '<div class="kv"><span>Total gain</span><b>' + (g.totalGain > 0 ? '+' : '') + fmtKg(g.totalGain) + ' kg</b></div>' +
        '<div class="kv"><span>Animals weighed</span><b>' + g.weighed + ' of ' + state.animals.length + '</b></div>';
      if (g.gains.length) {
        html += '<p class="an-subhead">Biggest gains</p>' + g.gains.map(function (x) {
          return '<div class="kv"><span>' + esc(x.name) + ' (' + esc(x.species) + ')</span><b>' + (x.gain > 0 ? '+' : '') + fmtKg(x.gain) + ' kg</b></div>';
        }).join('');
      }
    }
  }
  html += '</div>';
  /* 3 — Records */
  html += '<div class="card"><div class="card-head"><p class="card-eyebrow">Records</p></div>';
  if (r.score === null) {
    html += '<p class="an-empty">No animals yet. Add animals and keep their weight, birth date and vaccinations here — this score shows how complete your records are.</p>';
  } else {
    html += '<div class="an-donut-wrap">' + anDonut(r.score) + '<p class="an-donut-note">Your records are ' + r.score + '% complete. The fuller your records, the better your farm decisions.</p></div>' +
      anMeter('Weight recorded', r.weight.pct, r.weight.have + ' of ' + r.n + ' animals have a weight') +
      anMeter('Date of birth recorded', r.dob.pct, r.dob.have + ' of ' + r.n + ' animals have a birth date') +
      anMeter('Vaccinations recorded', r.vac.pct, r.vac.have + ' of ' + r.n + ' animals have a vaccination');
  }
  html += '</div>';
  /* 4 — Good practices */
  html += '<div class="card"><div class="card-head"><p class="card-eyebrow">Good practices</p></div>';
  if (p.vac === null) {
    html += '<p class="an-empty">No animals yet. Vaccination and weighing habits will show here once you have animals.</p>';
  } else {
    html += anMeter('Vaccination coverage', p.vac.pct, p.vac.have + ' of ' + p.n + ' animals have at least one vaccination') +
      anMeter('Weighed in the last 30 days', p.recent.pct, p.recent.have + ' of ' + p.n + ' animals weighed recently');
  }
  html += '</div>';
  $('analyticsBody').innerHTML = html;
}
function openAnalytics() {
  renderAnalytics();
  var pg = $('analyticsPage');
  if (pg) pg.hidden = false;
  window.scrollTo(0, 0);
}
function hideAnalyticsPage() {
  var pg = $('analyticsPage');
  if (pg) pg.hidden = true;
  document.body.style.overflow = '';
}

/* ---- sheets ---- */
var openSheetId = null;
function openSheet(id) {
  closeSheets();
  openSheetId = id;
  $(id).hidden = false;
  $('sheetBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
  if (id === 'sheet-upgrade') { upgradeOpenTier = null; renderUpgradeSheet(); }
}
function closeSheets() {
  upgradeNeedTier = null;
  upgradeShowTrialEnded = false;
  if (openSheetId) {
    /* Closing a detail sheet leaves that detail — forget it, so a
       refresh does not reopen a record the farmer already closed. */
    if (openSheetId === 'sheet-pond-detail' || openSheetId === 'sheet-plot-detail' ||
        openSheetId === 'sheet-invoice-view' || openSheetId === 'sheet-debt') {
      currentDetail = null;
      saveView();
    }
    $(openSheetId).hidden = true; openSheetId = null;
  }
  $('sheetBackdrop').hidden = true;
  document.body.style.overflow = '';
}
var confirmCb = null;
function askConfirm(text, cb) {
  $('confirmText').textContent = text;
  confirmCb = cb;
  openSheet('sheet-confirm');
}

/* ---- image handling: resize to keep on-device storage small ---- */
function fileToDataUrl(file, maxSize, cb) {
  var reader = new FileReader();
  reader.onload = function () {
    var img = new Image();
    img.onload = function () {
      var w = img.width, h = img.height;
      var scale = Math.min(1, maxSize / Math.max(w, h));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; /* JPEG has no transparency: white backing */
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      cb(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = function () { cb(null); };
    img.src = reader.result;
  };
  reader.onerror = function () { cb(null); };
  reader.readAsDataURL(file);
}

/* ---- onboarding ---- */
var obTypes = {};
var obLogoData = '';
function obRefreshTypes() {
  var cards = document.querySelectorAll('#obTypes .type-card');
  cards.forEach(function (card) {
    var t = card.getAttribute('data-type');
    var on = t === 'mixed'
      ? (obTypes.crop && obTypes.livestock && obTypes.fish)
      : !!obTypes[t];
    card.classList.toggle('selected', !!on);
  });
}
function obSelectedTypes() {
  var list = [];
  ['crop', 'livestock', 'fish'].forEach(function (t) { if (obTypes[t]) list.push(t); });
  return list;
}
function fillCountrySelect(sel, current) {
  sel.innerHTML = '<option value="" selected>Select your country</option>';
  COUNTRIES.forEach(function (c) {
    var o = document.createElement('option');
    o.value = c.code;
    o.textContent = c.name + ' (' + c.currency + ')';
    if (c.code === current) o.selected = true;
    sel.appendChild(o);
  });
}
/* Region + town pickers. Ghana: pick a region first, then a town in
   it. Other countries: one flat town list, capital first and default.
   The town select always ends up with a value once a country is
   chosen — the capital is the default, so a farmer who never touches
   it still gets the capital's forecast. */
function fillRegionSelect(sel, current) {
  sel.innerHTML = '';
  GHANA_REGIONS.forEach(function (r) {
    var o = document.createElement('option');
    o.value = r.name;
    o.textContent = r.name + ' Region';
    if (r.name === current) o.selected = true;
    sel.appendChild(o);
  });
}
function fillTownSelect(sel, code, region, current) {
  var towns = [];
  if (code === 'GHA') {
    towns = ghanaRegionTowns(region);
    if (!towns.length) towns = ghanaRegionTowns(GHANA_REGIONS[0].name);
  } else {
    towns = COUNTRY_CITIES[code] || [];
  }
  sel.innerHTML = '';
  towns.forEach(function (t) {
    var o = document.createElement('option');
    o.value = t.name;
    o.textContent = t.name;
    if (t.name === current) o.selected = true;
    sel.appendChild(o);
  });
  if (!current && towns.length) sel.value = towns[0].name;
}
function syncLocation(prefix, fromState) {
  var cc = $(prefix + 'Country').value;
  var isGhana = cc === 'GHA';
  $(prefix + 'RegionRow').hidden = !isGhana;
  if (isGhana) {
    var region = fromState ? (state.profile.region || 'Greater Accra') : ($(prefix + 'Region').value || 'Greater Accra');
    fillRegionSelect($(prefix + 'Region'), region);
    fillTownSelect($(prefix + 'Town'), 'GHA', region, fromState ? (state.profile.town || '') : '');
  } else if (cc) {
    fillTownSelect($(prefix + 'Town'), cc, '', fromState ? (state.profile.town || '') : '');
  } else {
    $(prefix + 'Town').innerHTML = '<option value="" selected>Select your country first</option>';
  }
}
function initOnboarding() {
  fillCountrySelect($('obCountry'), '');
  $('obCountry').addEventListener('change', function () { syncLocation('ob', false); });
  $('obRegion').addEventListener('change', function () { fillTownSelect($('obTown'), 'GHA', $('obRegion').value, ''); });
  document.querySelectorAll('#obTypes .type-card').forEach(function (card) {
    card.addEventListener('click', function () {
      var t = card.getAttribute('data-type');
      if (t === 'mixed') {
        var all = obTypes.crop && obTypes.livestock && obTypes.fish;
        obTypes = all ? {} : { crop: true, livestock: true, fish: true };
      } else {
        obTypes[t] = !obTypes[t];
      }
      obRefreshTypes();
    });
  });
  obRefreshTypes();
  $('obLogoInput').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    fileToDataUrl(f, 512, function (url) {
      if (!url) { toast('That image could not be read. Try another one.'); return; }
      obLogoData = url;
      $('obLogoPreview').innerHTML = '<img src="' + esc(url) + '" alt="Farm logo preview" style="width:100%;height:100%;object-fit:cover;border-radius:14px">';
    });
  });
  $('onboardForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('obError');
    var name = $('obName').value.trim();
    var farm = $('obFarm').value.trim();
    var ccode = $('obCountry').value;
    var types = obSelectedTypes();
    if (!name) { err.textContent = 'Please enter your name.'; err.hidden = false; return; }
    if (!farm) { err.textContent = 'Please enter your farm name.'; err.hidden = false; return; }
    if (!ccode) { toast('Choose your country so Kua can set your currency.'); return; }
    if (!types.length) { err.textContent = 'Pick at least one kind of farming to start.'; err.hidden = false; return; }
    err.hidden = true;
    state.profile = { name: name, farm: farm, country: ccode, region: ccode === 'GHA' ? $('obRegion').value : '', town: $('obTown').value, logo: obLogoData };
    state.types = types;
    state.onboarded = true;
    save();
    enterApp();
    /* Plan first: a new farmer chooses a tier before anything else —
       the 7-day free trial starts once PayPal approves the chosen
       plan. There is no free plan to sit on. */
    openPlansSheet();
    maybeOpenUpgradeFromHash();
    var firstName = name.split(' ')[0];
    toast('Welcome, ' + firstName + '! Your farm is ready.');
  });
}

/* ---- navigation ---- */
var currentTab = 'home';
var currentRec = 'animals';
function showTab(name) {
  /* A tab that is shut by the plan limit does not open — tapping it
     does nothing. Home and Profile always open. */
  if ((name === 'records' || name === 'stock' || name === 'money') && isOverPlanLimit()) return;
  var adp = $('animalDetailPage');
  if (adp) adp.hidden = true;
  var anp = $('analyticsPage');
  if (anp) anp.hidden = true;
  document.body.style.overflow = '';
  currentTab = name;
  currentDetail = null; /* switching tabs leaves any open detail */
  ['home', 'records', 'stock', 'money', 'profile'].forEach(function (t) {
    $('screen-' + t).hidden = (t !== name);
  });
  document.querySelectorAll('.tab').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-tab') === name);
  });
  render();
  saveView();
  window.scrollTo(0, 0);
}
function showRec(name) {
  currentRec = name;
  document.querySelectorAll('.seg-btn').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-rec') === name);
  });
  ['animals', 'ponds', 'crops'].forEach(function (r) {
    $('rec-' + r).hidden = (r !== name);
  });
  renderRecords();
  saveView();
}
function enterApp() {
  $('onboarding').hidden = true;
  $('app').hidden = false;
  refreshAvatar();
  showTab('home');
}

/* ---- remember where the farmer was ----
   A refresh used to drop the farmer back on Home, even from inside a
   record. The current view — tab, Records segment, and any open
   detail — is saved on every navigation change in its own
   localStorage key (never inside the farm-data state), and restored
   on boot, under the splash, so the saved view is what the splash
   reveals. Deep links (?animal=<id> and #upgrade) run after the
   restore and still win. */
var VIEW_KEY = 'kua-farmers-app-view-v1';
var currentDetail = null; /* { type, id } of the open detail, or null */
function saveView() {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ tab: currentTab, rec: currentRec, detail: currentDetail }));
  } catch (e) { /* private mode: the app still works, it just forgets the view */ }
}
function loadView() {
  try {
    var raw = localStorage.getItem(VIEW_KEY);
    if (!raw) return null;
    var v = JSON.parse(raw);
    if (!v || typeof v !== 'object') return null;
    return v;
  } catch (e) { return null; }
}
function detailExists(d) {
  if (!d || !d.type || d.id == null) return false;
  if (d.type === 'animal') return !!state.animals.find(function (x) { return x.id === d.id; });
  if (d.type === 'pond') return !!state.ponds.find(function (x) { return x.id === d.id; });
  if (d.type === 'plot') return !!state.plots.find(function (x) { return x.id === d.id; });
  if (d.type === 'invoice') return !!state.invoices.find(function (x) { return x.id === d.id; });
  if (d.type === 'debtor') return (state.debts || []).some(function (x) { return debtBuyerKey(x.buyer) === d.id && debtRemaining(x) > 0; });
  return false;
}
function restoreView(saved) {
  var v = saved || loadView();
  if (!v) { saveView(); return; }
  var tab = v.tab;
  if (['home', 'records', 'stock', 'money', 'profile'].indexOf(tab) === -1) tab = 'home';
  /* A tab shut by the plan limit does not reopen — Home instead,
     detail and all. */
  if ((tab === 'records' || tab === 'stock' || tab === 'money') && isOverPlanLimit()) tab = 'home';
  /* A detail only ever belongs to its own tab — anything else in the
     saved view is stale, so it is dropped, never forced open. */
  var d = v.detail;
  if (!((tab === 'records' && (d && (d.type === 'animal' || d.type === 'pond' || d.type === 'plot'))) ||
        (tab === 'money' && (d && (d.type === 'invoice' || d.type === 'debtor'))))) d = null;
  /* The Records segment follows the restored detail, so the list
     behind it matches the record the farmer was in. */
  var rec = 'animals';
  if (d && d.type === 'pond') rec = 'ponds';
  else if (d && d.type === 'plot') rec = 'crops';
  else if (v.rec === 'ponds' || v.rec === 'crops') rec = v.rec;
  showTab(tab);
  if (tab === 'records') showRec(rec);
  if (d && detailExists(d)) {
    if (d.type === 'animal') openAnimalDetail(d.id);
    else if (d.type === 'pond') openPondDetail(d.id);
    else if (d.type === 'plot') openPlotDetail(d.id);
    else if (d.type === 'invoice') openInvoiceView(d.id);
    else if (d.type === 'debtor') openDebtor(d.id);
  }
  saveView();
}

/* Deep link: opening the app with #upgrade (e.g. from the website's
   Pro button) opens the upgrade sheet once the farmer is signed in —
   unless they are already on Commercial, the top tier. */
function maybeOpenUpgradeFromHash() {
  if (window.location.hash === '#upgrade' && state.onboarded && state.plan !== 'commercial') {
    openPlansSheet();
  }
}

/* QR deep link: a scanned tag (or a shared link) lands on
   /a/<animal-id>, and the 404 page redirects here as
   /app/?animal=<id>. If that animal is on this phone, its detail
   screen opens directly (same view as tapping it in Records). If
   not, the farmer is told plainly and the app loads normally.
   The param is consumed once — stripped from the URL — so a later
   re-render can never re-trigger it. The in-app Scan QR path is
   separate (handleScanned) and is unchanged. */
var deepLinkHandled = false;
function maybeOpenAnimalFromQuery() {
  if (deepLinkHandled) return;
  deepLinkHandled = true;
  var id = null;
  try {
    id = new URLSearchParams(window.location.search).get('animal');
  } catch (e) { id = null; }
  if (!id) return;
  /* Consume the param: strip it from the URL without reloading. */
  try {
    var clean = window.location.pathname + window.location.hash;
    window.history.replaceState(null, '', clean);
  } catch (e) { /* file:// or restricted context: flag above still guards */ }
  if (!state.onboarded) return;
  var a = state.animals.find(function (x) { return x.id === id; });
  if (!a) {
    toast("This animal isn't on this phone — open the record in the app.");
    return;
  }
  closeSheets();
  showTab('records');
  showRec('animals');
  openAnimalDetail(a.id);
}

/* ---- home ---- */
function greeting() {
  var h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
function computeReminders() {
  var out = [];
  var today = todayStr();
  state.animals.forEach(function (a) {
    (a.vaccinations || []).forEach(function (v) {
      if (v.nextDue) {
        var d = daysUntil(v.nextDue);
        if (d !== null && d <= 7) {
          out.push({ kind: 'Vaccination', text: (v.name || 'Vaccination') + ' due for ' + a.name, due: v.nextDue, urgent: d <= 2 });
        }
      }
    });
    (a.heat || []).forEach(function (h) {
      var d = daysUntil(h.date);
      if (d !== null && d >= 0 && d <= 3) out.push({ kind: 'Breeding', text: 'Watch ' + a.name + ' for heat', due: h.date, urgent: d === 0 });
    });
  });
  state.ponds.forEach(function (p) {
    if (p.lastFed !== today) {
      out.push({ kind: 'Feeding', text: 'Feed ' + p.name + ' (' + (p.species === 'tilapia' ? 'Tilapia' : 'Catfish') + ')', due: today, urgent: false });
    }
    if (p.harvestBy) {
      var d = daysUntil(p.harvestBy);
      if (d !== null && d >= 0 && d <= 14) {
        out.push({ kind: 'Harvest', text: 'Harvest window for ' + p.name, due: p.harvestBy, urgent: d <= 3 });
      }
    }
  });
  state.plots.forEach(function (pl) {
    if (pl.harvestBy) {
      var d = daysUntil(pl.harvestBy);
      if (d !== null && d >= 0 && d <= 14) {
        out.push({ kind: 'Harvest', text: 'Harvest window for ' + pl.name + ' (' + pl.crop + ')', due: pl.harvestBy, urgent: d <= 3 });
      }
    }
  });
  state.stock.forEach(function (s) {
    if (Number(s.qty) <= Number(s.lowAt || 0) && Number(s.lowAt || 0) > 0) {
      out.push({ kind: 'Low stock', text: s.name + ' is running low (' + s.qty + ' ' + s.unit + ' left)', due: today, urgent: true });
    }
  });
  state.reminders.forEach(function (r) {
    out.push({ kind: 'Reminder', text: r.text, due: r.due, urgent: daysUntil(r.due) <= 1, manual: true, id: r.id, done: !!r.done });
  });
  out.sort(function (a, b) { return (a.due || '').localeCompare(b.due || ''); });
  return out;
}
function renderHome() {
  $('hdrGreet').textContent = greeting();
  $('hdrName').textContent = state.profile.name || 'farmer';
  var c = country();
  renderWeather();
  startWeatherTimers(); /* 15-minute live refresh + return-to-foreground check */
  var p = SAMPLE_PRICES[c.code] || SAMPLE_PRICES.GHA;
  $('priceList').innerHTML =
    '<div class="price-row"><span class="price-name">Maize</span><span class="price-val">' + money(p.maize[0]) + ' <span class="price-unit">/ ' + esc(p.maize[1]) + '</span></span></div>' +
    '<div class="price-row"><span class="price-name">Catfish</span><span class="price-val">' + money(p.catfish[0]) + ' <span class="price-unit">/ ' + esc(p.catfish[1]) + '</span></span></div>' +
    '<div class="price-row"><span class="price-name">Tilapia</span><span class="price-val">' + money(p.tilapia[0]) + ' <span class="price-unit">/ ' + esc(p.tilapia[1]) + '</span></span></div>';
  $('marketChip').textContent = MARKET_CHIP[c.name] || '';
  var t = moneyTotals();
  $('moneyEarned').textContent = money(t.earned);
  $('moneySpent').textContent = money(t.spent);
  $('moneyProfit').textContent = money(t.profit);
  /* "Owed to you" — a fourth money cell, only while anyone owes the
     farmer. Tapping it opens the Money tab, where the debts live. */
  var owed = totalOwed();
  var homeRow = $('homeMoneyRow');
  if (owed > 0) {
    homeRow.classList.add('has-owed');
    var cell = $('moneyOwedCell');
    if (!cell) {
      cell = document.createElement('div');
      cell.className = 'card money-cell money-cell-owed';
      cell.id = 'moneyOwedCell';
      cell.innerHTML = '<p class="money-label">Owed to you</p><p class="money-value gold" id="moneyOwed">—</p>';
      cell.addEventListener('click', function () { showTab('money'); });
      homeRow.appendChild(cell);
    }
    $('moneyOwed').textContent = money(owed);
  } else {
    homeRow.classList.remove('has-owed');
    var oldCell = $('moneyOwedCell');
    if (oldCell) oldCell.remove();
  }
  var rems = computeReminders();
  $('reminderList').innerHTML = rems.length ? rems.map(function (r) {
    var doneBtn = (r.manual && !r.done) ? '<button class="btn btn-ghost btn-small" data-done-reminder="' + r.id + '" type="button">Done</button>' : '';
    var prefix = r.kind === 'Feeding' ? '' : '<strong>' + esc(r.kind) + '.</strong> ';
    return '<li class="reminder-row' + (r.done ? ' reminder-done' : '') + '"><span class="reminder-text reminder-title">' + prefix + esc(r.text) + '</span>' +
      '<span class="pill' + (r.urgent ? ' pill-red' : '') + '">' + fmtDate(r.due) + '</span>' + doneBtn + '</li>';
  }).join('') : '<li class="empty-note">No reminders yet. Add animals, ponds or stock and reminders will appear here.</li>';
  var anyOpen = rems.some(function (r) { return !r.done; });
  $('hdrBellDot').hidden = !anyOpen;
  /* farm at a glance */
  var plural = { Goat: 'goats', Sheep: 'sheep', Cattle: 'cattle', Pig: 'pigs', Rabbit: 'rabbits', Chicken: 'chickens', Turkey: 'turkeys', Duck: 'ducks', Pigeon: 'pigeons', Poultry: 'poultry', Other: 'other animals' };
  var singular = { Goat: 'goat', Sheep: 'sheep', Cattle: 'head of cattle', Pig: 'pig', Rabbit: 'rabbit', Chicken: 'chicken', Turkey: 'turkey', Duck: 'duck', Pigeon: 'pigeon', Poultry: 'bird', Other: 'animal' };
  var speciesCounts = {};
  state.animals.forEach(function (a) { speciesCounts[a.species] = (speciesCounts[a.species] || 0) + animalCount(a); });
  $('tileAnimalsValue').textContent = totalHead() + (totalHead() === 1 ? ' animal' : ' animals');
  $('tileAnimalsSub').textContent = state.animals.length ? Object.keys(speciesCounts).map(function (k) { var n = speciesCounts[k]; return n + ' ' + (n === 1 ? (singular[k] || k.toLowerCase()) : (plural[k] || k.toLowerCase() + 's')); }).join(' · ') : 'No animals yet';
  var totalFish = 0;
  var fishKinds = {};
  state.ponds.forEach(function (p) { totalFish += Number(p.count || 0); fishKinds[p.species === 'tilapia' ? 'tilapia' : 'catfish'] = true; });
  $('tileFishValue').textContent = totalFish.toLocaleString('en-US') + ' fish';
  $('tileFishSub').textContent = state.ponds.length ? state.ponds.length + (state.ponds.length === 1 ? ' pond' : ' ponds') + ' · ' + Object.keys(fishKinds).join(' & ') : 'No fish yet';
  var cropKinds = {};
  state.plots.forEach(function (pl) { if (pl.crop) cropKinds[pl.crop] = true; });
  $('tilePlotsValue').textContent = state.plots.length + (state.plots.length === 1 ? ' plot' : ' plots');
  $('tilePlotsSub').textContent = state.plots.length ? (Object.keys(cropKinds).join(' · ') || 'No crops listed') : 'No plots yet';
  var lowCount = lowStockItems().length;
  $('tileStockValue').textContent = state.stock.length + (state.stock.length === 1 ? ' item' : ' items');
  $('tileStockSub').textContent = state.stock.length ? lowCount + (lowCount === 1 ? ' running low' : ' running low') : 'No items yet';
}

/* ---- "Show more" on long lists (ponds, plots, invoices) ----
   Each long list shows its first 10 rows, with a quiet "Show more"
   button revealing 10 more per tap. Nothing is deleted or reordered
   — the full list is always a tap or two away. The counts are
   view-only (kept in memory while the app is open, never saved);
   they clamp safely if entries are added or deleted. */
var SHOW_MORE_STEP = 10;
var shownCount = {};
function shownRows(key, total) {
  return Math.min(shownCount[key] || SHOW_MORE_STEP, total);
}
function showMoreHtml(key, total) {
  var shown = shownRows(key, total);
  if (total <= shown) return '';
  return '<button class="btn btn-ghost btn-block show-more" type="button" data-show-more="' + key + '">Show more (' + (total - shown) + ' more)</button>';
}

/* ---- Paged navigation on long lists (My Farm, Money, Stock) ----
   Godwin's rule (Dec 5): any list that makes scrolling longer gets
   the same navigation as the blog — round white 3D floating < >
   buttons with a page indicator — instead of a "Show more" that
   stretches the page. 10 items per page, matching the old "latest
   10" convention. NO auto-shuffle here (blog only): records stay
   in their order as today — paging only changes which slice is
   visible. Page numbers are view-only (kept in memory while the
   app is open, never saved); they clamp safely if entries are
   added or deleted. */
var PAGE_SIZE = 10;
var listPage = { animals: 1, stock: 1, cash: 1 };
function pageCount(total) {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}
function curPage(key, total) {
  var p = listPage[key] || 1;
  if (p < 1) p = 1;
  var max = pageCount(total);
  if (p > max) p = max;
  listPage[key] = p;
  return p;
}
function pageSlice(rows, key) {
  var p = curPage(key, rows.length);
  return rows.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
}
function pageNavHtml(key, total) {
  var pages = pageCount(total);
  if (pages <= 1) return '';
  var p = curPage(key, total);
  var dots = '';
  for (var i = 1; i <= pages; i++) {
    dots += '<button class="page-dot' + (i === p ? ' is-active' : '') + '" type="button" data-page-goto="' + key + ':' + i + '" aria-label="Page ' + i + '"' + (i === p ? ' aria-current="true"' : '') + '></button>';
  }
  var chevL = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 5 8 12 15 19"></polyline></svg>';
  var chevR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 5 16 12 9 19"></polyline></svg>';
  return '<div class="page-nav">' +
    '<button class="page-arrow" type="button" data-page-prev="' + key + '" aria-label="Previous page"' + (p <= 1 ? ' disabled' : '') + '>' + chevL + '</button>' +
    '<span class="page-mid"><span class="page-label">Page ' + p + ' of ' + pages + '</span><span class="page-dots">' + dots + '</span></span>' +
    '<button class="page-arrow" type="button" data-page-next="' + key + '" aria-label="Next page"' + (p >= pages ? ' disabled' : '') + '>' + chevR + '</button>' +
    '</div>';
}

/* ---- records ---- */
function renderRecords() {
  $('scanQrBtn').hidden = (currentRec !== 'animals');
  var note = trialActive()
    ? (state.testerTrial ? 'Tester trial — ' + trialLabel() + ' left. Full access.' : 'Free trial — ' + trialLabel() + ' left. Full access.')
    : (state.plan === 'commercial'
      ? 'Commercial plan — unlimited animals, ponds and acres.'
      : (state.plan === 'farm'
        ? 'Farm plan — ' + farmSummary() + '.'
        : (state.plan === 'small'
          ? 'Small plan — ' + farmSummary() + '.'
          : noAccessWhy())));
  $('animalPlanNote').textContent = note;
  /* Animals: newest first — reverse at render time only, so the
     stored order is never changed and there is no shuffle. */
  var animalRows = state.animals.slice().reverse().map(function (a) {
    var vcount = (a.vaccinations || []).length;
    var age = animalAge(a);
    var w = latestWeight(a);
    var thumb = (a.photos && a.photos[0])
      ? '<img class="rec-thumb" src="' + esc(a.photos[0]) + '" alt="">'
      : '<span class="rec-thumb rec-thumb--initial">' + esc((a.name || '?').charAt(0).toUpperCase()) + '</span>';
    return '<li><button class="row-card row-card--animal" type="button" data-open-animal="' + a.id + '">' + thumb +
      '<span class="rec-body"><span class="row-title">' + esc(a.name) + '</span>' +
      '<span class="row-sub">' + esc(a.species) + ' · ' + esc(a.sex) + (isPoultry(a.species) && animalCount(a) > 1 ? ' · ' + animalCount(a).toLocaleString('en-US') + ' birds' : '') + (age ? ' · ' + age : '') + '</span>' +
      '<span class="row-meta"><span class="pill">' + esc(a.tag) + '</span><span class="pill">' + vcount + ' vaccination' + (vcount === 1 ? '' : 's') + '</span>' + (w ? '<span class="pill pill-gold">' + fmtKg(w.kg) + ' kg</span>' : '') + '</span></span>' +
      '</button></li>';
  });
  $('animalList').innerHTML = animalRows.length ? pageSlice(animalRows, 'animals').join('') : '<li class="empty-note">No animals yet. Add your first animal to start its record.</li>';
  $('animalMore').innerHTML = pageNavHtml('animals', animalRows.length);
  var pondRows = state.ponds.map(function (p) {
    var species = p.species === 'tilapia' ? 'Tilapia' : 'Catfish';
    var meta = [p.size || '', p.pondType || '', p.avgWeight ? 'Avg ' + p.avgWeight : '', p.harvestBy ? 'Harvest by ' + fmtDate(p.harvestBy) : ''].filter(function (x) { return x; }).join(' · ');
    return '<li class="pond-card"><button class="row-card" type="button" data-open-pond="' + p.id + '">' +
      '<p class="row-title">' + esc(p.name) + '</p>' +
      '<p class="row-sub"><strong>' + Number(p.count || 0).toLocaleString('en-US') + ' ' + species.toLowerCase() + '</strong>' + (p.stocked ? ' · Stocked ' + fmtDate(p.stocked) : '') + '</p>' +
      (meta ? '<p class="row-sub">' + esc(meta) + '</p>' : '') +
      '<div class="row-meta"><span class="pill">' + esc(p.feed || 'Feeding not set') + '</span>' + (p.lastFed === todayStr() ? '<span class="pill">Fed today</span>' : '<span class="pill pill-gold">Feeding due</span>') + '</div>' +
      '</button><div class="row-actions"><button class="btn btn-ghost btn-small" type="button" data-pond-feed="' + p.id + '">Log feeding</button>' +
      '<button class="btn btn-primary btn-small" type="button" data-pond-sell="' + p.id + '">Sell fish</button></div></li>';
  });
  $('pondList').innerHTML = pondRows.length ? pondRows.slice(0, shownRows('ponds', pondRows.length)).join('') : '<li class="empty-note">No ponds yet. Add your first pond to track stocking, feeding and harvest.</li>';
  $('pondMore').innerHTML = showMoreHtml('ponds', pondRows.length);
  var plotRows = state.plots.map(function (pl) {
    var latest = (pl.notes && pl.notes.length) ? pl.notes[pl.notes.length - 1] : null;
    return '<li><button class="row-card" type="button" data-open-plot="' + pl.id + '">' +
      '<p class="row-title">' + esc(pl.name) + '</p>' +
      '<p class="row-sub">' + esc(pl.crop) + (plotAcres(pl) ? ' · ' + fmtAcres(plotAcres(pl)) : (pl.area ? ' · ' + esc(pl.area) : '')) + (pl.planted ? ' · Planted ' + fmtDate(pl.planted) : '') + '</p>' +
      (latest ? '<p class="row-note">' + esc(latest.text) + '</p>' : '') +
      '<div class="row-meta">' + (pl.stage ? '<span class="pill pill-gold">' + esc(pl.stage) + '</span>' : '') + (pl.harvestBy ? '<span class="pill">Harvest by ' + fmtDate(pl.harvestBy) + '</span>' : '<span class="pill">Growing</span>') + '</div>' +
      '</button></li>';
  });
  $('plotList').innerHTML = plotRows.length ? plotRows.slice(0, shownRows('plots', plotRows.length)).join('') : '<li class="empty-note">No crop plots yet. Add your first plot to track planting and harvest.</li>';
  $('plotMore').innerHTML = showMoreHtml('plots', plotRows.length);
}

/* ---- stock ---- */
function lowStockItems() {
  return state.stock.filter(function (s) { return Number(s.lowAt || 0) > 0 && Number(s.qty) <= Number(s.lowAt); });
}
function renderStock() {
  var low = lowStockItems();
  var banner = $('lowStockBanner');
  if (low.length) {
    banner.hidden = false;
    banner.textContent = 'Running low: ' + low.map(function (s) { return s.name + ' (' + s.qty + ' ' + s.unit + ')'; }).join(', ') + '.';
  } else { banner.hidden = true; }
  var cats = ['Feed', 'Seed', 'Medicine', 'Tools', 'Produce'];
  /* Long stock lists show their first 10 items (in the existing
     category order), with "Show more" revealing 10 more. The
     low-stock banner above is untouched — it always covers all items. */
  var orderedStock = [];
  cats.forEach(function (cat) {
    state.stock.filter(function (s) { return s.category === cat; }).forEach(function (s) { orderedStock.push(s); });
  });
  /* Paged navigation (Dec 5): the same category-aware order as
     "Show more" gave (A23) — the first item of each category comes
     first, then the rest in category order — so page 1 still shows
     every category, and each page of 10 is the next slice of that
     same order. Nothing is deleted or reordered. */
  var displayStock = [];
  cats.forEach(function (cat) {
    var first = orderedStock.find(function (s) { return s.category === cat; });
    if (first) displayStock.push(first);
  });
  orderedStock.forEach(function (s) {
    if (displayStock.indexOf(s) === -1) displayStock.push(s);
  });
  var visibleStock = pageSlice(displayStock, 'stock');
  var html = '';
  cats.forEach(function (cat) {
    var items = visibleStock.filter(function (s) { return s.category === cat; });
    if (!items.length) return;
    html += '<li class="card" style="list-style:none"><p class="card-eyebrow">' + cat + '</p>';
    items.forEach(function (s) {
      var isLow = Number(s.lowAt || 0) > 0 && Number(s.qty) <= Number(s.lowAt);
      var lowBar = '';
      var lowLabel = '';
      if (isLow) {
        var lowW = Math.min(100, (Number(s.qty) / (Number(s.lowAt) * 3)) * 100);
        lowBar = '<div class="low-bar' + (Number(s.qty) === 0 ? ' low-bar-zero' : '') + '" style="width:' + lowW + '%"></div>';
        lowLabel = '<p class="low-bar-label">' + Number(s.qty) + ' ' + esc(s.unit) + ' left · reorder at ' + Number(s.lowAt) + ' ' + esc(s.unit) + '</p>';
      }
      html += '<div class="stock-item"><button class="stock-row" type="button" data-stock-edit="' + s.id + '"><span><b>' + esc(s.name) + '</b>' +
        (isLow ? ' <span class="low-badge">Low stock</span>' : '') +
        (s.price ? '<br><span style="color:var(--muted);font-size:.9rem">Sells at ' + money(s.price) + '</span>' : '') + '</span></button>' + lowBar + lowLabel +
        '<div class="stock-actions"><span class="qty-stepper"><button type="button" data-stock-dec="' + s.id + '" aria-label="Use one">−</button>' +
        '<span class="qty-val">' + Number(s.qty) + ' ' + esc(s.unit) + '</span>' +
        '<button type="button" data-stock-inc="' + s.id + '" aria-label="Add one">+</button></span>' +
        (s.category === 'Produce' ? '<button class="btn btn-primary btn-small" type="button" data-stock-sell="' + s.id + '">Sell</button>' : '') + '</div></div>';
    });
    html += '</li>';
  });
  $('stockList').innerHTML = html || '<li class="empty-note">No stock yet. Add feed, seed, medicine, tools or produce.</li>';
  $('stockMore').innerHTML = pageNavHtml('stock', orderedStock.length);
}

/* ---- money ---- */
function renderMoney() {
  var t = moneyTotals();
  $('mEarned').textContent = money(t.earned);
  $('mSpent').textContent = money(t.spent);
  $('mProfit').textContent = money(t.profit);
  $('mOwed').textContent = money(totalOwed());
  /* quick sale items: produce stock first, then other */
  var sel = $('saleItem');
  var current = sel.value;
  sel.innerHTML = '';
  state.stock.filter(function (s) { return s.category === 'Produce'; }).forEach(function (s) {
    var o = document.createElement('option');
    o.value = 'stock:' + s.id;
    o.textContent = s.name + ' — ' + s.qty + ' ' + s.unit + ' on hand';
    sel.appendChild(o);
  });
  var o2 = document.createElement('option');
  o2.value = '__other';
  o2.textContent = 'Other item…';
  sel.appendChild(o2);
  if (current) sel.value = current;
  syncSalePrice();
  /* cash book: newest first. A credit payment or an invoice payment
     is real cash received, so it shows under its own plain label;
     an ordinary sale keeps the "Sold N × item" label. A credit sale
     itself never appears here — no cash moved until it is paid. */
  var entries = [];
  state.sales.forEach(function (s) {
    var label = (s.kind === 'payment' || s.kind === 'invoice')
      ? s.item
      : 'Sold ' + s.qty + ' × ' + s.item + (s.buyer ? ' — ' + s.buyer : '');
    entries.push({ d: s.date, kind: 'sale', label: label, amount: Number(s.total) || 0 });
  });
  state.expenses.forEach(function (e) { entries.push({ d: e.date, kind: 'expense', label: e.item, amount: -Math.abs(Number(e.amount) || 0) }); });
  entries.sort(function (a, b) { return (b.d || '').localeCompare(a.d || ''); });
  $('cashList').innerHTML = entries.length ? pageSlice(entries, 'cash').map(function (e) {
    var cls = e.amount >= 0 ? 'green' : 'money-out';
    return '<li><div class="mrow"><span class="mrow-title">' + esc(e.label) + '</span><strong class="mrow-amt ' + cls + '">' + (e.amount >= 0 ? '+' : '-') + money(Math.abs(e.amount)) + '</strong></div><div class="mrow-meta"><span>' + fmtDate(e.d) + '</span></div></li>';
  }).join('') : '<li class="empty-note">Nothing yet. Record a sale or an expense and it shows here.</li>';
  $('cashMore').innerHTML = pageNavHtml('cash', entries.length);
  var invoiceRows = state.invoices.slice().reverse();
  $('invoiceList').innerHTML = invoiceRows.length ? invoiceRows.slice(0, shownRows('invoices', invoiceRows.length)).map(function (inv) {
    return '<li><button class="row-card" type="button" data-open-invoice="' + inv.id + '" style="border:0;padding:0;box-shadow:none">' +
      '<span class="mrow"><span class="mrow-title"><strong>' + esc(inv.number) + '</strong> — ' + esc(inv.buyer) + '</span><strong class="mrow-amt">' + money(inv.total) + '</strong></span>' +
      '<span class="mrow-meta"><span>' + fmtDate(inv.date) + '</span>' + (inv.paid ? '<span class="pill">Paid</span>' : '<span class="pill pill-gold">Unpaid</span>') + '</span></button></li>';
  }).join('') : '<li class="empty-note">No invoices yet. Create one for a buyer and share it from here.</li>';
  $('invoiceMore').innerHTML = showMoreHtml('invoices', invoiceRows.length);
  renderDebtors();
  renderReport();
}
/* ---- "Who owes you": one row per buyer with open credit, tap a
   buyer to see their credits and record a payment. Settled debts
   stay listed below, so the history is never lost. ---- */
var settledOpen = false;
function renderDebtors() {
  var debts = state.debts || [];
  var openByBuyer = {};
  var settledByBuyer = {};
  debts.forEach(function (d) {
    var key = debtBuyerKey(d.buyer);
    var rem = debtRemaining(d);
    if (rem > 0) {
      if (!openByBuyer[key]) openByBuyer[key] = { display: d.buyer, total: 0, count: 0 };
      openByBuyer[key].total += rem;
      openByBuyer[key].count += 1;
    } else {
      if (!settledByBuyer[key]) settledByBuyer[key] = { display: d.buyer, total: 0, count: 0 };
      settledByBuyer[key].total += Number(d.amount) || 0;
      settledByBuyer[key].count += 1;
    }
  });
  var openKeys = Object.keys(openByBuyer).sort(function (a, b) { return openByBuyer[b].total - openByBuyer[a].total; });
  var total = openKeys.reduce(function (s, k) { return s + openByBuyer[k].total; }, 0);
  $('debtorsTotal').textContent = money(Math.round(total * 100) / 100);
  $('debtorsList').innerHTML = openKeys.length ? openKeys.map(function (k) {
    var b = openByBuyer[k];
    return '<li><button class="row-card" type="button" data-open-debtor="' + esc(k) + '" style="border:0;padding:0;box-shadow:none">' +
      '<span class="mrow"><span class="mrow-title"><strong>' + esc(b.display) + '</strong></span><strong class="mrow-amt green">' + money(b.total) + '</strong></span>' +
      '<span class="mrow-meta"><span>' + b.count + (b.count === 1 ? ' credit' : ' credits') + ' open</span></span></button></li>';
  }).join('') : '<li class="empty-note">Nobody owes you right now. Credit sales will appear here.</li>';
  var settledKeys = Object.keys(settledByBuyer).sort(function (a, b) { return settledByBuyer[b].total - settledByBuyer[a].total; });
  /* Settled debts live in a closed drop-down (same pattern as the
     pricing-tier drop-downs): the row shows the count, a tap opens
     the full list. Nothing is deleted — the history stays. */
  $('debtorsSettled').innerHTML = settledKeys.length
    ? '<div class="tier-row' + (settledOpen ? ' is-open' : '') + '"><button class="tier-head" type="button" data-settled-toggle aria-expanded="' + settledOpen + '" aria-controls="settledBody">' +
      '<span class="tier-head-text"><span class="tier-name">Settled</span><span class="tier-price">' + settledKeys.length + (settledKeys.length === 1 ? ' buyer' : ' buyers') + ' · Paid in full</span></span>' +
      '<svg class="tier-chev" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div class="tier-body" id="settledBody"' + (settledOpen ? '' : ' hidden') + '><ul class="list-plain">' + settledKeys.map(function (k) {
      var b = settledByBuyer[k];
      return '<li><div class="mrow"><span class="mrow-title">' + esc(b.display) + '</span><strong class="mrow-amt">' + money(b.total) + '</strong></div><div class="mrow-meta"><span>' + b.count + (b.count === 1 ? ' credit' : ' credits') + ' · Paid in full</span></div></li>';
    }).join('') + '</ul></div></div>'
    : '';
}
function renderReport() {
  var key = state._reportMonth || todayStr().slice(0, 7);
  state._reportMonth = key;
  var m = $('reportMonth');
  if (m && m.value !== key) m.value = key;
  var d = reportData(key);
  var name = monthName(key);
  function rows(groups) {
    return groups.map(function (g) {
      return '<div class="kv"><span>' + esc(g.label) + '</span><b>' + money(g.amount) + '</b></div>';
    }).join('');
  }
  $('reportBody').innerHTML =
    '<div class="kv"><span>Earned</span><b class="green">' + money(d.earned) + '</b></div>' +
    '<div class="kv"><span>Spent</span><b>' + money(d.spent) + '</b></div>' +
    '<div class="kv"><span>Profit</span><b>' + money(d.profit) + '</b></div>' +
    '<p class="subhead">Income</p>' + (d.income.length ? rows(d.income) : '<p class="empty-note">No income in ' + esc(name) + '.</p>') +
    '<p class="subhead">Expenses</p>' + (d.expenses.length ? rows(d.expenses) : '<p class="empty-note">No expenses in ' + esc(name) + '.</p>');
}
/* ---- record a payment on a buyer's open credits, oldest first.
   The cash book gains ONE income entry ("Payment from <buyer>")
   for the amount actually received. A credit whose invoice is
   fully paid flips that invoice to Paid as well. ---- */
var currentDebtorKey = '';
function recordDebtPayment(buyerKey, amount, date) {
  var open = (state.debts || []).filter(function (d) {
    return debtBuyerKey(d.buyer) === buyerKey && debtRemaining(d) > 0;
  }).sort(function (a, b) {
    var dd = (a.date || '').localeCompare(b.date || '');
    return dd !== 0 ? dd : (a.id || '').localeCompare(b.id || '');
  });
  if (!open.length) return { applied: 0, stillOwed: 0, display: '' };
  var display = open[0].buyer;
  var totalOwedByBuyer = open.reduce(function (s, d) { return s + debtRemaining(d); }, 0);
  var applied = Math.min(amount, totalOwedByBuyer);
  var left = applied;
  open.forEach(function (d) {
    if (left <= 0) return;
    var pay = Math.min(debtRemaining(d), left);
    d.paidAmount = Math.round(((Number(d.paidAmount) || 0) + pay) * 100) / 100;
    left -= pay;
    if (d.invoiceNo && debtRemaining(d) <= 0) {
      var inv = state.invoices.find(function (x) { return x.number === d.invoiceNo; });
      if (inv) inv.paid = true;
    }
  });
  if (applied > 0) {
    state.sales.push({ id: uid(), date: date || todayStr(), item: 'Payment from ' + display, qty: 1, price: applied, total: applied, buyer: display, kind: 'payment' });
  }
  var stillOwed = Math.round((totalOwedByBuyer - applied) * 100) / 100;
  save();
  return { applied: applied, stillOwed: stillOwed, display: display };
}
function openDebtor(buyerKey) {
  currentDebtorKey = buyerKey;
  var open = (state.debts || []).filter(function (d) {
    return debtBuyerKey(d.buyer) === buyerKey && debtRemaining(d) > 0;
  }).sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });
  if (!open.length) return;
  var display = open[0].buyer;
  $('debtTitle').textContent = display;
  var total = open.reduce(function (s, d) { return s + debtRemaining(d); }, 0);
  $('debtBody').innerHTML =
    '<div class="kv"><span>Still owed</span><b class="green">' + money(total) + '</b></div>' +
    '<p class="subhead">Open credits</p><ul class="timeline">' + open.map(function (d) {
      return '<li>' + fmtDate(d.date) + ' — ' + esc(d.saleRef || 'Sale') + '<br><span style="color:var(--muted);font-size:.9rem">' + money(d.amount) + ' · Paid ' + money(d.paidAmount || 0) + ' · <strong>' + money(debtRemaining(d)) + ' left</strong></span></li>';
    }).join('') + '</ul>';
  $('debtPayAmount').value = '';
  $('debtPayDate').value = todayStr();
  $('debtPayError').hidden = true;
  openSheet('sheet-debt');
  currentDetail = { type: 'debtor', id: buyerKey };
  saveView();
}
function updateSaleTotal() {
  var qty = Number($('saleQty').value) || 0;
  var price = Number($('salePrice').value) || 0;
  var el = $('saleTotal');
  if (el) el.textContent = money(qty * price);
}
function syncSalePrice() {
  var v = $('saleItem').value;
  var other = $('saleOther');
  if (v === '__other') {
    if (!other) {
      other = document.createElement('input');
      other.id = 'saleOther';
      other.className = 'input';
      other.type = 'text';
      other.placeholder = 'Item name, e.g. Fresh tilapia';
      $('saleItem').after(other);
    }
    other.hidden = false;
    $('salePrice').value = '';
  } else {
    if (other) other.hidden = true;
    var id = (v || '').replace('stock:', '');
    var item = state.stock.find(function (s) { return s.id === id; });
    if (item && item.price) $('salePrice').value = item.price;
  }
  updateSaleTotal();
}
/* Record a sale: stock always drops by the quantity sold. When the
   buyer pays now, the cash book gains the money at once. On credit,
   no cash-book entry is made — instead a debt is opened for the
   buyer, and the money counts as earned only when it is paid. */
function doSale(itemLabel, qty, price, stockId, buyer, payment) {
  qty = Number(qty) || 0;
  price = Number(price) || 0;
  if (qty <= 0 || price < 0) return false;
  if (stockId) {
    var item = state.stock.find(function (s) { return s.id === stockId; });
    if (!item) return false;
    if (Number(item.qty) < qty) { toast('You only have ' + Number(item.qty) + ' ' + item.unit + ' in stock.'); return false; }
    item.qty = Number(item.qty) - qty;
  }
  var total = qty * price;
  if (payment === 'credit') {
    if (!buyer) return false;
    if (total > 0) {
      state.debts.push({ id: uid(), buyer: buyer, amount: total, paidAmount: 0, date: todayStr(), saleRef: qty + ' × ' + itemLabel, invoiceNo: '' });
    }
    save();
    render();
    toast('Sold on credit: ' + money(total) + ' — ' + buyer + ' owes you.');
    return true;
  }
  state.sales.push({ id: uid(), date: todayStr(), item: itemLabel, qty: qty, price: price, total: total, buyer: buyer || '' });
  save();
  render();
  toast('Sale recorded: ' + money(total) + '. Cash book and stock updated.');
  return true;
}

/* ---- invoices ---- */
function invoiceLinesHtml() {
  return state._invLines.map(function (line, i) {
    return '<div class="form-row" data-line="' + i + '">' +
      '<div style="flex:2"><input class="input" data-f="desc" type="text" placeholder="Item" value="' + esc(line.desc) + '"></div>' +
      '<div><input class="input" data-f="qty" type="number" min="0" step="any" placeholder="Qty" value="' + esc(line.qty) + '"></div>' +
      '<div><input class="input" data-f="price" type="number" min="0" step="0.01" placeholder="Price" value="' + esc(line.price) + '"></div>' +
      '</div>';
  }).join('');
}
function invoiceTotal() {
  var total = 0;
  (state._invLines || []).forEach(function (l) { total += (Number(l.qty) || 0) * (Number(l.price) || 0); });
  return total;
}
function renderInvoiceForm() {
  if (!state._invLines || !state._invLines.length) state._invLines = [{ desc: '', qty: '', price: '' }];
  $('invoiceLines').innerHTML = invoiceLinesHtml();
  $('invoiceTotal').textContent = money(invoiceTotal());
  document.querySelectorAll('#invoiceLines [data-line]').forEach(function (row) {
    row.addEventListener('input', function () {
      var i = Number(row.getAttribute('data-line'));
      state._invLines[i] = {
        desc: row.querySelector('[data-f="desc"]').value,
        qty: row.querySelector('[data-f="qty"]').value,
        price: row.querySelector('[data-f="price"]').value
      };
      $('invoiceTotal').textContent = money(invoiceTotal());
    });
  });
}
/* Farm-name monogram: two initials when no logo is uploaded
   ("Godwin's Farm" -> "GF"; one word -> its first two letters). */
function farmInitials() {
  var farm = (state.profile.farm || '').trim();
  if (farm) {
    var words = farm.split(/\s+/);
    if (words.length > 1) return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    return farm.slice(0, 2).toUpperCase();
  }
  var name = (state.profile.name || '').trim();
  return name ? name.charAt(0).toUpperCase() : 'K';
}
function invoiceDocHtml(inv) {
  var logo = state.profile.logo || '';
  var rows = inv.items.map(function (it) {
    return '<tr><td>' + esc(it.desc) + '</td><td>' + esc(it.qty) + '</td><td>' + money(it.price) + '</td><td>' + money(Number(it.qty) * Number(it.price)) + '</td></tr>';
  }).join('');
  return '<div class="inv-doc">' +
    '<div class="inv-head"><div><h2>' + (inv.paid ? 'Receipt' : 'Invoice') + '</h2>' +
    '<p><strong>' + esc(state.profile.farm) + '</strong><br>' + esc(profileTown().name) + ', ' + esc(country().name) + ' · ' + esc(inv.number) + ' · ' + fmtDate(inv.date) + '</p></div>' +
    (logo ? '<img src="' + esc(logo) + '" alt="Farm logo">' : '<span class="inv-logo--initials">' + esc(farmInitials()) + '</span>') + '</div>' +
    '<p>Billed to: <strong>' + esc(inv.buyer) + '</strong></p>' +
    (inv.paid ? '<p><span class="paid-stamp">PAID</span></p>' : '') +
    '<table class="inv-table"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>' + rows +
    '<tr class="inv-total-row"><td colspan="3">Total</td><td>' + money(inv.total) + '</td></tr></table>' +
    '<p>Thank you for your business. Generated with Kua Farmers App.</p></div>';
}
function openInvoiceView(id) {
  var inv = state.invoices.find(function (x) { return x.id === id; });
  if (!inv) return;
  $('invoiceViewTitle').textContent = (inv.paid ? 'Receipt ' : 'Invoice ') + inv.number;
  $('invoiceViewBody').innerHTML = invoiceDocHtml(inv) +
    '<div class="btn-row"><button class="btn btn-primary" type="button" data-inv-share="' + inv.id + '">Share</button>' +
    '<button class="btn btn-ghost" type="button" data-inv-download="' + inv.id + '">Download</button>' +
    '<button class="btn btn-ghost" type="button" data-inv-print="' + inv.id + '">Print</button></div>' +
    '<div class="btn-row"><button class="btn ' + (inv.paid ? 'btn-ghost' : 'btn-gold') + '" type="button" data-inv-paid="' + inv.id + '">' + (inv.paid ? 'Mark unpaid' : 'Mark paid') + '</button>' +
    '<button class="btn btn-danger-ghost" type="button" data-inv-del="' + inv.id + '">Delete</button></div>';
  openSheet('sheet-invoice-view');
  currentDetail = { type: 'invoice', id: id };
  saveView();
}
function downloadFile(name, content, type) {
  var blob = new Blob([content], { type: type || 'text/plain' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/* ---- profile ---- */
function refreshAvatar() {
  var av = $('hdrAvatar');
  var logo = state.profile.logo;
  if (logo) {
    av.innerHTML = '<img src="' + esc(logo) + '" alt="">';
  } else {
    av.innerHTML = '<span id="hdrAvatarInitial">' + esc(farmInitials()) + '</span>';
  }
}
function renderProfile() {
  $('profileName').textContent = state.profile.name || '—';
  var town = profileTown();
  $('profileMeta').textContent = (state.profile.farm || '—') + ' · ' + town.name + ', ' + country().name;
  var pl = $('profileLogo');
  if (state.profile.logo) {
    pl.classList.remove('profile-logo--initials');
    pl.innerHTML = '<img src="' + esc(state.profile.logo) + '" alt="Farm logo" style="width:100%;height:100%;object-fit:cover">';
  } else {
    pl.classList.add('profile-logo--initials');
    pl.innerHTML = '<span>' + esc(farmInitials()) + '</span>';
  }
  $('profileTypes').textContent = typesDisplay();
  $('settingsCountrySub').textContent = country().name + ' · ' + country().currency + ' (' + country().symbol.trim() + ')';
  $('settingsTypesSub').textContent = typesDisplay();
  /* Plan card states: trial / paid tier / expired / no plan yet.
     There is no free plan, and the progress bar belonged to it, so
     it is always hidden now. A trial started before the plan-first
     change (no PayPal subscription behind it) shows no tier and no
     charge — just the days left. */
  $('planProgress').style.display = 'none';
  $('planCancelNote').hidden = true;
  $('cancelTrialLink').hidden = true;
  $('manageSubLink').hidden = true;
  $('reportCancelledBtn').hidden = true;
  if (trialActive()) {
    if (state.testerTrial) {
      $('planName').textContent = 'Tester trial';
      $('planDesc').textContent = 'Tester trial — ' + trialLabel() + ' left, unlimited access.';
    } else if (state.plan === 'free') {
      $('planName').textContent = 'Free trial';
      $('planDesc').textContent = 'Free trial — ' + trialLabel() + ' left. Full access until ' + trialChargeDate() + ' — choose a plan to keep going.';
    } else {
      $('planName').textContent = 'Free trial · ' + tierName() + ' plan';
      $('planDesc').textContent = 'Free trial — ' + trialLabel() + ' left, then ' + tierMonthlyPrice(state.plan) + ' / month. Full access until ' + trialChargeDate() + '.';
    }
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'See plans';
    if (state.subscriptionId) {
      $('planCancelNote').hidden = false;
      $('cancelTrialLink').hidden = false;
    }
  } else if (state.subscriptionEnded) {
    /* A farmer who cancelled keeps their old tier in state.plan,
       so this must come BEFORE the paid-tier branches below —
       otherwise they would still see e.g. "Farm plan". */
    $('planName').textContent = 'Subscription ended';
    $('planDesc').textContent = 'Your records are still here — resubscribe to keep adding.';
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'Choose a plan';
  } else if (state.plan === 'commercial') {
    $('planName').textContent = 'Commercial plan';
    $('planDesc').textContent = farmSummary() + ' — unlimited animals, ponds and acres.';
    $('upgradeBtn').style.display = 'none';
    $('manageSubLink').hidden = false;
    $('reportCancelledBtn').hidden = false;
  } else if (state.plan === 'farm') {
    $('planName').textContent = 'Farm plan';
    $('planDesc').textContent = farmSummary() + '.';
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'Upgrade to Commercial — $19.99 / month';
    $('manageSubLink').hidden = false;
    $('reportCancelledBtn').hidden = false;
  } else if (state.plan === 'small') {
    $('planName').textContent = 'Small plan';
    $('planDesc').textContent = farmSummary() + '.';
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'Upgrade to Farm — $2.99 / month';
    $('manageSubLink').hidden = false;
    $('reportCancelledBtn').hidden = false;
  } else if (trialExpired()) {
    $('planName').textContent = state.testerTrial ? 'Tester trial ended' : 'Free trial ended';
    $('planDesc').textContent = 'Your records are still here — choose a plan to keep adding.';
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'Choose a plan';
  } else {
    $('planName').textContent = 'No plan yet';
    $('planDesc').textContent = 'Choose a plan to start your 7-day free trial — full access for 7 days.';
    $('upgradeBtn').style.display = '';
    $('upgradeBtn').textContent = 'Choose your plan';
  }
}

/* ---- PayPal Subscriptions: Kua Farmers App plans.
   The SDK loads only when the plans sheet opens, so the app stays
   fully offline until the farmer chooses to pay. Two kinds of
   button live here: pay-now buttons for the monthly/yearly plans,
   and trial buttons for the monthly trial plans. On a pay-now
   approval the plan flips on this device — Small, Farm or
   Commercial — and the new limits apply at once. On a trial
   approval the farmer's chosen tier is recorded AND the 7-day
   trial starts (trialEndsAt = approval + 7 days); PayPal charges
   the monthly price automatically when the trial ends, unless the
   farmer cancels in PayPal. The app never charges anyone and
   cannot cancel a PayPal subscription — that is done in PayPal. */
var paypalSdkPromise = null;
function loadPayPalSdk() {
  if (window.paypal) return Promise.resolve(true);
  if (!paypalSdkPromise) {
    paypalSdkPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'https://www.paypal.com/sdk/js?client-id=' + PAYPAL_CLIENT_ID + '&vault=true&intent=subscription';
      s.onload = function () { resolve(!!window.paypal); };
      s.onerror = function () { paypalSdkPromise = null; resolve(false); };
      document.head.appendChild(s);
      setTimeout(function () { resolve(!!window.paypal); }, 15000);
    });
  }
  return paypalSdkPromise;
}
var paypalRendered = {};
/* startTrial: true mounts a TRIAL button — on approval the chosen
   tier is recorded and the 7-day trial starts. False mounts an
   ordinary pay-now button. */
function mountPayPalButton(planId, boxId, plan, startTrial) {
  if (paypalRendered[boxId]) return;
  paypalRendered[boxId] = true; /* mark mounting synchronously — the SDK
    resolves asynchronously, so two rapid calls would otherwise both
    render a button into the same container. */
  var box = $(boxId);
  if (!box) { paypalRendered[boxId] = false; return; }
  var fallbackFor = function () {
    var map = {};
    map[PAYPAL_BUTTON_ID] = 'paypalFallback';
    map[PAYPAL_BUTTON_ID_YEARLY] = 'paypalFallbackYearly';
    map[PAYPAL_BUTTON_ID_SMALL] = 'paypalFallbackSmall';
    map[PAYPAL_BUTTON_ID_SMALL_YEARLY] = 'paypalFallbackSmallYearly';
    map[PAYPAL_BUTTON_ID_COMMERCIAL] = 'paypalFallbackCommercial';
    map[PAYPAL_BUTTON_ID_COMMERCIAL_YEARLY] = 'paypalFallbackCommercialYearly';
    map[TRIAL_PLAN_BUTTON_ID_SMALL] = 'paypalFallbackTrialSmall';
    map[TRIAL_PLAN_BUTTON_ID_FARM] = 'paypalFallbackTrialFarm';
    map[TRIAL_PLAN_BUTTON_ID_COMMERCIAL] = 'paypalFallbackTrialCommercial';
    var id = map[boxId];
    return id ? $(id) : null;
  };
  loadPayPalSdk().then(function (ok) {
    if (!ok || !window.paypal) {
      paypalRendered[boxId] = false; /* allow a retry next time the sheet opens */
      var fb = fallbackFor();
      if (fb) fb.hidden = false;
      return;
    }
    window.paypal.Buttons({
      style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'subscribe' },
      createSubscription: function (data, actions) {
        return actions.subscription.create({ plan_id: planId });
      },
      onApprove: function (data) {
        if (startTrial) {
          state.plan = plan || 'farm';
          state.subscriptionId = data.subscriptionID || '';
          state.trialEndsAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
          state.trialUsed = true;
          state.subscriptionEnded = false;
          save(); render(); closeSheets();
          toast('Your 7-day free trial has started — full access until ' + trialChargeDate() + '. After that you\'ll be charged ' + tierMonthlyPrice(state.plan) + ' / month unless you cancel in PayPal.');
          return;
        }
        state.plan = plan || 'farm';
        state.subscriptionId = data.subscriptionID || '';
        save(); render(); closeSheets();
        toast(state.plan === 'commercial'
          ? 'Welcome to Commercial — unlimited animals, ponds and acres for your farm.'
          : state.plan === 'small'
            ? 'Welcome to Small — up to 50 birds and rabbits together, and up to 5 acres of crops.'
            : 'Welcome to Farm — goats, sheep, pigs, poultry and ponds, and up to 20 acres of crops.');
      },
      onCancel: function () { toast('No charge made — nothing has changed.'); },
      onError: function () {
        var fb = fallbackFor();
        if (fb) fb.hidden = false;
        toast('PayPal had a problem — please try again.');
      }
    }).render('#' + boxId);
  });
}
/* Trial buttons: one per tier, mounted only in the plan-choice
   flow (right after sign-up, or a farmer with no plan who has never
   trialled). They use the TRIAL_PLAN_ID_* constants at the top of
   this file — the real PayPal trial plan IDs, created Dec 5, 2026. */
function renderTrialButtonSmall() {
  if (!TRIAL_PLAN_ID_SMALL_MONTHLY) return;
  mountPayPalButton(TRIAL_PLAN_ID_SMALL_MONTHLY, TRIAL_PLAN_BUTTON_ID_SMALL, 'small', true);
}
function renderTrialButtonFarm() {
  if (!TRIAL_PLAN_ID_FARM_MONTHLY) return;
  mountPayPalButton(TRIAL_PLAN_ID_FARM_MONTHLY, TRIAL_PLAN_BUTTON_ID_FARM, 'farm', true);
}
function renderTrialButtonCommercial() {
  if (!TRIAL_PLAN_ID_COMMERCIAL_MONTHLY) return;
  mountPayPalButton(TRIAL_PLAN_ID_COMMERCIAL_MONTHLY, TRIAL_PLAN_BUTTON_ID_COMMERCIAL, 'commercial', true);
}
/* Each paid tier has a monthly and a yearly PayPal button. A button
   renders only once its plan ID is set — until then the tier shows
   its price with a "coming soon" line and no dead button. A farmer
   sees only the tiers above their own plan: no plan sees Small,
   Farm and Commercial; Small sees Farm and Commercial; Farm sees
   only Commercial; Commercial sees no buy area at all. A farmer on
   a free trial can still subscribe before the trial ends. */
function renderPayPalButtonSmall() {
  if (!PAYPAL_PLAN_ID_SMALL || state.plan !== 'free') return;
  mountPayPalButton(PAYPAL_PLAN_ID_SMALL, PAYPAL_BUTTON_ID_SMALL, 'small');
}
function renderPayPalButtonSmallYearly() {
  if (!PAYPAL_PLAN_ID_SMALL_YEARLY || state.plan !== 'free') return;
  mountPayPalButton(PAYPAL_PLAN_ID_SMALL_YEARLY, PAYPAL_BUTTON_ID_SMALL_YEARLY, 'small');
}
/* Farm monthly $2.99 / month — the original button, unchanged
   behaviour. Shown to farmers with no plan and to Small farmers; a
   farmer on a free trial can still subscribe before the trial ends. */
function renderPayPalButton() {
  if (tierRank(state.plan) >= 2) return;
  mountPayPalButton(PAYPAL_PLAN_ID, PAYPAL_BUTTON_ID, 'farm');
}
/* Farm yearly $29.99 / year — renders only once the yearly plan ID
   is set (see PAYPAL_PLAN_ID_YEARLY). Same approval path as monthly. */
function renderPayPalButtonYearly() {
  if (!PAYPAL_PLAN_ID_YEARLY || tierRank(state.plan) >= 2) return;
  mountPayPalButton(PAYPAL_PLAN_ID_YEARLY, PAYPAL_BUTTON_ID_YEARLY, 'farm');
}
/* Commercial monthly $19.99 / month — renders only once the
   commercial plan ID is set. Same approval path, but the plan flips
   to Commercial. A Small or Farm farmer can subscribe to move up. */
function renderPayPalButtonCommercial() {
  if (!PAYPAL_PLAN_ID_COMMERCIAL || state.plan === 'commercial') return;
  mountPayPalButton(PAYPAL_PLAN_ID_COMMERCIAL, PAYPAL_BUTTON_ID_COMMERCIAL, 'commercial');
}
/* Commercial yearly $199.90 / year — same, once its plan ID is set. */
function renderPayPalButtonCommercialYearly() {
  if (!PAYPAL_PLAN_ID_COMMERCIAL_YEARLY || state.plan === 'commercial') return;
  mountPayPalButton(PAYPAL_PLAN_ID_COMMERCIAL_YEARLY, PAYPAL_BUTTON_ID_COMMERCIAL_YEARLY, 'commercial');
}

/* ---- plans sheet: the three paid tiers, with the farmer's current
   tier marked and the tier their farm actually needs tagged
   "Recommended" when it is above their plan. Two modes:
   - 'trial-choice': the farmer has no plan and has never trialled
     (right after sign-up, or later from the plan card). Each tier
     shows only its monthly TRIAL button — 7 days free, then the
     monthly price. No yearly choice, no pay-now buttons.
   - 'upgrade': everyone else. Each paid tier shows its own Monthly
     / Yearly choice (a choice only appears once its plan ID is
     set; until then a "coming soon" line) with the pay-now buttons.
   There is no free tier row: the trial is the only free offer. */
var upgradeBilling = { small: 'monthly', farm: 'monthly', commercial: 'monthly' };
/* Which mode the sheet is in. Set by openPlansSheet() before the
   sheet opens; every opener goes through there. */
var upgradeSheetMode = 'upgrade';
/* Open the plans sheet in the right mode for this farmer:
   trial-choice when they have no plan and have never trialled,
   upgrade otherwise. */
function openPlansSheet() {
  upgradeSheetMode = (state.plan === 'free' && !state.trialUsed) ? 'trial-choice' : 'upgrade';
  openSheet('sheet-upgrade');
}
/* Accordion: which tier's drop-down is open in the upgrade sheet.
   null means "use the default" — the farmer's current plan, or the
   tier their farm needs when they have outgrown their plan. '' (empty)
   means "all closed" — set when the farmer taps the open tier's
   header again. Tapping a tier's header opens it and closes the
   others. Kept across re-renders (e.g. Monthly / Yearly switches)
   and reset each time the sheet opens. */
var upgradeOpenTier = null;
function setUpgradeOpenTier(tier) {
  upgradeOpenTier = (upgradeOpenTier === tier) ? '' : tier;
  renderUpgradeSheet();
}
function renderUpgradeSheet() {
  var req = upgradeNeedTier || requiredTier();
  var curRank = tierRank(state.plan);
  var trialChoice = upgradeSheetMode === 'trial-choice';
  /* Trial-choice intro (Godwin's exact words) and heading: shown
     only in trial-choice mode, at the top of the plan-choice
     screen, above the three monthly tiers. */
  $('upgradeTitle').textContent = trialChoice ? '7-Day Free Trial' : 'Choose a plan';
  $('upgradeTrialIntro').hidden = !trialChoice;
  /* Current-plan tags and recommended tags. */
  [['small', 'tierSmallRow', 'tierSmallTag', 'tierSmallRec'],
   ['farm', 'tierFarmRow', 'tierFarmTag', 'tierFarmRec'],
   ['commercial', 'tierCommercialRow', 'tierCommercialTag', 'tierCommercialRec']].forEach(function (row) {
    var tier = row[0];
    $(row[1]).classList.toggle('is-current', state.plan === tier);
    $(row[2]).hidden = state.plan !== tier;
    if (row[3]) $(row[3]).hidden = !(tierRank(req) > curRank && req === tier && !trialActive());
  });
  /* Current-plan line, in plain words. */
  $('upgradeCurrentLine').textContent =
    trialChoice ? 'Choose your plan — your 7-day free trial starts once PayPal approves. After the trial you\'ll be charged the monthly price unless you cancel in PayPal.'
    : trialActive() ? (state.testerTrial ? 'Your tester trial gives you unlimited access for ' + trialLabel() + '. No payment will be taken — choose a plan before it ends to keep adding.'
      : 'Your free trial gives you full access for ' + trialLabel() + (state.subscriptionId && state.plan !== 'free' ? '. After the trial you\'ll be charged ' + tierMonthlyPrice(state.plan) + ' / month on ' + trialChargeDate() + ' unless you cancel in PayPal.' : '. Everything else stays the same — your records, stock and cash book are already yours.'))
    : state.plan === 'commercial' ? 'You are on Commercial — unlimited animals, ponds and acres.'
    : state.plan === 'farm' ? 'You are on Farm — goats, sheep, pigs, poultry and ponds, and up to 20 acres of crops.'
    : state.plan === 'small' ? 'You are on Small — up to 50 birds and rabbits together, and up to 5 acres of crops.'
    : upgradeShowTrialEnded ? (state.testerTrial ? 'Your tester trial has ended. Choose a plan to keep going — your records are still here.' : 'Your free trial has ended. Choose a plan to keep going — your records are still here.')
    : state.subscriptionEnded ? 'Your subscription has ended. Resubscribe to keep adding — your records are still here.'
    : (tierRank(req) > curRank) ? 'Your farm needs a plan — ' + tierLabel(req) + ' fits your farm.'
    : 'Choose a plan to start your 7-day free trial.';
  /* Accordion: one tier's drop-down open at a time. A fresh open
     starts on the farmer's current plan — or the tier their farm
     needs, when they have outgrown their plan. A farmer with no
     plan starts on the tier their farm needs. */
  var defOpen = state.plan === 'free' ? req : ((tierRank(req) > curRank && !trialActive()) ? req : state.plan);
  if (upgradeOpenTier === null) upgradeOpenTier = defOpen;
  [['small', 'tierSmallRow', 'tierHead-small', 'tierSmallBody'],
   ['farm', 'tierFarmRow', 'tierHead-farm', 'tierFarmBody'],
   ['commercial', 'tierCommercialRow', 'tierHead-commercial', 'tierCommercialBody']].forEach(function (row) {
    var open = upgradeOpenTier === row[0];
    $(row[1]).classList.toggle('is-open', open);
    $(row[2]).setAttribute('aria-expanded', open ? 'true' : 'false');
    $(row[3]).hidden = !open;
  });
  /* Buy areas, one per paid tier. In trial-choice mode each shows
     only its trial button; in upgrade mode its Monthly / Yearly
     choice with the pay-now buttons. A tier's buy area shows only
     to farmers below it — and only mounts while its drop-down is
     open: a PayPal button rendered into a hidden section comes out
     broken and never retries. */
  [['small', 1, PAYPAL_PLAN_ID_SMALL, PAYPAL_PLAN_ID_SMALL_YEARLY, renderPayPalButtonSmall, renderPayPalButtonSmallYearly, renderTrialButtonSmall],
   ['farm', 2, PAYPAL_PLAN_ID, PAYPAL_PLAN_ID_YEARLY, renderPayPalButton, renderPayPalButtonYearly, renderTrialButtonFarm],
   ['commercial', 3, PAYPAL_PLAN_ID_COMMERCIAL, PAYPAL_PLAN_ID_COMMERCIAL_YEARLY, renderPayPalButtonCommercial, renderPayPalButtonCommercialYearly, renderTrialButtonCommercial]].forEach(function (b) {
    if (upgradeOpenTier === b[0]) renderTierBuy(b[0], tierRank(state.plan) < b[1], b[2], b[3], b[4], b[5], b[6]);
    else $('tierBuy-' + b[0]).hidden = true;
  });
}
/* One tier's buy area. In trial-choice mode it shows only the
   trial button (7 days free, then the monthly price) — no Monthly /
   Yearly choice, no pay-now buttons. In upgrade mode it hides the
   whole area when the farmer is already on or above the tier; hides
   the Monthly / Yearly choice until at least one of its plan IDs is
   set; shows the chosen billing's button (or its "coming soon"
   line) and mounts it. */
function renderTierBuy(tier, show, monthlyId, yearlyId, renderMonthly, renderYearly, renderTrial) {
  var area = $('tierBuy-' + tier);
  area.hidden = !show;
  if (!show) return;
  var trialArea = $('tierTrial-' + tier);
  if (upgradeSheetMode === 'trial-choice') {
    $('tierChoice-' + tier).hidden = true;
    $('tierMonthly-' + tier).hidden = true;
    $('tierYearly-' + tier).hidden = true;
    $('tierComingSoon-' + tier).hidden = true;
    trialArea.hidden = false;
    if (renderTrial) renderTrial();
    return;
  }
  trialArea.hidden = true;
  var billing = upgradeBilling[tier];
  var monthlyReady = !!monthlyId;
  var yearlyReady = !!yearlyId;
  if (!monthlyReady && !yearlyReady) billing = 'monthly';
  if (!monthlyReady && billing === 'monthly') billing = 'yearly';
  if (!yearlyReady && billing === 'yearly') billing = 'monthly';
  upgradeBilling[tier] = billing;
  $('tierChoice-' + tier).hidden = !(monthlyReady && yearlyReady);
  $('tierMonthlyBtn-' + tier).classList.toggle('is-active', billing === 'monthly');
  $('tierYearlyBtn-' + tier).classList.toggle('is-active', billing === 'yearly');
  $('tierMonthly-' + tier).hidden = billing !== 'monthly';
  $('tierYearly-' + tier).hidden = billing !== 'yearly';
  $('tierComingSoon-' + tier).hidden = billing === 'monthly' ? monthlyReady : yearlyReady;
  if (billing === 'monthly' && monthlyReady) renderMonthly();
  if (billing === 'yearly' && yearlyReady) renderYearly();
}
function setUpgradeBilling(tier, billing) {
  upgradeBilling[tier] = billing;
  renderUpgradeSheet();
}
/* When a free trial has ended, present the plans once, on the next
   app open, so the farmer can choose a paid tier. Shown only once
   per trial (a trial can only ever run once per phone). If the
   farmer dismisses it without choosing, it never shows again; the
   plan card and the upgrade button stay available. Nothing is ever
   deleted when a trial ends. */
var upgradeShowTrialEnded = false;
function maybePromptTrialEnded() {
  if (state.plan !== 'free' || !state.trialUsed || !state.trialEndsAt) return;
  if (Date.now() < state.trialEndsAt || state.trialEndPrompted) return;
  state.trialEndPrompted = true;
  save();
  openPlansSheet();
  upgradeShowTrialEnded = true;
  /* Open on the tier their farm needs — or Small, the first paid
     tier — so the choice is in front of them. There is no free
     tier to fall back to. */
  var req = requiredTier();
  upgradeOpenTier = req;
  renderUpgradeSheet();
}

/* ---- Tester codes: invite-only 30-day trials. ----
   A code from TESTER_CODES starts a 30-day unlimited trial on
   this phone — no PayPal, no payment. It reuses the public trial's
   machinery (trialEndsAt / trialUsed), so the gates, the plan
   card, the reminder and the read-only expiry all work exactly as
   they do for a public trial — only the copy says "tester" and
   there is no PayPal charge behind it. One code works once per
   phone: the redeemed code is stored, and entering it again does
   not restart a trial. */
function redeemTesterCode(raw, err) {
  var code = String(raw || '').toUpperCase().replace(/[\s-]/g, '');
  err.hidden = true;
  /* A running trial answers first: a farmer on a PayPal trial has
     a plan recorded, so the paid-plan message would be wrong for
     them — the trial message is the specific one. */
  if (trialActive()) {
    err.textContent = state.testerTrial
      ? 'Your tester trial is already running — ' + trialLabel() + ' left.'
      : 'Your free trial is already running — ' + trialLabel() + ' left.';
    err.hidden = false;
    return;
  }
  if (subscriptionActive()) {
    err.textContent = 'You already have a paid plan — a tester code isn\'t needed.';
    err.hidden = false;
    return;
  }
  if (!code) {
    err.textContent = 'Enter your tester code.';
    err.hidden = false;
    return;
  }
  if (state.testerCode && code === state.testerCode) {
    err.textContent = 'This code has already been used on this phone.';
    err.hidden = false;
    return;
  }
  if (!TESTER_CODES[code]) {
    err.textContent = 'That code didn\'t work. Check it and try again.';
    err.hidden = false;
    return;
  }
  /* Start the 30-day unlimited tester trial. trialEndPrompted
     resets so the plans sheet opens once when THIS trial ends,
     even if an earlier trial already prompted. */
  state.trialEndsAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
  state.trialUsed = true;
  state.trialEndPrompted = false;
  state.testerTrial = true;
  state.testerCode = code;
  save();
  closeSheets();
  render();
  toast('Tester trial started — unlimited access for 30 days, until ' + trialChargeDate() + '. No payment will be taken.');
}

/* ---- detail sheets ---- */
function qrDataUrl(text) {
  try {
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createDataURL(6, 8);
  } catch (e) { return ''; }
}

/* ---- QR scanner: point the phone camera at a tag stuck on a pen or
   cage and the animal's record opens — no digging through the list.
   The decoder (jsQR) is vendored, so scanning works fully offline.
   Codes carry https://kuafarmersapp.com/a/<animal-id>; a bare animal
   id is accepted too. Nothing here needs the domain to be live. ---- */
function parseKuaCode(text) {
  if (!text) return null;
  var t = String(text).trim();
  var m = t.match(/kuafarmersapp\.com\/a\/([A-Za-z0-9_-]+)/i);
  if (m) return { id: m[1], kua: true };
  if (/^[A-Za-z0-9_-]{4,}$/.test(t)) return { id: t, kua: true };
  return null;
}
var scannerStream = null;
var scannerRaf = null;
var scannerActive = false;
var scannerCoolUntil = 0;
var scanCanvas = null;
function stopScannerTracks() {
  scannerActive = false;
  if (scannerRaf) { cancelAnimationFrame(scannerRaf); scannerRaf = null; }
  if (scannerStream) { scannerStream.getTracks().forEach(function (tr) { tr.stop(); }); scannerStream = null; }
}
function closeScanner() {
  stopScannerTracks();
  $('scannerView').hidden = true;
  document.body.style.overflow = '';
}
function showScannerError(msg) {
  stopScannerTracks();
  $('scannerVideo').style.display = 'none';
  var nv = $('scannerNoVideo');
  nv.textContent = msg;
  nv.hidden = false;
  $('scannerStatus').textContent = 'Scanner is off.';
  var hint = $('scannerHint');
  if (hint) hint.textContent = 'Open the animal from the list instead.';
}
function handleScanned(text) {
  var now = Date.now();
  if (now < scannerCoolUntil) return;
  var parsed = parseKuaCode(text);
  if (!parsed) {
    $('scannerStatus').textContent = 'This code is not a Kua animal tag.';
    scannerCoolUntil = now + 2000;
    return;
  }
  var a = state.animals.find(function (x) { return x.id === parsed.id; });
  if (!a) {
    $('scannerStatus').textContent = 'No animal with this tag on this phone.';
    scannerCoolUntil = now + 2000;
    return;
  }
  closeScanner();
  openAnimalDetail(a.id);
  toast(a.name + ' — record opened.');
}
function scanTick() {
  if (!scannerActive) return;
  var video = $('scannerVideo');
  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    if (!scanCanvas) scanCanvas = document.createElement('canvas');
    var scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    scanCanvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    scanCanvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    var ctx = scanCanvas.getContext('2d');
    ctx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);
    try {
      var img = ctx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
      var code = jsQR(img.data, img.width, img.height);
      if (code && code.data) handleScanned(code.data);
    } catch (e) { /* a bad frame is skipped; scanning continues */ }
  }
  if (scannerActive) scannerRaf = requestAnimationFrame(scanTick);
}
function openScanner() {
  var v = $('scannerView');
  v.hidden = false;
  document.body.style.overflow = 'hidden';
  window.scrollTo(0, 0);
  $('scannerStatus').textContent = 'Point your camera at a Kua QR tag.';
  $('scannerNoVideo').hidden = true;
  var hint = $('scannerHint');
  if (hint) hint.textContent = 'Hold the code inside the frame — the record opens by itself.';
  var video = $('scannerVideo');
  video.style.display = '';
  if (typeof jsQR !== 'function') {
    showScannerError('The scanner could not load. Close the app fully and open it again.');
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showScannerError('This phone cannot open the camera from the app. You can still open an animal from the list.');
    return;
  }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (stream) {
    scannerStream = stream;
    video.srcObject = stream;
    return video.play();
  }).then(function () {
    scannerActive = true;
    scannerCoolUntil = 0;
    scanTick();
  }).catch(function (err) {
    if (err && err.name === 'NotFoundError') {
      showScannerError('No camera was found on this phone. You can still open an animal from the list.');
    } else {
      showScannerError('Camera permission is needed to scan. Allow camera access for Kua in your phone settings, then try again.');
    }
  });
}

/* ---- Print a QR label for a pen or cage: the code large, the
   animal's name, its tag and the farm name. Only the label prints. ---- */
function animalQrLabelHtml(a) {
  var qr = qrDataUrl('https://kuafarmersapp.com/a/' + a.id);
  return '<div class="qr-label">' +
    (qr ? '<img src="' + qr + '" alt="QR tag for ' + esc(a.name) + '">' : '') +
    '<p class="qr-label-name">' + esc(a.name) + '</p>' +
    '<p class="qr-label-tag">Tag ' + esc(a.tag) + '</p>' +
    '<p class="qr-label-farm">' + esc(state.profile.farm || 'Kua Farmers App') + '</p>' +
    '<p class="qr-label-hint">Scan with Kua Farmers App</p>' +
    '</div>';
}
function printAnimalQr(a) {
  var pa = $('printArea');
  pa.innerHTML = animalQrLabelHtml(a);
  pa.hidden = false;
  window.print();
  setTimeout(function () { pa.hidden = true; pa.innerHTML = ''; }, 500);
}
function hideAnimalDetailPage() {
  var pg = $('animalDetailPage');
  if (pg) pg.hidden = true;
  document.body.style.overflow = '';
  currentDetail = null;
  saveView();
}
function openAnimalDetail(id) {
  var a = state.animals.find(function (x) { return x.id === id; });
  if (!a) return;
  $('animalDetailName').textContent = a.name;
  var qr = qrDataUrl('https://kuafarmersapp.com/a/' + a.id);
  var vacs = (a.vaccinations || []).map(function (v) {
    return '<li><strong>' + esc(v.name || 'Vaccination') + '</strong> — ' + fmtDate(v.date) + (v.nextDue ? ' · Next due ' + fmtDate(v.nextDue) : '') + (v.note ? ' — ' + esc(v.note) : '') + '</li>';
  }).join('');
  var heat = (a.heat || []).map(function (h) { return '<li>' + fmtDate(h.date) + ' — ' + esc(h.note || 'Heat noted') + '</li>'; }).join('');
  var breed = (a.breeding || []).map(function (b) { return '<li>' + fmtDate(b.date) + ' — ' + esc(b.note || '') + '</li>'; }).join('');
  var photos = (a.photos || []).map(function (p) { return '<img src="' + esc(p) + '" alt="Photo of ' + esc(a.name) + '">'; }).join('');
  /* Weight & growth: current and first weight, total gain, average
     daily gain (only with 2+ weigh-ins on different dates), the
     weigh-in list newest first, and the ready-for-market flag when
     the target weight is reached. */
  var sortedW = weightsSorted(a);
  var latestW = sortedW.length ? sortedW[sortedW.length - 1] : null;
  var firstW = sortedW.length ? sortedW[0] : null;
  var gainHtml = '';
  var adgHtml = '';
  if (sortedW.length >= 2 && firstW && latestW) {
    var gain = Math.round((Number(latestW.kg) - Number(firstW.kg)) * 100) / 100;
    gainHtml = '<div class="kv"><span>Total gain</span><b>' + (gain > 0 ? '+' : '') + fmtKg(gain) + ' kg</b></div>';
    var wDays = Math.round((new Date(latestW.date + 'T00:00:00') - new Date(firstW.date + 'T00:00:00')) / 86400000);
    if (wDays > 0) {
      adgHtml = '<div class="kv"><span>Average daily gain</span><b>' + fmtKg(gain / wDays) + ' kg/day</b></div>';
    }
  }
  var readyHtml = '';
  if (latestW && a.targetKg && Number(a.targetKg) > 0 && Number(latestW.kg) >= Number(a.targetKg)) {
    readyHtml = '<div class="ready-banner">Ready for market — ' + esc(a.name) + ' has reached the target weight of ' + fmtKg(a.targetKg) + ' kg.</div>';
  }
  var weighList = sortedW.slice().reverse().map(function (w) {
    return '<li>' + fmtDate(w.date) + ' — <strong>' + fmtKg(w.kg) + ' kg</strong></li>';
  }).join('');
  var weightHtml =
    '<div class="detail-card"><p class="subhead">Weight &amp; growth</p>' + readyHtml +
    (latestW
      ? '<div class="kv"><span>Current weight</span><b>' + fmtKg(latestW.kg) + ' kg</b></div>' +
        (sortedW.length >= 2 ? '<div class="kv"><span>First weight</span><b>' + fmtKg(firstW.kg) + ' kg</b></div>' + gainHtml + adgHtml : '')
      : '<p class="empty-note">No weights recorded yet.</p>') +
    '<ul class="timeline">' + (weighList || '<li class="empty-note">Record the first weight below.</li>') + '</ul>' +
    '<div class="form-row"><div><label class="field-label" for="wtDate">Date</label><input class="input" id="wtDate" type="date" value="' + todayStr() + '"></div>' +
    '<div><label class="field-label" for="wtKg">Weight (kg)</label><input class="input" id="wtKg" type="number" min="0" step="any" placeholder="Weight in kg"></div></div>' +
    '<button class="btn btn-primary btn-block" type="button" id="wtAddBtn">Save weight</button>' +
    '<label class="field-label" for="wtTarget">Target weight (kg) <span class="optional">(optional)</span></label>' +
    '<div class="form-row"><div><input class="input" id="wtTarget" type="number" min="0" step="any" placeholder="e.g. 250" value="' + esc(a.targetKg != null ? String(a.targetKg) : '') + '"></div>' +
    '<div><button class="btn btn-ghost btn-block" type="button" id="wtTargetBtn" style="margin-top:4px">Set target</button></div></div>' +
    (a.targetKg && Number(a.targetKg) > 0 ? '<p class="field-hint">Target: ' + fmtKg(a.targetKg) + ' kg' + (latestW ? ' · Now ' + fmtKg(latestW.kg) + ' kg' : '') + '.</p>' : '') +
    '</div>';
  $('animalDetailBody').innerHTML =
    '<div class="detail-card">' +
    '<div class="kv"><span>Type</span><b>' + esc(a.species) + ' · ' + esc(a.sex) + (isPoultry(a.species) && animalCount(a) > 1 ? ' · ' + animalCount(a).toLocaleString('en-US') + ' birds' : '') + (animalAge(a) ? ' · ' + animalAge(a) : '') + '</b></div>' +
    (a.dob ? '<div class="kv"><span>Born or bought</span><b>' + fmtDate(a.dob) + '</b></div>' : '') +
    (a.notes ? '<div class="kv"><span>Notes</span><b>' + esc(a.notes) + '</b></div>' : '') +
    '<div class="qr-wrap">' + (qr ? '<img src="' + qr + '" alt="QR tag for ' + esc(a.name) + '">' : '') +
    '<p><span class="pill pill-gold qr-tag">Tag ' + esc(a.tag) + '</span></p><p class="fineprint">Print this code and stick it on the pen — scan it with Kua to open ' + esc(a.name) + '’s record.</p></div></div>' +
    weightHtml +
    '<div class="detail-card"><p class="subhead">Vaccination &amp; health history</p><ul class="timeline">' + (vacs || '<li class="empty-note">No vaccinations recorded yet.</li>') + '</ul>' +
    '<div class="form-row"><div><label class="field-label" for="vacTreatment">Treatment</label><select class="input" id="vacTreatment"><option>PPR</option><option>Deworming</option><option>Anthrax</option><option>CBPP</option><option>Swine fever</option><option>Newcastle</option><option>Other</option></select></div>' +
    '<div><label class="field-label" for="vacDate">Date given</label><input class="input" id="vacDate" type="date" value="' + todayStr() + '"></div></div>' +
    '<div class="form-row"><div><label class="field-label" for="vacNext">Next due</label><input class="input" id="vacNext" type="date" placeholder="Next due"></div>' +
    '<div><label class="field-label" for="vacNote">Note</label><input class="input" id="vacNote" type="text" placeholder="Note (optional)"></div></div>' +
    '<button class="btn btn-primary btn-block" type="button" id="vacAddBtn">Save record</button></div>' +
    '<div class="detail-card"><p class="subhead">Heat &amp; breeding</p><ul class="timeline">' + (heat || '') + (breed || '') + ((heat || breed) ? '' : '<li class="empty-note">Nothing recorded yet.</li>') + '</ul>' +
    '<div class="form-row"><div><label class="field-label" for="hbDate">Date</label><input class="input" id="hbDate" type="date" value="' + todayStr() + '"></div>' +
    '<div><label class="field-label" for="hbKind">Type</label><select class="input" id="hbKind"><option value="heat">Heat</option><option value="breeding">Breeding</option></select></div></div>' +
    '<label class="field-label" for="hbNote">Note</label><input class="input" id="hbNote" type="text" placeholder="Note, e.g. Crossed with the neighbour’s buck">' +
    '<button class="btn btn-ghost btn-block" type="button" id="hbAddBtn">Add note</button></div>' +
    '<div class="detail-card"><p class="subhead">Photo records</p><div class="photo-grid">' + photos + '</div>' +
    '<label class="btn btn-ghost" for="animalPhotoInput">Add a photo</label><input id="animalPhotoInput" type="file" accept="image/*" hidden></div>' +
    '<div class="btn-row"><button class="btn btn-ghost" type="button" id="printQrBtn">Print QR</button>' +
    '<button class="btn btn-ghost" type="button" id="animalEditBtn">Edit</button>' +
    '<button class="btn btn-danger-ghost" type="button" id="animalDelBtn">Delete</button></div>';
  $('vacAddBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    var treatment = $('vacTreatment').value;
    var note = $('vacNote').value.trim();
    a.vaccinations = a.vaccinations || [];
    a.vaccinations.push({ date: $('vacDate').value || todayStr(), name: treatment, nextDue: $('vacNext').value || '', note: note });
    save(); openAnimalDetail(id); render();
    toast('Health record saved for ' + a.name + '.');
  });
  $('hbAddBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    var kind = $('hbKind').value;
    var note = $('hbNote').value.trim();
    var rec = { date: $('hbDate').value || todayStr(), note: note };
    if (kind === 'heat') { a.heat = a.heat || []; a.heat.push(rec); }
    else { a.breeding = a.breeding || []; a.breeding.push(rec); }
    save(); openAnimalDetail(id); render();
    toast('Note saved for ' + a.name + '.');
  });
  $('wtAddBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    var kg = Number($('wtKg').value);
    if (isNaN(kg) || kg <= 0) { toast('Enter a weight above zero.'); return; }
    a.weights = a.weights || [];
    a.weights.push({ date: $('wtDate').value || todayStr(), kg: kg });
    save(); openAnimalDetail(id); render();
    toast('Weight saved for ' + a.name + '.');
  });
  $('wtTargetBtn').addEventListener('click', function () {
    var raw = $('wtTarget').value.trim();
    if (!raw) {
      a.targetKg = '';
      save(); openAnimalDetail(id); render();
      toast('Target weight cleared.');
      return;
    }
    var t = Number(raw);
    if (isNaN(t) || t <= 0) { toast('Enter a target weight above zero, or leave it blank.'); return; }
    a.targetKg = t;
    save(); openAnimalDetail(id); render();
    toast('Target weight set for ' + a.name + '.');
  });
  $('animalPhotoInput').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    if ((a.photos || []).length >= 6) { toast('Six photos per animal is the limit.'); return; }
    fileToDataUrl(f, 900, function (url) {
      if (!url) { toast('That photo could not be read.'); return; }
      a.photos = a.photos || [];
      a.photos.push(url);
      if (!save()) a.photos.pop();
      openAnimalDetail(id); render();
    });
  });
  $('printQrBtn').addEventListener('click', function () { printAnimalQr(a); });
  $('animalEditBtn').addEventListener('click', function () {
    hideAnimalDetailPage();
    $('animalId').value = a.id;
    $('animalName').value = a.name;
    $('animalSpecies').value = a.species;
    $('animalCount').value = animalCount(a);
    $('animalSex').value = a.sex;
    $('animalDob').value = a.dob || '';
    $('animalNotes').value = a.notes || '';
    $('animalFormTitle').textContent = 'Edit animal';
    updateFlockCountVisibility();
    openSheet('sheet-animal-form');
  });
  $('animalDelBtn').addEventListener('click', function () {
    askConfirm('Delete ' + a.name + ' and its whole record?', function () {
      state.animals = state.animals.filter(function (x) { return x.id !== a.id; });
      hideAnimalDetailPage();
      save(); closeSheets(); render();
      toast(a.name + ' deleted.');
    });
  });
  enhanceDateInputs($('animalDetailBody'));
  $('animalDetailPage').hidden = false;
  document.body.style.overflow = 'hidden';
  window.scrollTo(0, 0);
  currentDetail = { type: 'animal', id: id };
  saveView();
}
function pondFishLabel(p) { return p.species === 'tilapia' ? 'Tilapia' : 'Catfish'; }
/* Log a feeding for a pond: mark fed today, append to the feeding log,
   and use one unit of the matching feed stock item if one exists
   (category Feed, name mentions the fish type, e.g. "Catfish feed").
   Returns the toast text. Never decrements below 0. */
function logPondFeeding(p) {
  p.lastFed = todayStr();
  p.feedLog = p.feedLog || [];
  p.feedLog.push({ date: todayStr(), feed: p.feed || 'Fed', amount: '' });
  var fish = pondFishLabel(p);
  var feedItem = state.stock.find(function (s) {
    return s.category === 'Feed' && String(s.name || '').toLowerCase().indexOf(fish.toLowerCase()) !== -1;
  });
  if (feedItem && Number(feedItem.qty) > 0) {
    feedItem.qty = Number(feedItem.qty) - 1;
    save();
    return p.name + ' fed. ' + fish.toLowerCase() + ' feed used — ' + Number(feedItem.qty) + ' ' + feedItem.unit + ' left.';
  }
  save();
  return p.name + ' marked fed today.';
}
/* Sell fish from a pond: go to Money and open the sale sheet (built by
   another agent as sheet-sale) with the fish prefilled; if that sheet
   does not exist yet, fall back to the inline sale form on Money. */
function sellFishFromPond(id) {
  var p = state.ponds.find(function (x) { return x.id === id; });
  if (!p) return;
  var fish = pondFishLabel(p);
  showTab('money');
  var sel = $('saleItem');
  if (sel) {
    sel.value = '__other';
    syncSalePrice();
    var other = $('saleOther');
    if (other) { other.hidden = false; other.value = fish; }
  }
  if (document.getElementById('sheet-sale')) openSheet('sheet-sale');
}
function openPondDetail(id) {
  var p = state.ponds.find(function (x) { return x.id === id; });
  if (!p) return;
  $('pondDetailName').textContent = p.name;
  var feedLog = (p.feedLog || []).slice().reverse().map(function (f) {
    return '<li>' + fmtDate(f.date) + ' — ' + esc(f.feed || 'Fed') + (f.amount ? ' · ' + esc(f.amount) : '') + '</li>';
  }).join('');
  $('pondDetailBody').innerHTML =
    '<div class="kv"><span>Fish</span><b>' + (p.species === 'tilapia' ? 'Tilapia' : 'Catfish') + '</b></div>' +
    '<div class="kv"><span>Stocked</span><b>' + Number(p.count || 0).toLocaleString('en-US') + (p.stocked ? ' · ' + fmtDate(p.stocked) : '') + '</b></div>' +
    '<div class="kv"><span>Feeding</span><b>' + esc(p.feed || 'Not set') + '</b></div>' +
    (p.size ? '<div class="kv"><span>Pond size</span><b>' + esc(p.size) + '</b></div>' : '') +
    (p.pondType ? '<div class="kv"><span>Pond type</span><b>' + esc(p.pondType) + '</b></div>' : '') +
    (p.avgWeight ? '<div class="kv"><span>Average weight</span><b>' + esc(p.avgWeight) + '</b></div>' : '') +
    '<div class="kv"><span>Last fed</span><b>' + (p.lastFed ? fmtDate(p.lastFed) : 'Not yet') + '</b></div>' +
    (p.harvestBy ? '<div class="kv"><span>Harvest by</span><b>' + fmtDate(p.harvestBy) + '</b></div>' : '') +
    (p.notes ? '<div class="kv"><span>Notes</span><b>' + esc(p.notes) + '</b></div>' : '') +
    '<div class="btn-row"><button class="btn btn-primary" type="button" id="pondFedBtn">Mark fed today</button>' +
    '<button class="btn btn-ghost" type="button" id="pondEditBtn">Edit</button>' +
    '<button class="btn btn-danger-ghost" type="button" id="pondDelBtn">Delete pond</button></div>' +
    '<p class="subhead">Feeding log</p><ul class="timeline">' + (feedLog || '<li class="empty-note">No feedings logged yet.</li>') + '</ul>' +
    '<div class="form-row"><div><label class="field-label" for="feedDate">Date</label><input class="input" id="feedDate" type="date" value="' + todayStr() + '"></div>' +
    '<div><label class="field-label" for="feedAmount">Amount</label><input class="input" id="feedAmount" type="text" placeholder="Amount, e.g. 5 kg"></div></div>' +
    '<label class="field-label" for="feedType">Feed</label><input class="input" id="feedType" type="text" placeholder="Feed, e.g. Floating pellets">' +
    '<button class="btn btn-ghost btn-block" type="button" id="feedAddBtn">Log feeding</button>';
  $('pondFedBtn').addEventListener('click', function () {
    var msg = logPondFeeding(p);
    openPondDetail(id); render();
    toast(msg);
  });
  $('feedAddBtn').addEventListener('click', function () {
    p.feedLog = p.feedLog || [];
    p.feedLog.push({ date: $('feedDate').value || todayStr(), feed: $('feedType').value.trim() || 'Fed', amount: $('feedAmount').value.trim() });
    p.lastFed = $('feedDate').value || todayStr();
    save(); openPondDetail(id); render();
    toast('Feeding logged for ' + p.name + '.');
  });
  $('pondEditBtn').addEventListener('click', function () {
    closeSheets();
    $('pondId').value = p.id;
    $('pondName').value = p.name;
    $('pondSpecies').value = p.species;
    $('pondCount').value = p.count || '';
    $('pondStocked').value = p.stocked || '';
    $('pondFeed').value = p.feed || '';
    $('pondHarvest').value = p.harvestBy || '';
    $('pondSize').value = p.size || '';
    $('pondType').value = p.pondType || '';
    $('pondAvgWeight').value = p.avgWeight || '';
    $('pondNotes').value = p.notes || '';
    $('pondFormTitle').textContent = 'Edit pond';
    openSheet('sheet-pond-form');
  });
  $('pondDelBtn').addEventListener('click', function () {
    askConfirm('Delete ' + p.name + ' and its whole record?', function () {
      state.ponds = state.ponds.filter(function (x) { return x.id !== p.id; });
      save(); closeSheets(); render();
      toast(p.name + ' deleted.');
    });
  });
  enhanceDateInputs($('pondDetailBody'));
  openSheet('sheet-pond-detail');
  currentDetail = { type: 'pond', id: id };
  saveView();
}
function openPlotDetail(id) {
  var pl = state.plots.find(function (x) { return x.id === id; });
  if (!pl) return;
  $('plotDetailName').textContent = pl.name;
  var notes = (pl.notes || []).slice().reverse().map(function (n) {
    return '<li>' + fmtDate(n.date) + ' — ' + esc(n.text) + '</li>';
  }).join('');
  $('plotDetailBody').innerHTML =
    '<div class="kv"><span>Crop</span><b>' + esc(pl.crop) + '</b></div>' +
    (pl.stage ? '<div class="kv"><span>Stage</span><b>' + esc(pl.stage) + '</b></div>' : '') +
    (plotAcres(pl) ? '<div class="kv"><span>Acres</span><b>' + fmtAcres(plotAcres(pl)) + '</b></div>' : '') +
    (pl.area && !plotAcres(pl) ? '<div class="kv"><span>Area</span><b>' + esc(pl.area) + '</b></div>' : '') +
    (pl.planted ? '<div class="kv"><span>Planted</span><b>' + fmtDate(pl.planted) + '</b></div>' : '') +
    (pl.harvestBy ? '<div class="kv"><span>Harvest by</span><b>' + fmtDate(pl.harvestBy) + '</b></div>' : '') +
    '<p class="subhead">Notes</p><ul class="timeline">' + (notes || '<li class="empty-note">No notes yet.</li>') + '</ul>' +
    '<div class="form-row"><div><label class="field-label" for="plotNoteDate">Date</label><input class="input" id="plotNoteDate" type="date" value="' + todayStr() + '"></div>' +
    '<div><label class="field-label" for="plotNoteText">Note</label><input class="input" id="plotNoteText" type="text" placeholder="Note, e.g. Weeded the rows"></div></div>' +
    '<button class="btn btn-ghost btn-block" type="button" id="plotNoteAddBtn">Add note</button>' +
    '<div class="btn-row"><button class="btn btn-ghost" type="button" id="plotEditBtn">Edit</button>' +
    '<button class="btn btn-danger-ghost" type="button" id="plotDelBtn">Delete plot</button></div>';
  $('plotNoteAddBtn').addEventListener('click', function () {
    var text = $('plotNoteText').value.trim();
    if (!text) { toast('Write the note first.'); return; }
    pl.notes = pl.notes || [];
    pl.notes.push({ date: $('plotNoteDate').value || todayStr(), text: text });
    save(); openPlotDetail(id); render();
    toast('Note saved for ' + pl.name + '.');
  });
  $('plotEditBtn').addEventListener('click', function () {
    closeSheets();
    $('plotId').value = pl.id;
    $('plotName').value = pl.name;
    $('plotCrop').value = pl.crop;
    $('plotAcres').value = plotAcres(pl) ? String(Math.round(plotAcres(pl) * 100) / 100) : '';
    $('plotPlanted').value = pl.planted || '';
    $('plotHarvest').value = pl.harvestBy || '';
    $('plotStage').value = pl.stage || '';
    $('plotNotes').value = pl.notes && pl.notes.length ? pl.notes[pl.notes.length - 1].text : '';
    $('plotFormTitle').textContent = 'Edit crop plot';
    openSheet('sheet-plot-form');
  });
  $('plotDelBtn').addEventListener('click', function () {
    askConfirm('Delete ' + pl.name + ' and its whole record?', function () {
      state.plots = state.plots.filter(function (x) { return x.id !== pl.id; });
      save(); closeSheets(); render();
      toast(pl.name + ' deleted.');
    });
  });
  enhanceDateInputs($('plotDetailBody'));
  openSheet('sheet-plot-detail');
  currentDetail = { type: 'plot', id: id };
  saveView();
}

/* ---- render all ---- */
function render() {
  refreshAvatar();
  renderHome();
  renderRecords();
  renderStock();
  renderMoney();
  renderProfile();
  renderTrialNotices();
  renderLimitStates();
}

/* Trial reminder: in the last 2 days of the trial, a gold notice on
   Home and Profile says plainly when the trial ends and what the
   first charge will be — or, for a trial with no PayPal
   subscription behind it, that it is time to choose a plan. PayPal
   also emails the farmer; this notice is the app's part. */
function renderTrialNotices() {
  var show = trialActive() && trialDaysLeft() <= 2;
  var html = '';
  if (show) {
    var d = trialDaysLeft();
    var days = d + (d === 1 ? ' day' : ' days');
    if (state.testerTrial) {
      html = 'Your tester trial ends in ' + esc(days) + ' — no payment will be taken. Choose a plan to keep adding records.';
    } else if (state.subscriptionId && state.plan !== 'free') {
      html = 'Your free trial ends in ' + esc(days) + ' — you\'ll be charged ' + esc(tierMonthlyPrice(state.plan)) + ' / month on ' + esc(trialChargeDate()) + ' unless you cancel. <a href="https://www.paypal.com/myaccount/autopay/" target="_blank" rel="noopener">Cancel in PayPal</a>';
    } else {
      html = 'Your free trial ends in ' + esc(days) + ' — choose a plan to keep going.';
    }
  }
  ['trialNoticeHome', 'trialNoticeProfile'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.hidden = !show;
    if (show) el.innerHTML = html;
  });
}

/* Add buttons, money shortcuts and tabs under the plan limit.
   Each add button is off only when its OWN cap is hit — a farmer
   at their animal limit can still add a pond, and vice versa.
   A farmer with no access at all (no plan, trial ended, or
   subscription ended) has every add button off too — but their
   tabs stay OPEN, so their records stay visible, read-only.
   The three tabs shut together only when a paid farm is at (or
   over) its plan limit as a whole: then the farmer can still see
   Home and Profile and reach the plans sheet, but My Farm, Stock
   and Money do not open. Disabled buttons and tabs look disabled
   (greyed) and tapping them does nothing. */
function renderLimitStates() {
  var over = isOverPlanLimit();
  var noAccess = !hasAccess();
  var canAnimals = canAddAnything();
  $('addAnimalBtn').disabled = !canAnimals;
  $('bulkAddBtn').disabled = !canAnimals;
  $('addPondBtn').disabled = !canAddPond().ok;
  $('addPlotBtn').disabled = !canAddAnyPlot();
  /* The home "Add" shortcut opens the first farm type's add form,
     so it is off exactly when that form's button is off. */
  var qaOff = hasType('livestock') ? !canAnimals
    : hasType('fish') ? !canAddPond().ok
    : hasType('crop') ? !canAddAnyPlot() : true;
  $('qaAdd').disabled = qaOff;
  /* Over the limit, or with no access: the money actions and the
     reminder shortcut go grey — no new transactions — while Home
     stays view-only. */
  $('qaSale').disabled = over || noAccess;
  $('qaInvoice').disabled = over || noAccess;
  $('qaReminder').disabled = over || noAccess;
  $('addReminderBtn').disabled = over || noAccess;
  document.querySelectorAll('.tab').forEach(function (b) {
    var t = b.getAttribute('data-tab');
    b.disabled = over && (t === 'records' || t === 'stock' || t === 'money');
  });
  /* If the farmer is looking at a tab that just shut, send them
     Home — Home and Profile are never shut. */
  if (over && currentTab !== 'home' && currentTab !== 'profile') showTab('home');
}

/* Which side of a Paid now / On credit choice is active ('paid' if
   none is marked — the safe default is cash in hand). */
function payChoice(id) {
  var active = document.querySelector('#' + id + ' .pay-choice-btn.is-active');
  return active ? active.getAttribute('data-pay') : 'paid';
}
function resetPayChoice(id, value) {
  document.querySelectorAll('#' + id + ' .pay-choice-btn').forEach(function (b) {
    b.classList.toggle('is-active', b.getAttribute('data-pay') === value);
  });
}
function wirePayChoice(id, hintId, hints) {
  document.querySelectorAll('#' + id + ' .pay-choice-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#' + id + ' .pay-choice-btn').forEach(function (x) { x.classList.remove('is-active'); });
      b.classList.add('is-active');
      var hint = $(hintId);
      if (hint) hint.textContent = hints[b.getAttribute('data-pay')] || '';
    });
  });
}

/* ---- forms and actions ---- */
function updateFlockCountVisibility() {
  var poultry = isPoultry($('animalSpecies').value);
  $('flockCountWrap').hidden = !poultry;
  if (!poultry) $('animalCount').value = 1;
}
function updateBulkSpeciesHint() {
  var species = $('bulkSpecies').value;
  var hint = $('bulkSpeciesHint');
  if (isPoultry(species)) {
    hint.hidden = false;
    hint.textContent = 'One flock record is created for the whole batch — no separate record per bird. Name it after the flock, e.g. Layers.';
  } else {
    hint.hidden = true;
  }
}
function wireForms() {
  $('animalForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('animalError');
    var name = $('animalName').value.trim();
    if (!name) { err.textContent = 'Please name the animal.'; err.hidden = false; return; }
    var species = $('animalSpecies').value;
    var count = isPoultry(species) ? Math.max(1, Math.floor(Number($('animalCount').value) || 1)) : 1;
    var id = $('animalId').value;
    if (!id) {
      var check = canAddAnimals(species, count);
      if (!check.ok) {
        err.hidden = true;
        closeSheets();
        openPlansSheet();
        upgradeNeedTier = check.need;
        renderUpgradeSheet();
        toast(check.why + ' ' + limitToast(check.need));
        return;
      }
    }
    err.hidden = true;
    var data = {
      name: name,
      species: species,
      sex: $('animalSex').value,
      dob: $('animalDob').value || '',
      notes: $('animalNotes').value.trim()
    };
    if (isPoultry(species)) data.count = count;
    if (id) {
      var a = state.animals.find(function (x) { return x.id === id; });
      if (a) Object.assign(a, data);
      toast(name + ' updated.');
    } else {
      state.animals.push(Object.assign({
        id: uid(), tag: 'KUA-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        vaccinations: [], heat: [], breeding: [], photos: [], weights: [], targetKg: '', createdAt: todayStr()
      }, data));
      toast(name + ' added — its QR tag is ready.');
    }
    save(); closeSheets(); render();
  });
  /* Show the flock-size field only for poultry species — chickens
     are kept in flocks, one record per flock. */
  $('animalSpecies').addEventListener('change', updateFlockCountVisibility);
  /* Bulk-add: create many animals at once, named PREFIX-001,
     PREFIX-002, … Each gets its own id and tag, so its QR code
     (https://kuafarmersapp.com/a/<id>) is its own, exactly like a
     single-added animal. Same defaults as the single form — sex
     defaults to Female (the single form's first option), no dob,
     no notes, no vaccinations. One pass, one save, one render, so
     500 animals never freeze the UI.
     Poultry is different: chickens are kept in flocks, so bulk-add
     creates ONE flock record with count = the entered number (no
     separate record per bird), named after the prefix. Gate: the
     add must fit the plan's allowance for that species — Small 50
     birds/rabbits, Farm 99 medium / 499 birds / 9 cattle. If the
     request exceeds that, NOTHING is created — the upgrade sheet
     opens instead. Trial users may add up to 500 at once. A farmer
     with no access cannot bulk-add at all. */
  $('bulkSpecies').addEventListener('change', updateBulkSpeciesHint);
  $('bulkAddForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('bulkAddError');
    var count = Number($('bulkCount').value);
    var prefix = $('bulkPrefix').value.trim();
    if (!prefix) { err.textContent = 'Please enter a name prefix, e.g. BVS.'; err.hidden = false; return; }
    if (!count || Math.floor(count) !== count || count < 1 || count > 500) {
      err.textContent = 'Enter a whole number from 1 to 500.';
      err.hidden = false;
      return;
    }
    var species = $('bulkSpecies').value;
    var check = canAddAnimals(species, count);
    if (!check.ok) {
      err.hidden = true;
      closeSheets();
      openPlansSheet();
      upgradeNeedTier = check.need;
      renderUpgradeSheet();
      toast(check.why + ' ' + limitToast(check.need));
      return;
    }
    err.hidden = true;
    if (isPoultry(species)) {
      /* One flock record for the whole batch. */
      state.animals.push({
        id: uid(), tag: 'KUA-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
        name: prefix, species: species, sex: 'Female', count: count, dob: '', notes: '',
        vaccinations: [], heat: [], breeding: [], photos: [], weights: [], targetKg: '', createdAt: todayStr()
      });
      save(); closeSheets(); render();
      toast('Flock of ' + count + ' ' + species.toLowerCase() + (count > 1 ? 's' : '') + ' added — its QR tag is ready.');
      return;
    }
    var seenIds = {};
    var seenTags = {};
    state.animals.forEach(function (x) { seenIds[x.id] = true; seenTags[x.tag] = true; });
    for (var i = 1; i <= count; i++) {
      var id = uid();
      while (seenIds[id]) id = uid();
      seenIds[id] = true;
      var tag = 'KUA-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      while (seenTags[tag]) tag = 'KUA-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      seenTags[tag] = true;
      state.animals.push({
        id: id, tag: tag,
        name: prefix + '-' + String(i).padStart(3, '0'),
        species: species, sex: 'Female', dob: '', notes: '',
        vaccinations: [], heat: [], breeding: [], photos: [], weights: [], targetKg: '', createdAt: todayStr()
      });
    }
    save(); closeSheets(); render();
    toast(count + (count === 1 ? ' animal' : ' animals') + ' added — their QR tags are ready.');
  });
  $('pondForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('pondError');
    var name = $('pondName').value.trim();
    if (!name) { err.textContent = 'Please name the pond.'; err.hidden = false; return; }
    var id = $('pondId').value;
    if (!id) {
      var pcheck = canAddPond();
      if (!pcheck.ok) {
        err.hidden = true;
        closeSheets();
        openPlansSheet();
        upgradeNeedTier = pcheck.need;
        renderUpgradeSheet();
        toast(pcheck.why + ' ' + limitToast(pcheck.need));
        return;
      }
    }
    err.hidden = true;
    var data = {
      name: name, species: $('pondSpecies').value,
      count: Number($('pondCount').value) || 0,
      stocked: $('pondStocked').value || '',
      feed: $('pondFeed').value.trim(),
      harvestBy: $('pondHarvest').value || '',
      size: $('pondSize').value.trim(),
      pondType: $('pondType').value || '',
      avgWeight: $('pondAvgWeight').value.trim(),
      notes: $('pondNotes').value.trim()
    };
    if (id) {
      var p = state.ponds.find(function (x) { return x.id === id; });
      if (p) Object.assign(p, data);
      toast(name + ' updated.');
    } else {
      state.ponds.push(Object.assign({ id: uid(), lastFed: '', feedLog: [], createdAt: todayStr() }, data));
      toast(name + ' added.');
    }
    save(); closeSheets(); render();
  });
  $('plotForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('plotError');
    var name = $('plotName').value.trim();
    var crop = $('plotCrop').value.trim();
    if (!name) { err.textContent = 'Please name the plot.'; err.hidden = false; return; }
    if (!crop) { err.textContent = 'Please enter the crop.'; err.hidden = false; return; }
    err.hidden = true;
    var id = $('plotId').value;
    var acresVal = Number($('plotAcres').value);
    acresVal = (isFinite(acresVal) && acresVal > 0) ? Math.round(acresVal * 100) / 100 : 0;
    if (!id) {
      var acheck = canAddPlot(acresVal);
      if (!acheck.ok) {
        err.hidden = true;
        closeSheets();
        openPlansSheet();
        upgradeNeedTier = acheck.need;
        renderUpgradeSheet();
        toast(acheck.why + ' ' + limitToast(acheck.need));
        return;
      }
    }
    var data = {
      name: name, crop: crop, acres: acresVal, area: '',
      planted: $('plotPlanted').value || '', harvestBy: $('plotHarvest').value || '',
      stage: $('plotStage').value || ''
    };
    var noteText = $('plotNotes').value.trim();
    if (id) {
      var pl = state.plots.find(function (x) { return x.id === id; });
      if (pl) { Object.assign(pl, data); if (noteText) { pl.notes = pl.notes || []; pl.notes.push({ date: todayStr(), text: noteText }); } }
      toast(name + ' updated.');
    } else {
      state.plots.push(Object.assign({ id: uid(), notes: noteText ? [{ date: todayStr(), text: noteText }] : [], createdAt: todayStr() }, data));
      toast(name + ' added.');
    }
    save(); closeSheets(); render();
  });
  $('stockForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('stockError');
    var name = $('stockName').value.trim();
    var qty = Number($('stockQty').value);
    if (!name) { err.textContent = 'Please name the item.'; err.hidden = false; return; }
    if (!($('stockUnit').value.trim())) { err.textContent = 'Please enter the unit (kg, bags, litres…).'; err.hidden = false; return; }
    if (isNaN(qty) || qty < 0) { err.textContent = 'Please enter a quantity of 0 or more.'; err.hidden = false; return; }
    err.hidden = true;
    var id = $('stockId').value;
    var data = {
      name: name, category: $('stockCategory').value, unit: $('stockUnit').value.trim(),
      qty: qty, lowAt: Number($('stockLow').value) || 0,
      price: Number($('stockPrice').value) || 0
    };
    if (id) {
      var s = state.stock.find(function (x) { return x.id === id; });
      if (s) Object.assign(s, data);
      toast(name + ' updated.');
    } else {
      state.stock.push(Object.assign({ id: uid(), createdAt: todayStr() }, data));
      toast(name + ' added to stock.');
    }
    save(); closeSheets(); render();
  });
  $('expenseForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('expenseError');
    var item = $('expenseItem').value.trim();
    var amount = Number($('expenseAmount').value);
    if (!item) { err.textContent = 'Please say what you paid for.'; err.hidden = false; return; }
    if (isNaN(amount) || amount <= 0) { err.textContent = 'Please enter an amount above zero.'; err.hidden = false; return; }
    err.hidden = true;
    state.expenses.push({ id: uid(), date: todayStr(), item: item, amount: amount });
    save(); closeSheets(); render();
    toast('Expense saved to your cash book.');
  });
  $('saleForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('saleError');
    var v = $('saleItem').value;
    var qty = Number($('saleQty').value);
    var price = Number($('salePrice').value);
    var buyer = ($('saleBuyer') && $('saleBuyer').value || '').trim();
    if (isNaN(qty) || qty <= 0) { err.hidden = true; toast('Enter a quantity first.'); return; }
    if (isNaN(price) || price < 0) { err.textContent = 'Please enter a price of 0 or more.'; err.hidden = false; return; }
    var payment = payChoice('salePayChoice');
    if (payment === 'credit' && !buyer) { err.textContent = 'Please enter the buyer’s name — Kua needs to know who owes you.'; err.hidden = false; return; }
    err.hidden = true;
    var ok;
    if (v === '__other') {
      var label = ($('saleOther') && $('saleOther').value || '').trim();
      if (!label) { err.textContent = 'Please name the item you sold.'; err.hidden = false; return; }
      ok = doSale(label, qty, price, null, buyer, payment);
    } else {
      var id = v.replace('stock:', '');
      var item = state.stock.find(function (s) { return s.id === id; });
      if (!item) { err.textContent = 'Pick an item first.'; err.hidden = false; return; }
      ok = doSale(item.name, qty, price, id, buyer, payment);
    }
    if (ok) {
      $('saleQty').value = 10;
      $('salePrice').value = '';
      $('saleBuyer').value = '';
      updateSaleTotal();
      resetPayChoice('salePayChoice', 'paid');
      $('salePayHint').textContent = 'The buyer pays now and the cash book is updated.';
      closeSheets();
      showTab('money');
    }
  });
  $('saleItem').addEventListener('change', syncSalePrice);
  $('saleQty').addEventListener('input', updateSaleTotal);
  $('salePrice').addEventListener('input', updateSaleTotal);
  $('invoiceAddLine').addEventListener('click', function () {
    state._invLines.push({ desc: '', qty: '', price: '' });
    renderInvoiceForm();
  });
  $('invoiceForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('invoiceError');
    var buyer = $('invoiceBuyer').value.trim();
    var items = (state._invLines || []).filter(function (l) { return (l.desc || '').trim() !== ''; })
      .map(function (l) { return { desc: l.desc.trim(), qty: Number(l.qty) || 0, price: Number(l.price) || 0 }; });
    if (!buyer) { err.textContent = 'Please enter the buyer.'; err.hidden = false; return; }
    if (!items.length) { err.textContent = 'Add at least one line to the invoice.'; err.hidden = false; return; }
    err.hidden = true;
    state.invoiceSeq += 1;
    var total = 0;
    items.forEach(function (it) { total += it.qty * it.price; });
    /* Paid now: the money is in hand, so the cash book gains it at
       once and the invoice is a receipt. On credit (the usual way
       an invoice works): no cash yet — a debt is opened for the
       buyer, and the money counts only when it is paid. */
    var invPaid = payChoice('invoicePayChoice') === 'paid';
    var inv = {
      id: uid(), number: 'INV-' + String(state.invoiceSeq).padStart(4, '0'),
      date: todayStr(), buyer: buyer, items: items, total: total, paid: invPaid
    };
    state.invoices.push(inv);
    if (invPaid) {
      state.sales.push({ id: uid(), date: todayStr(), item: 'Invoice ' + inv.number + ' — ' + buyer, qty: 1, price: total, total: total, buyer: buyer, invoiceId: inv.id, kind: 'invoice' });
    } else if (total > 0) {
      state.debts.push({ id: uid(), buyer: buyer, amount: total, paidAmount: 0, date: todayStr(), saleRef: 'Invoice ' + inv.number, invoiceNo: inv.number });
    }
    state._invLines = [{ desc: '', qty: '', price: '' }];
    resetPayChoice('invoicePayChoice', 'credit');
    $('invoicePayHint').textContent = 'The buyer pays later — Kua remembers what they owe.';
    save(); closeSheets(); render();
    openInvoiceView(inv.id);
    toast(invPaid ? 'Invoice ' + inv.number + ' saved and marked paid.' : 'Invoice ' + inv.number + ' saved — ' + buyer + ' owes ' + money(total) + '.');
  });
  $('debtPayForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('debtPayError');
    var amount = Number($('debtPayAmount').value);
    if (isNaN(amount) || amount <= 0) { err.textContent = 'Please enter an amount above zero.'; err.hidden = false; return; }
    err.hidden = true;
    var res = recordDebtPayment(currentDebtorKey, amount, $('debtPayDate').value || todayStr());
    closeSheets(); render();
    if (res.applied <= 0) { toast('Nothing to pay — this buyer is settled.'); return; }
    toast(res.stillOwed > 0
      ? 'Payment recorded: ' + money(res.applied) + ' — ' + money(res.stillOwed) + ' still owed by ' + res.display + '.'
      : 'Payment recorded: ' + money(res.applied) + '. ' + res.display + ' is settled.');
  });
  $('reminderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (blockIfNoAccess()) return;
    var err = $('reminderError');
    var text = $('reminderText').value.trim();
    var due = $('reminderDue').value;
    if (!text) { err.textContent = 'Please write the reminder.'; err.hidden = false; return; }
    if (!due) { err.textContent = 'Please pick a due date.'; err.hidden = false; return; }
    err.hidden = true;
    state.reminders.push({ id: uid(), text: text, due: due, done: false });
    save(); closeSheets(); render();
    toast('Reminder saved.');
  });
  $('profileEditForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('peError');
    var name = $('peName').value.trim();
    var farm = $('peFarm').value.trim();
    var ccode = $('peCountry').value;
    if (!name) { err.textContent = 'Please enter your name.'; err.hidden = false; return; }
    if (!farm) { err.textContent = 'Please enter your farm name.'; err.hidden = false; return; }
    if (!ccode) { err.textContent = 'Please choose your country.'; err.hidden = false; return; }
    err.hidden = true;
    state.profile.name = name;
    state.profile.farm = farm;
    state.profile.country = ccode;
    state.profile.region = ccode === 'GHA' ? $('peRegion').value : '';
    state.profile.town = $('peTown').value;
    /* Picking a town takes the card back to the town forecast. */
    locForecast = null;
    setLocNote('');
    if (window._peLogoData) state.profile.logo = window._peLogoData;
    save(); closeSheets(); render();
    toast('Profile saved.');
  });
}

/* ---- global click delegation for dynamic buttons ---- */
function wireClicks() {
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-close]');
    if (t) { closeSheets(); return; }
    var el = e.target.closest('[data-open-animal],[data-open-pond],[data-open-plot],[data-open-invoice],[data-open-debtor],[data-stock-inc],[data-stock-dec],[data-stock-edit],[data-stock-del],[data-stock-sell],[data-done-reminder],[data-inv-share],[data-inv-download],[data-inv-print],[data-inv-paid],[data-inv-del],[data-pond-feed],[data-pond-sell],[data-show-more],[data-settled-toggle],[data-page-prev],[data-page-next],[data-page-goto]');
    if (!el) return;
    if (el.hasAttribute('data-page-prev') || el.hasAttribute('data-page-next') || el.hasAttribute('data-page-goto')) {
      var pk, pg;
      if (el.hasAttribute('data-page-prev')) { pk = el.getAttribute('data-page-prev'); listPage[pk] = (listPage[pk] || 1) - 1; }
      else if (el.hasAttribute('data-page-next')) { pk = el.getAttribute('data-page-next'); listPage[pk] = (listPage[pk] || 1) + 1; }
      else { var parts = el.getAttribute('data-page-goto').split(':'); pk = parts[0]; pg = parseInt(parts[1], 10); listPage[pk] = isNaN(pg) ? 1 : pg; }
      if (pk === 'stock') renderStock();
      else if (pk === 'cash') renderMoney();
      else renderRecords();
      /* Bring the top of the list back into view, so the new page
         starts where the reader is looking instead of leaving them
         at the bottom of the old page. */
      var listEl = pk === 'stock' ? $('stockList') : (pk === 'cash' ? $('cashList') : $('animalList'));
      if (listEl && listEl.scrollIntoView) listEl.scrollIntoView({ block: 'start' });
      return;
    }
    if (el.hasAttribute('data-show-more')) {
      var moreKey = el.getAttribute('data-show-more');
      shownCount[moreKey] = (shownCount[moreKey] || SHOW_MORE_STEP) + SHOW_MORE_STEP;
      if (moreKey === 'cash' || moreKey === 'invoices') renderMoney();
      else if (moreKey === 'stock') renderStock();
      else renderRecords();
      return;
    }
    if (el.hasAttribute('data-settled-toggle')) {
      settledOpen = !settledOpen;
      renderDebtors();
      return;
    }
    var id;
    if (el.hasAttribute('data-open-animal')) { openAnimalDetail(el.getAttribute('data-open-animal')); return; }
    if (el.hasAttribute('data-open-debtor')) { openDebtor(el.getAttribute('data-open-debtor')); return; }
    if (el.hasAttribute('data-pond-feed')) {
      var pf = state.ponds.find(function (x) { return x.id === el.getAttribute('data-pond-feed'); });
      if (pf) { toast(logPondFeeding(pf)); render(); }
      return;
    }
    if (el.hasAttribute('data-pond-sell')) { sellFishFromPond(el.getAttribute('data-pond-sell')); return; }
    if (el.hasAttribute('data-open-pond')) { openPondDetail(el.getAttribute('data-open-pond')); return; }
    if (el.hasAttribute('data-open-plot')) { openPlotDetail(el.getAttribute('data-open-plot')); return; }
    if (el.hasAttribute('data-open-invoice')) { openInvoiceView(el.getAttribute('data-open-invoice')); return; }
    if (el.hasAttribute('data-stock-inc') || el.hasAttribute('data-stock-dec')) {
      id = el.getAttribute('data-stock-inc') || el.getAttribute('data-stock-dec');
      var s = state.stock.find(function (x) { return x.id === id; });
      if (s) {
        s.qty = Math.max(0, Number(s.qty) + (el.hasAttribute('data-stock-inc') ? 1 : -1));
        save(); render();
      }
      return;
    }
    if (el.hasAttribute('data-stock-edit')) {
      id = el.getAttribute('data-stock-edit');
      var se = state.stock.find(function (x) { return x.id === id; });
      if (!se) return;
      $('stockId').value = se.id;
      $('stockName').value = se.name;
      $('stockCategory').value = se.category;
      $('stockUnit').value = se.unit;
      $('stockQty').value = se.qty;
      $('stockLow').value = se.lowAt || '';
      $('stockPrice').value = se.price || '';
      $('stockFormTitle').textContent = 'Edit stock item';
      $('stockDeleteBtn').hidden = false;
      openSheet('sheet-stock-form');
      return;
    }
    if (el.hasAttribute('data-stock-del')) {
      id = el.getAttribute('data-stock-del');
      var sd = state.stock.find(function (x) { return x.id === id; });
      if (!sd) return;
      askConfirm('Delete ' + sd.name + ' from stock?', function () {
        state.stock = state.stock.filter(function (x) { return x.id !== id; });
        save(); render();
        toast(sd.name + ' deleted.');
      });
      return;
    }
    if (el.hasAttribute('data-stock-sell')) {
      id = el.getAttribute('data-stock-sell');
      showTab('money');
      var sel = $('saleItem');
      sel.value = 'stock:' + id;
      syncSalePrice();
      openSheet('sheet-sale');
      toast('Enter the quantity and price, then tap Record sale.');
      return;
    }
    if (el.hasAttribute('data-done-reminder')) {
      id = el.getAttribute('data-done-reminder');
      var r = state.reminders.find(function (x) { return x.id === id; });
      if (r) { r.done = true; save(); render(); toast('Reminder done. Well done, farmer.'); }
      return;
    }
    if (el.hasAttribute('data-inv-share') || el.hasAttribute('data-inv-download') || el.hasAttribute('data-inv-print') || el.hasAttribute('data-inv-paid') || el.hasAttribute('data-inv-del')) {
      id = el.getAttribute('data-inv-share') || el.getAttribute('data-inv-download') || el.getAttribute('data-inv-print') || el.getAttribute('data-inv-paid') || el.getAttribute('data-inv-del');
      var inv = state.invoices.find(function (x) { return x.id === id; });
      if (!inv) return;
      if (el.hasAttribute('data-inv-share')) {
        var text = (inv.paid ? 'Receipt ' : 'Invoice ') + inv.number + ' — ' + inv.buyer + ' — ' + money(inv.total) + ' (' + state.profile.farm + ')';
        if (navigator.share) {
          navigator.share({ title: (inv.paid ? 'Receipt ' : 'Invoice ') + inv.number, text: text }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            toast('Invoice details copied — paste them into WhatsApp.');
          }).catch(function () {
            toast('Copy did not work — use Download instead.');
          });
        } else {
          toast('Copy is not available here — use Download instead.');
        }
        return;
      }
      if (el.hasAttribute('data-inv-download')) {
        var doc = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + esc(inv.number) + '</title><style>body{font-family:Arial,sans-serif;max-width:640px;margin:24px auto;padding:0 16px;color:#14201a}h2{color:#115740}.inv-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:16px}.inv-head img{width:54px;height:54px;object-fit:contain}.inv-logo--initials{width:54px;height:54px;flex:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(90deg,#092b1d,#115740);color:#fff;font-weight:800;font-size:1.3rem;border-radius:12px}.inv-table{width:100%;border-collapse:collapse;margin:12px 0}.inv-table th,.inv-table td{border-bottom:1px solid #ddd;padding:8px 4px;text-align:left}</style></head><body>' + invoiceDocHtml(inv) + '</body></html>';
        downloadFile('invoice-' + inv.number + '.html', doc, 'text/html');
        toast('Invoice downloaded — open it to print.');
        return;
      }
      if (el.hasAttribute('data-inv-print')) {
        var pa = $('printArea');
        pa.innerHTML = invoiceDocHtml(inv);
        pa.hidden = false;
        window.print();
        setTimeout(function () { pa.hidden = true; pa.innerHTML = ''; }, 500);
        return;
      }
      if (el.hasAttribute('data-inv-paid')) {
        inv.paid = !inv.paid;
        var debt = (state.debts || []).find(function (x) { return x.invoiceNo === inv.number; });
        if (inv.paid) {
          /* Only the part not yet paid through the ledger counts as
             new cash — a part-payment already sits in the cash book,
             so adding the full total again would double-count it. */
          var already = state.sales.some(function (s) { return s.invoiceId === inv.id; });
          var remaining = debt ? Math.max(0, inv.total - (Number(debt.paidAmount) || 0)) : inv.total;
          if (!already && remaining > 0) {
            state.sales.push({ id: uid(), date: todayStr(), item: 'Invoice ' + inv.number + ' — ' + inv.buyer, qty: 1, price: remaining, total: remaining, buyer: inv.buyer, invoiceId: inv.id, kind: 'invoice' });
          }
          if (debt) debt.paidAmount = inv.total;
          save(); render(); openInvoiceView(id);
          toast('Marked paid and added to your cash book.');
        } else {
          var removed = state.sales.filter(function (s) { return s.invoiceId === inv.id; });
          var removedTotal = removed.reduce(function (s, x) { return s + (Number(x.total) || 0); }, 0);
          state.sales = state.sales.filter(function (s) { return s.invoiceId !== inv.id; });
          if (debt) debt.paidAmount = Math.max(0, Math.round(((Number(debt.paidAmount) || 0) - removedTotal) * 100) / 100);
          save(); render(); openInvoiceView(id);
          toast(inv.number + ' marked unpaid.');
        }
        return;
      }
      if (el.hasAttribute('data-inv-del')) {
        askConfirm('Delete invoice ' + inv.number + '?', function () {
          if (inv.paid) { state.sales = state.sales.filter(function (s) { return s.invoiceId !== inv.id; }); }
          /* The credit behind this invoice goes with it; cash already
             received stays in the cash book — that money is real. */
          state.debts = (state.debts || []).filter(function (x) { return x.invoiceNo !== inv.number; });
          state.invoices = state.invoices.filter(function (x) { return x.id !== id; });
          save(); closeSheets(); render();
          toast(inv.number + ' deleted.');
        });
        return;
      }
    }
  });
  $('sheetBackdrop').addEventListener('click', closeSheets);
  $('confirmYes').addEventListener('click', function () {
    var cb = confirmCb;
    confirmCb = null;
    closeSheets();
    if (cb) cb();
  });
}

/* ---- static buttons ---- */
function wireButtons() {
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
  });
  document.querySelectorAll('.seg-btn').forEach(function (b) {
    b.addEventListener('click', function () { showRec(b.getAttribute('data-rec')); });
  });
  $('hdrAvatar').addEventListener('click', function () { showTab('profile'); });
  if ($('weatherLocBtn')) $('weatherLocBtn').addEventListener('click', useMyLocation);
  $('animalDetailBack').addEventListener('click', function () {
    hideAnimalDetailPage();
    showTab('records');
    showRec('animals');
  });
  $('openAnalyticsBtn').addEventListener('click', openAnalytics);
  $('analyticsBack').addEventListener('click', function () {
    hideAnalyticsPage();
    showTab('home');
  });
  $('addReminderBtn').addEventListener('click', function () {
    $('reminderText').value = '';
    $('reminderDue').value = todayStr();
    openSheet('sheet-reminder-form');
  });
  $('hdrBell').addEventListener('click', function () {
    var card = $('remindersCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('qaSale').addEventListener('click', function () {
    showTab('money');
    if ($('sheet-sale')) openSheet('sheet-sale');
  });
  $('qaAdd').addEventListener('click', function () {
    if (hasType('livestock')) { $('addAnimalBtn').click(); }
    else if (hasType('fish')) { $('addPondBtn').click(); }
    else if (hasType('crop')) { $('addPlotBtn').click(); }
  });
  $('qaInvoice').addEventListener('click', function () {
    showTab('money');
    $('addInvoiceBtn').click();
  });
  $('qaReminder').addEventListener('click', function () { $('addReminderBtn').click(); });
  $('tileAnimals').addEventListener('click', function () { showTab('records'); showRec('animals'); });
  $('tileFish').addEventListener('click', function () { showTab('records'); showRec('ponds'); });
  $('tilePlots').addEventListener('click', function () { showTab('records'); showRec('crops'); });
  $('tileStock').addEventListener('click', function () { showTab('stock'); });
  $('addAnimalBtn').addEventListener('click', function () {
    if (!canAddAnything()) {
      openPlansSheet();
      upgradeNeedTier = nextTierUp();
      renderUpgradeSheet();
      toast(limitToast(upgradeNeedTier));
      return;
    }
    $('animalForm').reset();
    $('animalId').value = '';
    $('animalCount').value = 1;
    $('animalFormTitle').textContent = 'Add animal';
    updateFlockCountVisibility();
    openSheet('sheet-animal-form');
  });
  $('scanQrBtn').addEventListener('click', function () { openScanner(); });
  $('bulkAddBtn').addEventListener('click', function () {
    $('bulkAddForm').reset();
    $('bulkAddError').hidden = true;
    updateBulkSpeciesHint();
    var c = farmCounts();
    $('bulkAddHint').textContent = trialActive()
      ? 'Free trial — full access for ' + trialLabel() + '. Each animal gets its own name, tag and QR code.'
      : state.plan === 'commercial'
        ? 'Unlimited animals on your plan — add up to 500 at once. Each animal gets its own name, tag and QR code.'
        : state.plan === 'farm'
          ? 'Farm plan: up to 99 goats, sheep and pigs, 499 birds and rabbits, 9 cattle. Each animal gets its own name, tag and QR code.'
          : state.plan === 'small'
            ? 'Small plan: up to 50 birds and rabbits together. Each flock gets its own name, tag and QR code.'
            : 'Choose a plan to start your 7-day free trial. Each animal gets its own name, tag and QR code.';
    openSheet('sheet-bulk-add');
  });
  $('scannerClose').addEventListener('click', function () { closeScanner(); });
  $('addPondBtn').addEventListener('click', function () {
    var pcheck = canAddPond();
    if (!pcheck.ok) {
      openPlansSheet();
      upgradeNeedTier = pcheck.need;
      renderUpgradeSheet();
      toast(pcheck.why + ' ' + limitToast(pcheck.need));
      return;
    }
    $('pondForm').reset();
    $('pondId').value = '';
    $('pondFormTitle').textContent = 'Add pond';
    openSheet('sheet-pond-form');
  });
  $('addPlotBtn').addEventListener('click', function () {
    $('plotForm').reset();
    $('plotId').value = '';
    $('plotFormTitle').textContent = 'Add crop plot';
    openSheet('sheet-plot-form');
  });
  $('addStockBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    $('stockForm').reset();
    $('stockId').value = '';
    $('stockFormTitle').textContent = 'Add stock item';
    $('stockDeleteBtn').hidden = true;
    openSheet('sheet-stock-form');
  });
  $('stockDeleteBtn').addEventListener('click', function () {
    var id = $('stockId').value;
    var sd = state.stock.find(function (x) { return x.id === id; });
    if (!sd) return;
    askConfirm('Delete ' + sd.name + ' from stock?', function () {
      state.stock = state.stock.filter(function (x) { return x.id !== id; });
      save(); closeSheets(); render();
      toast(sd.name + ' deleted.');
    });
  });
  $('recordSaleBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    $('saleQty').value = 10;
    updateSaleTotal();
    resetPayChoice('salePayChoice', 'paid');
    $('salePayHint').textContent = 'The buyer pays now and the cash book is updated.';
    openSheet('sheet-sale');
  });
  /* Paid now / On credit choices on the sale and invoice sheets. */
  wirePayChoice('salePayChoice', 'salePayHint', {
    paid: 'The buyer pays now and the cash book is updated.',
    credit: 'The buyer pays later — Kua remembers what they owe.'
  });
  wirePayChoice('invoicePayChoice', 'invoicePayHint', {
    paid: 'The buyer pays now — the invoice is a receipt.',
    credit: 'The buyer pays later — Kua remembers what they owe.'
  });
  $('reportMonth').addEventListener('change', function () {
    state._reportMonth = this.value || todayStr().slice(0, 7);
    renderReport();
  });
  $('shareReportBtn').addEventListener('click', function () {
    var text = reportShareText();
    if (navigator.share) {
      navigator.share({ title: 'Kua monthly report', text: text }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('Report copied — paste it into WhatsApp.');
      }).catch(function () {
        toast('Copy did not work — try again.');
      });
    } else {
      toast('Sharing is not available here.');
    }
  });
  $('addExpenseBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    $('expenseForm').reset();
    openSheet('sheet-expense-form');
  });
  $('addInvoiceBtn').addEventListener('click', function () {
    if (blockIfNoAccess()) return;
    $('invoiceForm').reset();
    state._invLines = [{ desc: '', qty: '', price: '' }];
    renderInvoiceForm();
    resetPayChoice('invoicePayChoice', 'credit');
    $('invoicePayHint').textContent = 'The buyer pays later — Kua remembers what they owe.';
    openSheet('sheet-invoice-form');
  });
  $('editProfileBtn').addEventListener('click', function () {
    $('peName').value = state.profile.name;
    $('peFarm').value = state.profile.farm;
    fillCountrySelect($('peCountry'), state.profile.country);
    syncLocation('pe', true);
    $('peLogoPreview').innerHTML = state.profile.logo
      ? '<img src="' + esc(state.profile.logo) + '" alt="Farm logo preview" style="width:100%;height:100%;object-fit:cover;border-radius:14px">'
      : '<span>No logo yet</span>';
    window._peLogoData = '';
    openSheet('sheet-profile-edit');
  });
  $('settingsLogoBtn').addEventListener('click', function () { $('editProfileBtn').click(); });
  $('settingsCountryBtn').addEventListener('click', function () { $('editProfileBtn').click(); });
  $('settingsOfflineBtn').addEventListener('click', function () {
    toast('Offline-first: everything on this screen already works without a network connection.');
  });
  $('peCountry').addEventListener('change', function () { syncLocation('pe', false); });
  $('peRegion').addEventListener('change', function () { fillTownSelect($('peTown'), 'GHA', $('peRegion').value, ''); });
  $('peLogoInput').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    fileToDataUrl(f, 512, function (url) {
      if (!url) { toast('That image could not be read.'); return; }
      window._peLogoData = url;
      $('peLogoPreview').innerHTML = '<img src="' + esc(url) + '" alt="Farm logo preview" style="width:100%;height:100%;object-fit:cover;border-radius:14px">';
    });
  });
  var typesEdit = {};
  function typesRefresh() {
    document.querySelectorAll('#typesGrid .type-card').forEach(function (card) {
      var t = card.getAttribute('data-type');
      var on = t === 'mixed' ? (typesEdit.crop && typesEdit.livestock && typesEdit.fish) : !!typesEdit[t];
      card.classList.toggle('selected', !!on);
    });
  }
  document.querySelectorAll('#typesGrid .type-card').forEach(function (card) {
    card.addEventListener('click', function () {
      var t = card.getAttribute('data-type');
      if (t === 'mixed') {
        var all = typesEdit.crop && typesEdit.livestock && typesEdit.fish;
        typesEdit = all ? {} : { crop: true, livestock: true, fish: true };
      } else {
        typesEdit[t] = !typesEdit[t];
      }
      typesRefresh();
    });
  });
  $('settingsTypesBtn').addEventListener('click', function () {
    typesEdit = {};
    state.types.forEach(function (t) { typesEdit[t] = true; });
    typesRefresh();
    openSheet('sheet-types');
  });
  $('typesSaveBtn').addEventListener('click', function () {
    var list = ['crop', 'livestock', 'fish'].filter(function (t) { return typesEdit[t]; });
    if (!list.length) { toast('Pick at least one kind of farming.'); return; }
    state.types = list;
    save(); closeSheets(); render();
    toast('Farming types saved.');
  });
  $('upgradeBtn').addEventListener('click', function () { openPlansSheet(); });
  $('testerCodeForm').addEventListener('submit', function (e) {
    e.preventDefault();
    redeemTesterCode($('testerCodeInput').value, $('testerCodeError'));
  });
  $('testerCodeFormProfile').addEventListener('submit', function (e) {
    e.preventDefault();
    redeemTesterCode($('testerCodeInputProfile').value, $('testerCodeErrorProfile'));
  });
  /* The trial ends in PayPal, not in this app: a farmer who
     cancelled there tells the app so here. Two taps, on purpose —
     this shuts off adding until they resubscribe. */
  $('reportCancelledBtn').addEventListener('click', function () {
    askConfirm('Mark your subscription as ended? You will keep seeing your records, but you cannot add anything new until you resubscribe.', function () {
      state.subscriptionEnded = true;
      save(); render();
      openPlansSheet();
      toast('Your subscription is marked as ended — your records are still here. Resubscribe anytime to keep adding.');
    });
  });
  ['small', 'farm', 'commercial'].forEach(function (tier) {
    $('tierHead-' + tier).addEventListener('click', function () { setUpgradeOpenTier(tier); });
  });
  ['small', 'farm', 'commercial'].forEach(function (tier) {
    $('tierMonthlyBtn-' + tier).addEventListener('click', function () { setUpgradeBilling(tier, 'monthly'); });
    $('tierYearlyBtn-' + tier).addEventListener('click', function () { setUpgradeBilling(tier, 'yearly'); });
  });
  $('installGuideBtn').addEventListener('click', function () { openSheet('sheet-install-guide'); });
  $('exportBtn').addEventListener('click', function () {
    downloadFile('kua-farmers-backup-' + todayStr() + '.json', JSON.stringify(state, null, 2), 'application/json');
    toast('Backup downloaded.');
  });
  $('importBtn').addEventListener('click', function () { $('importInput').click(); });
  $('importInput').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!data || data.v !== 1 || !data.profile) throw new Error('bad file');
        state = mergeState(data);
        save();
        closeSheets();
        if (state.onboarded) { enterApp(); } else { location.reload(); }
        toast('Backup restored.');
      } catch (err) {
        toast('That file is not a Kua backup.');
      }
    };
    reader.readAsText(f);
    this.value = '';
  });
  $('resetBtn').addEventListener('click', function () {
    askConfirm('Erase ALL your data — profile, animals, ponds, stock, cash book and invoices? This cannot be undone.', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      try { localStorage.removeItem(VIEW_KEY); } catch (e) {}
      state = blankState();
      location.reload();
    });
  });
}

/* ---- install (same pattern as the Journal and Bible apps) ---- */
var deferredInstallPrompt = null;
function initInstall() {
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    $('installBtn').hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    $('installBtn').hidden = true;
    toast('Kua is installed on your home screen.');
  });
  $('installBtn').addEventListener('click', function () {
    if (!deferredInstallPrompt) { openSheet('sheet-install-guide'); return; }
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; });
  });
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    $('installBtn').hidden = true;
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
}

/* ---- init ---- */
function init() {
  load();
  initOnboarding();
  wireForms();
  wireClicks();
  wireButtons();
  enhanceDateInputs(document);
  initInstall();
  if (state.onboarded) {
    /* Snapshot the remembered view before enterApp() lands on Home —
       enterApp saves Home as the current view as it goes. */
    var savedView = loadView();
    enterApp();
    restoreView(savedView);
    maybeOpenUpgradeFromHash();
    maybeOpenAnimalFromQuery();
    /* A trial that ended since the last open gets the plans shown
       once — unless a deep link already opened something instead. */
    if (!openSheetId) maybePromptTrialEnded();
  } else {
    $('onboarding').hidden = false;
  }
  window.__kua = {
    get state() { return state; },
    get installed() { return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches); },
    get installAvailable() { return !!deferredInstallPrompt; },
    version: '1.0.0'
  };
}
init();
