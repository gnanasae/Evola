// Decorative only: every activity receives one stable theme-compatible accent.
// Schedules, completion and saved records are deliberately untouched.
const namedTones:[RegExp,string][]=[
 [/water|drink|hydr|bath/,'aqua'],[/walk|run|workout|exercise|swim|cycl|yoga|stretch|danc|fitness|hike/,'jade'],
 [/read|study|learn|journal|music|creativ|plan|language|write/,'violet'],[/meal|fruit|breakfast|salad|vegetable|cook/,'coral'],
 [/sleep|bed|rest|night/,'indigo'],[/clean|tidy|laundry|wash|skin/,'amber'],[/call|family|social|help|pet/,'rose']
];
const fallbackTones=['aqua','jade','violet','coral','indigo','amber','rose','sky'];
export function activityCategory(name:string){
 const normalized=name.trim().toLocaleLowerCase();
 const known=namedTones.find(([pattern])=>pattern.test(normalized));if(known)return known[1];
 let hash=0;for(const character of normalized)hash=(hash*31+character.charCodeAt(0))>>>0;
 return fallbackTones[hash%fallbackTones.length];
}
