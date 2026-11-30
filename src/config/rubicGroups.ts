// Each group can have several Rubic tokens. Activities from all tokens are merged and sorted by date.
// Note: Rubic falls back to 47373 (Soon Seilforening) when a token is unknown.
export const rubicGroups = [
  { id: 'klubb', name: 'Seilforeningen', tokens: ['47373'] },
  { id: 'jolle', name: 'Jolle', tokens: ['47678', '64229', '47687'] },
  { id: 'ladies', name: 'Ladies Sailing', tokens: ['47681'] },
  { id: 'sportsbat', name: 'Sportsbåt', tokens: ['47680'] },
  { id: 'kjolbat', name: 'Kjølbåt', tokens: ['47679'] },
];

export type RubicGroup = (typeof rubicGroups)[number];
