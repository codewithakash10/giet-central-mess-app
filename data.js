(function (globalScope) {
  'use strict';

  const MESS_META = {
    university: 'GIET University, Gunupur, Odisha',
    title: 'Central Mess Menu',
    subtitle: 'Breakfast, Lunch, Snacks & Dinner',
    month: 'December - 2026',
    wef: 'W.E.F. 01.12.2026',
    signedDate: '28/11/2026',
    authority: 'Registrar, GIET University',
  };

  // JS Date.getDay() order: 0 = Sunday ... 6 = Saturday
  const DAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  const MEAL_ORDER = ['breakfast', 'lunch', 'snacks', 'dinner'];

  const MEAL_LABELS = {
    breakfast: { name: 'Breakfast', icon: 'sunrise', accent: 'amber' },
    lunch: { name: 'Lunch', icon: 'sun', accent: 'emerald' },
    snacks: { name: 'Snacks & Tea', icon: 'coffee', accent: 'orange' },
    dinner: { name: 'Dinner', icon: 'moon', accent: 'indigo' },
  };

  // Minutes from midnight (0 - 1440)
  const TIMINGS = {
    regular: {
      breakfast: { start: 6 * 60 + 30, end: 8 * 60 + 30, label: '6:30 AM – 8:30 AM' },
      lunch: { start: 12 * 60 + 45, end: 14 * 60 + 45, label: '12:45 PM – 2:45 PM' },
      snacks: { start: 18 * 60, end: 19 * 60, label: '6:00 PM – 7:00 PM' },
      dinner: { start: 20 * 60, end: 21 * 60 + 45, label: '8:00 PM – 9:45 PM' },
    },
    holiday: {
      breakfast: { start: 8 * 60, end: 9 * 60 + 30, label: '8:00 AM – 9:30 AM' },
      lunch: { start: 12 * 60 + 30, end: 14 * 60 + 30, label: '12:30 PM – 2:30 PM' },
      snacks: { start: 18 * 60, end: 19 * 60, label: '6:00 PM – 7:00 PM' },
      dinner: { start: 20 * 60, end: 21 * 60 + 45, label: '8:00 PM – 9:45 PM' },
    },
  };

  const MENU = {
    Sunday: {
      breakfast: ['Chakuli / Uttapam', 'Khuda Upma', 'Ghuguni'],
      lunch: ['Rice', 'Dal', 'Rasam', 'Roti', 'Fish Masala / Matar Paneer', 'Green Salad'],
      snacks: ['Coffee & Marie Biscuits'],
      dinner: ['Veg Biryani', 'Raita', 'Chicken Kasa / Mushroom Masala'],
    },
    Monday: {
      breakfast: ['Masala Upma', 'Aloo Matar Curry'],
      lunch: ['Rice', 'Dal', 'Dalma', 'Veg Curry', 'Papad'],
      snacks: ['Tea & Rusk'],
      dinner: ['Zeera Rice', 'Roti', 'Dal', 'Ghuguni', 'Semiya Khiri'],
    },
    Tuesday: {
      breakfast: ['Veg Chowmin', 'Manchurian Gravy'],
      lunch: ['Rice', 'Dal', 'Roti', 'Egg Chilli / Soya Chilli', 'Khatta'],
      snacks: ['Tea & Salt Biscuits'],
      dinner: ['Rice', 'Dal', 'Roti', 'Kabuli Paneer', 'Veg Fry'],
    },
    Wednesday: {
      breakfast: ['Roti', 'Buta Aloo Curry'],
      lunch: ['Rice', 'Dal', 'Veg Fry', 'Potola Masala / Fish Besara'],
      snacks: ['Coffee & Sweet and Salt Biscuits'],
      dinner: [
        'Rice',
        'Dal Fry',
        'Rasam',
        'Roti',
        'Chicken Butter Masala / Paneer Butter Masala',
        'Mixed Pickle',
      ],
    },
    Thursday: {
      breakfast: ['Idli', 'Chutney', 'Sambar'],
      lunch: ['Rice', 'Dal', 'Roti', 'Soya Masala / Egg Masala', 'Ambula Rai', 'Fryums'],
      snacks: ['Tea & Marie Biscuits'],
      dinner: ['Lemon Rice', 'Rice', 'Dal', 'Roti', 'Kabuli Alu Masala', 'Mix Veg Chilli'],
    },
    Friday: {
      breakfast: ['Roti', 'Chuni Chuni Aloo Bhaja'],
      lunch: ['Rice', 'Dal', 'Guji Chana Bhaja', 'Fish Masala / Cauliflower & Green Peas Curry'],
      snacks: ['Tea & Rusk'],
      dinner: ['Rice', 'Dal Fry', 'Roti', 'Chilli Chicken / Mushroom Chilli', 'Sweet Pickle'],
    },
    Saturday: {
      breakfast: ['Dahibara Aloo Dum - Ghuguni Chaat'],
      lunch: ['Rice', 'Dal', 'Roti', 'Sambar', 'Veg Korma', 'Dahi Alu / Dahi Boondi'],
      snacks: ['Coffee & Sweet and Salt Biscuits'],
      dinner: ['Fried Rice', 'Dal', 'Roti', 'Egg Tadka / Veg Tadka', 'Kheer'],
    },
  };

  const NON_VEG_PATTERN = /\b(fish|chicken|egg)\b/i;

  /**
   * Classifies a menu item string as 'veg', 'nonveg', or 'choice' (Veg / Non-Veg option).
   */
  function classifyItem(item) {
    const hasSlash = item.includes('/');
    if (hasSlash && NON_VEG_PATTERN.test(item)) {
      const parts = item.split('/').map((p) => p.trim());
      const nonVegParts = parts.filter((p) => NON_VEG_PATTERN.test(p));
      const vegParts = parts.filter((p) => !NON_VEG_PATTERN.test(p));
      if (nonVegParts.length > 0 && vegParts.length > 0) {
        return {
          type: 'choice',
          vegOption: vegParts.join(' / '),
          nonVegOption: nonVegParts.join(' / '),
        };
      }
    }
    if (NON_VEG_PATTERN.test(item)) {
      return { type: 'nonveg' };
    }
    return { type: 'veg' };
  }

  const exported = {
    MESS_META,
    DAYS,
    MEAL_ORDER,
    MEAL_LABELS,
    TIMINGS,
    MENU,
    classifyItem,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    globalScope.GIET_MESS_DATA = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
