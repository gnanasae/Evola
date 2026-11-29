import {starterActivities} from './catalog';
// Presentation-only classification; schedules and saved activity records stay unchanged.
const categories=new Map(starterActivities.map(a=>[a.name.toLocaleLowerCase(),a.category]));
export function activityCategory(name:string){
 const normalized=name.trim().toLocaleLowerCase();
 const preset=categories.get(normalized);if(preset)return preset;
 if(/walk|run|workout|exercise|swim|cycl|yoga|stretch|danc|fitness|hike/.test(normalized))return 'Movement';
 if(/read|study|learn|journal|music|creativ|plan|language|write/.test(normalized))return 'Growth';
 return 'Wellbeing';
}
