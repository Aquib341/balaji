// Brand data - exact values from problem statement
export const BRAND = {
  name: "BALAJI FOOD PRODUCTS",
  shortName: "Shree Balaji",
  tagline: "Delivering Authentic Taste Since 1999",
  established: 1999,
  fssai: "FSSL22813003004493",
  address: "G.C. Mondal Road, Raniganj, West Bengal, India",
  phones: ["+91 9641681636", "+91 9434201206"],
  email: "Balajeefoodproductss@gmail.com",
  type: "Manufacturer • Wholesaler • Retailer",
};

export const PACK_IMAGES = {
  khattaMeethaGreen: "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/gstdxbn8_WhatsApp%20Image%202026-06-23%20at%2019.22.34.jpeg",
  specialJhal: "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/t6u4lbsb_WhatsApp%20Image%202026-06-23%20at%2019.22.35.jpeg",
  khattaMeethaBlue: "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/rvcuityz_WhatsApp%20Image%202026-06-23%20at%2019.22.36.jpeg",
  khattaMeethaSmall: "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/c2iwrxqq_WhatsApp%20Image%202026-06-23%20at%2019.22.34%20%281%29.jpeg",
};

export const HERO_VIDEO = "https://customer-assets.emergentagent.com/job_balaji-namkeen/artifacts/hs7s5n8b_add_some_senamatic_motion_and.mp4";

// Product catalog with retail/wholesale pricing per kg (INR)
export const PRODUCTS = [
  {
    id: "chanachur",
    name: "Chanachur",
    subtitle: "Premium Bengali Mix",
    description: "A timeless Bengali classic. Crispy sev, roasted lentils, peanuts and curry leaves tossed with a closely-guarded masala blend.",
    flavorNotes: ["Roasted Cumin", "Black Salt", "Curry Leaf"],
    image: PACK_IMAGES.khattaMeethaGreen,
    accent: "#16a34a",
    retail: 120,
    wholesale: 95,
    unit: "kg",
  },
  {
    id: "mix-namkeen",
    name: "Mix Namkeen",
    subtitle: "Classic Indian Trail",
    description: "An indulgent medley of sev, boondi, peanuts and crunchy lentils — the everyday tea-time companion of millions.",
    flavorNotes: ["Asafoetida", "Coriander", "Rock Salt"],
    image: PACK_IMAGES.specialJhal,
    accent: "#dc2626",
    retail: 140,
    wholesale: 110,
    unit: "kg",
  },
  {
    id: "lite-chira-mixture",
    name: "Lite Chira Mixture",
    subtitle: "Light • Crunchy • Bengali",
    description: "Pressed flattened rice with peanuts, raisins and gentle spices — the lighter snack for any time of day.",
    flavorNotes: ["Bengali Panch Phoron", "Mustard Oil Hint", "Raisin Sweetness"],
    image: PACK_IMAGES.khattaMeethaSmall,
    accent: "#f59e0b",
    retail: 130,
    wholesale: 100,
    unit: "kg",
  },
  {
    id: "sev",
    name: "Sev",
    subtitle: "Hand-extruded Crunch",
    description: "Fine, golden gram-flour strands fried to a feather-light crunch. Perfect on its own or as a chaat topping.",
    flavorNotes: ["Carom Seed", "White Pepper", "Pure Gram Flour"],
    image: PACK_IMAGES.khattaMeethaBlue,
    accent: "#b45309",
    retail: 160,
    wholesale: 125,
    unit: "kg",
  },
  {
    id: "special-jhal-mixture",
    name: "Special Jhal Mixture",
    subtitle: "The Bengali Fire",
    description: "Our signature jhal — bold red-chilli heat layered over a crunchy savoury base. Not for the faint-hearted.",
    flavorNotes: ["Bhoot Chilli Hint", "Smoked Paprika", "Mustard Tang"],
    image: PACK_IMAGES.specialJhal,
    accent: "#dc2626",
    retail: 150,
    wholesale: 120,
    unit: "kg",
  },
];

// Volume tier discounts on wholesale price
export const DISCOUNT_TIERS = [
  { minKg: 0, percent: 0, label: "Standard" },
  { minKg: 10, percent: 5, label: "Bulk-10kg+" },
  { minKg: 50, percent: 10, label: "Distributor-50kg+" },
  { minKg: 100, percent: 12, label: "Master-100kg+" },
];

export const GST_PERCENT = 5;

export function calcDiscountTier(totalKg) {
  return [...DISCOUNT_TIERS].reverse().find((t) => totalKg >= t.minKg) || DISCOUNT_TIERS[0];
}
