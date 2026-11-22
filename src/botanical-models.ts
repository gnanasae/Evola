export const botanicalModels={wildRose:'Wild rose',lily:'Lily',twinLilies:'Twin lilies',daisy:'Daisy',wheat:'Wheat stem',roseVine:'Rose vine',meadow:'Meadow',lilyTrail:'Lily trail',classicRose:'Classic rose'} as const;
export type BotanicalModel=keyof typeof botanicalModels;

// Stable per-activity variety: reordering, renaming and reloading do not change it.
export const automaticFlowers=['lily','twinLilies','wildRose','daisy'] as const;
export function flowerForActivity(id:number):typeof automaticFlowers[number]{return automaticFlowers[Math.abs(Math.trunc(id))%automaticFlowers.length];}
