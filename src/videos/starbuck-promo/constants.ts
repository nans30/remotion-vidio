export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const TOTAL_FRAMES = 600; // 20 seconds @ 30fps

export const COLORS = {
  deepPine: "#06231D",
  richForest: "#0C342C",
  vividEmerald: "#076653",
  citrusLime: "#E3EF26",
  mintMist: "#E2FBCE",
  creamPaper: "#FFFDEE",
  darkInk: "#051915",
} as const;

export const FONTS = {
  display: "'Barlow Condensed', 'Impact', sans-serif",
  script: "'Caveat', cursive",
  body: "'Plus Jakarta Sans', 'Segoe UI', sans-serif",
} as const;

export const SCENES = {
  intro: { from: 0, duration: 96 }, // 0.0s - 3.2s (overlaps wipe)
  drinks: { from: 90, duration: 140 }, // 3.0s - 7.67s
  customizer: { from: 225, duration: 126 }, // 7.5s - 11.7s
  menuCraft: { from: 345, duration: 96 }, // 11.5s - 14.7s
  passes: { from: 435, duration: 96 }, // 14.5s - 17.7s
  outro: { from: 525, duration: 75 }, // 17.5s - 20.0s
} as const;

export interface PromoDrink {
  id: string;
  shortName: string;
  name: string;
  subtitle: string;
  price: string;
  calories: string;
  image: string;
  specs: string[];
  accentBg: string;
}

export const PROMO_DRINKS: PromoDrink[] = [
  {
    id: "mocha-frapp",
    shortName: "MOCHA FRAPP",
    name: "Mocha Frappuccino Delight",
    subtitle: "DARK COCOA & ROAST BLEND",
    price: "$6.45",
    calories: "370 CAL",
    image: "starbuck/mocha-frapp.jpg",
    specs: ["Whole or Oat Milk", "Whipped Cream", "Mocha Drizzle"],
    accentBg: "#0C342C",
  },
  {
    id: "caramel-latte",
    shortName: "CARAMEL LATTE",
    name: "Caramel Ribbon Latte",
    subtitle: "SIGNATURE CARAMEL SWIRL",
    price: "$6.25",
    calories: "380 CAL",
    image: "starbuck/caramel-latte.jpg",
    specs: ["2% Milk", "Dark Caramel", "Golden Swirl"],
    accentBg: "#076653",
  },
  {
    id: "vanilla-bean",
    shortName: "VANILLA BEAN",
    name: "Vanilla Bean Creme",
    subtitle: "CAFFEINE-FREE CLASSIC",
    price: "$5.75",
    calories: "380 CAL",
    image: "starbuck/vanilla-bean.jpg",
    specs: ["Creme Blend", "Madagascar Vanilla", "Caffeine Free"],
    accentBg: "#06231D",
  },
  {
    id: "hazelnut-brew",
    shortName: "HAZELNUT BREW",
    name: "Hazelnut Cold Brew",
    subtitle: "SLOW-STEEPED COLD BREW",
    price: "$6.15",
    calories: "290 CAL",
    image: "starbuck/hazelnut-brew.jpg",
    specs: ["Cold Brew", "Toasted Hazelnut", "Nut Crumble"],
    accentBg: "#0C342C",
  },
];

export const CRAFT_PILLARS = [
  {
    num: "01",
    title: "SMALL-BATCH ROAST",
    detail: "Arabica beans roasted for cocoa depth without burnt bitterness.",
  },
  {
    num: "02",
    title: "ADJUSTABLE SWEETNESS",
    detail: "Full syrup, half sweet, or unsweetened cold foam on every cup.",
  },
  {
    num: "03",
    title: "DAIRY & PLANT MILKS",
    detail: "Whole, 2%, oat, and almond milk on dedicated pitchers.",
  },
  {
    num: "04",
    title: "MADE TO ORDER",
    detail: "Blended fresh when you tap so texture holds to the last sip.",
  },
];

export const CAFE_PASSES = [
  {
    name: "DAILY POUR",
    price: "$29",
    cadence: "/ month",
    tagline: "Built for iced coffee & cold brew regulars.",
    theme: "light" as const,
    perks: [
      "1 Grande iced brew or Frappuccino on weekdays",
      "Free oat or almond milk swap every cup",
      "Priority mobile counter pickup",
    ],
  },
  {
    name: "ROASTERY CLUB",
    price: "$44",
    cadence: "/ month",
    tagline: "Cafe visits + whole beans brewed at home.",
    theme: "dark" as const,
    perks: [
      "2 small-batch whole-bean bags monthly",
      "4 handcrafted cafe drinks at any branch",
      "Early access to seasonal single-origin roasts",
    ],
  },
];

export const BRANCH_CITIES = [
  "NEW YORK • SOHO",
  "SEATTLE • PIKE PLACE",
  "CHICAGO • ROASTERY",
  "SAN FRANCISCO • PIER",
  "AUSTIN • CONGRESS AVE",
];
