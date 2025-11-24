export const PLAN_DATA = {
    motjha: {
        // Updated to match actual brochure prices
        'Budget Buster': { 6: 145, 10: 165, 14: 195 },
        'Plan A': { 6: 180, 10: 242, 14: 308 },
        'Plan B': { 6: 259, 10: 336, 14: 468 },
        'Plan C': { 6: 325, 10: 457, 14: 677 },
        'Plan D': { 6: 455, 10: 699 },
        'Plan E': { 6: 635, 10: 941 },
        'Plan F': { 6: 785, 10: 1363 },
        // Color-graded plans (latest plans)
        Green: { 6: 132, 10: 165, 14: 187 },
        Silver: { 6: 180, 10: 242, 14: 308 },
        Gold: { 6: 264, 10: 341, 14: 473 },
        Platinum: { 6: 330, 10: 462, 14: 682 },
        Black: { 6: 460, 10: 704 },
        Pearl: { 6: 640, 10: 946 },
        Ivory: { 6: 790, 10: 1368 },
    },
    single: {
        // Updated to match actual brochure prices
        'Budget Buster': { '18-65': 88, '66-85': 130, '86-100': 205 },
        'Plan A': { '18-65': 115, '66-85': 170, '86-100': 295 },
        'Plan B': { '18-65': 132, '66-85': 187, '86-100': 312 },
        'Plan C': { '18-65': 165, '66-85': 275, '86-100': 415 },
        'Plan D': { '18-65': 240, '66-85': 410 },
        'Plan E': { '18-65': 315 },
        'Plan F': { '18-65': 450 },
        // Color-graded plans (latest plans)
        Green: { '18-65': 45, '66-85': 80, '86-100': 105 },
        Silver: { '18-65': 88, '66-85': 130, '86-100': 205 },
        Gold: { '18-65': 132, '66-85': 187, '86-100': 312 },
        Platinum: { '18-65': 165, '66-85': 275, '86-100': 415 },
        Black: { '18-65': 240, '66-85': 410 },
        Pearl: { '18-65': 315 },
        Ivory: { '18-65': 450 }
    },
    family: {
        // Updated to match actual brochure prices
        'Budget Buster': { '18-65': 115, '66-85': 150, '86-100': 285 },
        'Plan A': { '18-65': 135, '66-85': 190, '86-100': 385 },
        'Plan B': { '18-65': 152, '66-85': 207, '86-100': 402 },
        'Plan C': { '18-65': 195, '66-85': 315, '86-100': 535 },
        'Plan D': { '18-65': 280, '66-85': 470 },
        'Plan E': { '18-65': 405 },
        'Plan F': { '18-65': 565 },
        // Color-graded plans (latest plans)
        Green: { '18-65': 65, '66-85': 90, '86-100': 145 },
        Silver: { '18-65': 115, '66-85': 150, '86-100': 285 },
        Gold: { '18-65': 152, '66-85': 207, '86-100': 402 },
        Platinum: { '18-65': 195, '66-85': 315, '86-100': 535 },
        Black: { '18-65': 280, '66-85': 470 },
        Pearl: { '18-65': 405 },
        Ivory: { '18-65': 565 }
    },
    specials: {
        'Spring A': { 6: 120, 10: 180 },
        'Spring B': { 6: 125, 10: 203 }
    }
};

