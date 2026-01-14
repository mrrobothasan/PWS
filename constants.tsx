
import { Condition } from './types';

export const TIMES = {
  IMAGE: 7,
  BLANK: 10,
  RECALL: 45
};

/**
 * De exacte items die in de grids staan.
 */
export const GROUND_TRUTH = {
  objects: [
    'eend', 'regenboog', 'klaver', 'druiven', 'brandblusser', 
    'wereldbol', 'basketbal', 'zonnebloem', 'varken'
  ],
  words: [
    'kikker', 'roos', 'aubergine', 'boom', 'flamingo', 
    'pompoen', 'banaan', 'water', 'gras'
  ]
};

/**
 * Data voor de visuele grids.
 * Dit vervangt de noodzaak voor externe afbeeldingen.
 */
export const GRID_CONTENT = {
  words: [
    { text: 'Kikker', normalColor: '#22c55e', manipulatedColor: '#f97316' }, // Groen -> Oranje
    { text: 'Roos', normalColor: '#ef4444', manipulatedColor: '#3b82f6' },   // Rood -> Blauw
    { text: 'Aubergine', normalColor: '#a855f7', manipulatedColor: '#ef4444' }, // Paars -> Rood
    { text: 'Boom', normalColor: '#92400e', manipulatedColor: '#eab308' },   // Bruin -> Geel
    { text: 'Flamingo', normalColor: '#ec4899', manipulatedColor: '#22c55e' }, // Roze -> Groen
    { text: 'Pompoen', normalColor: '#f97316', manipulatedColor: '#a855f7' }, // Oranje -> Paars
    { text: 'Banaan', normalColor: '#eab308', manipulatedColor: '#ec4899' },  // Geel -> Magenta
    { text: 'Water', normalColor: '#3b82f6', manipulatedColor: '#22c55e' },   // Blauw -> Groen
    { text: 'Gras', normalColor: '#84cc16', manipulatedColor: '#ec4899' }     // Lichtgroen -> Roze
  ],
  objects: [
    { emoji: '🦆', hue: 0, manipulatedHue: 280 }, // Geel -> Paars/Blauw
    { emoji: '🌈', hue: 0, manipulatedHue: 180 }, 
    { emoji: '🍀', hue: 0, manipulatedHue: 240 }, // Groen -> Blauw
    { emoji: '🍇', hue: 0, manipulatedHue: 45 },  // Paars -> Oranje
    { emoji: '🧯', hue: 0, manipulatedHue: 120 }, // Rood -> Groen
    { emoji: '🌍', hue: 0, manipulatedHue: 60 }, 
    { emoji: '🏀', hue: 0, manipulatedHue: 200 }, // Oranje -> Blauw
    { emoji: '🌻', hue: 0, manipulatedHue: 300 }, 
    { emoji: '🐷', hue: 0, manipulatedHue: 150 }  // Roze -> Groen/Geel
  ]
};
