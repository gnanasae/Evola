// Stable decorative colors shared by Home, activity selection, and Welcome.
// Presets are deliberately distributed across the palette in every category.
const tones=['aqua','jade','violet','coral','indigo','amber','rose','sky'] as const;
const presets:Record<string,typeof tones[number]>={
 'drink water':'aqua','meditation':'rose','journal':'violet','healthy breakfast':'coral','skincare':'amber','bedtime routine':'indigo','breathing practice':'jade','wake up early':'sky',
 'morning walk':'jade','stretching':'aqua','workout':'coral','cycling':'indigo','swimming':'sky','evening walk':'violet','outdoor break':'amber','dancing':'rose',
 'read 10 pages':'indigo','study':'jade','learn a language':'aqua','practice music':'violet','plan the day':'amber','creative time':'coral','tidy your space':'sky','call family':'rose'
};
export function activityCategory(name:string){
 const normalized=name.trim().replace(/\s+/g,' ').toLocaleLowerCase();
 if(Object.hasOwn(presets,normalized))return presets[normalized];
 let hash=2166136261;for(const character of normalized)hash=Math.imul(hash^character.codePointAt(0)!,16777619)>>>0;
 hash^=hash>>>16;hash=Math.imul(hash,0x7feb352d);hash^=hash>>>15;
 return tones[(hash>>>0)%tones.length];
}