// Plan benefits based on brochure
export const PLAN_BENEFITS = {
    'Budget Buster': {
        casket: "Flat Lid Coffin",
        tent: 1,
        table: 1,
        toilet: 1,
        chairs: 50,
        programmes: 50,
        service: "1 Service (Incl. Hearse & Family Car & Deco)"
    },
    'Plan A': {
        casket: "Three Tier Coffin",
        tent: 1,
        table: 1,
        toilet: 1,
        chairs: 50,
        programmes: 100,
        crucifix: 1,
        airtime: 100,
        cashback: 2000,
        service: "1 Service (Incl. Hearse & Family Car & Deco)"
    },
    'Plan B': {
        casket: "Dutch Economy Casket",
        tent: 1,
        table: 1,
        toilet: 1,
        chairs: 50,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 100,
        cashback: 2000,
        service: "1 Service (Incl. Hearse & Family Car & Deco)"
    },
    'Plan C': {
        casket: "Pongee Casket",
        tent: 1,
        table: 2,
        toilet: 1,
        chairs: 100,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 100,
        cashback: 4000,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    'Plan D': {
        casket: "Raised Halfview Casket",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 100,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 200,
        cashback: 5000,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    'Plan E': {
        casket: "Four Tier Casket",
        tombstone: "1 Tombstone (Head)",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 200,
        programmes: 150,
        flower: 2,
        airtime: 200,
        cashback: 6000,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    'Plan F': {
        casket: "Four CNR Figurine Casket",
        tombstone: "1 Tombstone (Head & Slab)",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 200,
        catering: 1,
        programmes: 150,
        flower: 4,
        airtime: 200,
        cashback: 0,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    // Color-graded plans (latest plans with color grading)
    Green: {
        casket: "15L Juice, 40 Lt Cakes, Groceries or Vegetables",
        cover: 5000,
        tent: 1,
        table: 1,
        toilet: 1,
        chairs: 50,
        programmes: 50,
        service: "1 Service (Incl. Hearse & Family Car & Deco)"
    },
    Silver: {
        casket: "Economy Casket",
        cover: 10000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 1,
        toilet: 1,
        chairs: 50,
        programmes: 50,
        crucifix: 1,
        airtime: 100,
        service: "1 Service (Incl. Hearse & Family Car & Deco)"
    },
    Gold: {
        casket: "Pongee Casket",
        cover: 15000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 2,
        toilet: 1,
        chairs: 100,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 200,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    Platinum: {
        casket: "Raised HalfView Casket",
        cover: 20000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 100,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 200,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    Black: {
        casket: "Four Tier Casket",
        cover: 30000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 150,
        programmes: 100,
        crucifix: 1,
        flower: 1,
        airtime: 200,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    Pearl: {
        casket: "Princeton Dome Casket",
        cover: 40000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 200,
        programmes: 150,
        crucifix: 1,
        flower: 2,
        airtime: 200,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
    Ivory: {
        casket: "Four CNR Figurine",
        cover: 50000,
        grocery: "Groceries or Vegetables",
        tent: 1,
        table: 2,
        toilet: "VIP",
        chairs: 200,
        programmes: 150,
        crucifix: 1,
        flower: 4,
        airtime: 200,
        service: "1 Service (Incl. Hearse & Family Cars & Deco)"
    },
};

export const SPECIAL_PLAN_BENEFITS = {
    'Spring A': {
        casket: "3-Tier Coffin",
        benefits: [
            "Full Service (Includes Fleet & Graveyard Setup)",
            "Tent, Table & Toilet",
            "50 Chairs",
            "50 Programmes",
            "R100 Airtime",
            "Storage & Collection within 80km radius"
        ]
    },
    'Spring B': {
        casket: "Econo Casket",
        benefits: [
            "Full Service (Includes Fleet & Graveyard Setup)",
            "Tent, Table & Toilet",
            "80 Chairs",
            "Grocery Package",
            "80 Programmes",
            "Crucifix",
            "Storage & Collection within 80km radius"
        ]
    }
};

// LEGACY PLAN MAPPING — Maps old brochure plan names to new system plan names
// Based on actual brochure prices from the image
export const LEGACY_PLAN_MAPPING = {
    // MOTJHA O TJHELE / SOCIETY PLANS
    "BUDGET BUSTER (MOTJHA)": { category: "motjha", name: "Budget Buster", members: 6 },
    "PLAN A (MOTJHA)": { category: "motjha", name: "Plan A", members: 6 },
    "PLAN B (MOTJHA)": { category: "motjha", name: "Plan B", members: 6 },
    "PLAN C (MOTJHA)": { category: "motjha", name: "Plan C", members: 6 },
    "PLAN D (MOTJHA)": { category: "motjha", name: "Plan D", members: 6 },
    "PLAN E (MOTJHA)": { category: "motjha", name: "Plan E", members: 6 },
    "PLAN F (MOTJHA)": { category: "motjha", name: "Plan F", members: 6 },

    // MOTJHA with 10 members
    "BUDGET BUSTER (MOTJHA 10)": { category: "motjha", name: "Budget Buster", members: 10 },
    "PLAN A (MOTJHA 10)": { category: "motjha", name: "Plan A", members: 10 },
    "PLAN B (MOTJHA 10)": { category: "motjha", name: "Plan B", members: 10 },
    "PLAN C (MOTJHA 10)": { category: "motjha", name: "Plan C", members: 10 },
    "PLAN D (MOTJHA 10)": { category: "motjha", name: "Plan D", members: 10 },
    "PLAN E (MOTJHA 10)": { category: "motjha", name: "Plan E", members: 10 },
    "PLAN F (MOTJHA 10)": { category: "motjha", name: "Plan F", members: 10 },

    // FAMILY PLANS (Most common)
    "BUDGET BUSTER (FAMILY)": { category: "family", name: "Budget Buster", age: "18-65" },
    "PLAN A (FAMILY)": { category: "family", name: "Plan A", age: "18-65" },
    "PLAN B (FAMILY)": { category: "family", name: "Plan B", age: "18-65" },
    "PLAN C (FAMILY)": { category: "family", name: "Plan C", age: "18-65" },
    "PLAN D (FAMILY)": { category: "family", name: "Plan D", age: "18-65" },
    "PLAN E (FAMILY)": { category: "family", name: "Plan E", age: "18-65" },
    "PLAN F (FAMILY)": { category: "family", name: "Plan F", age: "18-65" },

    // SINGLE PLANS
    "BUDGET BUSTER (SINGLE)": { category: "single", name: "Budget Buster", age: "18-65" },
    "PLAN A (SINGLE)": { category: "single", name: "Plan A", age: "18-65" },
    "PLAN B (SINGLE)": { category: "single", name: "Plan B", age: "18-65" },
    "PLAN C (SINGLE)": { category: "single", name: "Plan C", age: "18-65" },
    "PLAN D (SINGLE)": { category: "single", name: "Plan D", age: "18-65" },
    "PLAN E (SINGLE)": { category: "single", name: "Plan E", age: "18-65" },
    "PLAN F (SINGLE)": { category: "single", name: "Plan F", age: "18-65" },

    // SPRING SPECIALS
    "SPRING A": { category: "specials", name: "Spring A", members: 6 },
    "SPRING B": { category: "specials", name: "Spring B", members: 6 },
};
