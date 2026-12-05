// Treat spacing and equivalent Unicode characters consistently across entry points.
export const cleanActivityName=(name:string)=>name.normalize('NFC').trim().replace(/\s+/g,' ');
export const activityNameKey=(name:string)=>cleanActivityName(name).toLocaleLowerCase();
