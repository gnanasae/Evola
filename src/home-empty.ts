export function homeEmptyCopy({totalActivities,paused,archived,skipped,completed}:{totalActivities:number;paused:number;archived:number;skipped:number;completed:number}){
 if(completed)return {title:'You’re done for today',detail:skipped?'Your remaining activities are skipped for today.':'Your scheduled activities are complete.'};
 if(skipped)return {title:'Skipped for today',detail:'You can undo a skip below.'};
 if(!totalActivities)return {title:'Start your routine',detail:'Add your first activity to get started.'};
 if(totalActivities===archived)return {title:'No active activities',detail:'Restore an archived activity or add a new one.'};
 if(totalActivities===paused+archived&&paused)return {title:'Your activities are paused',detail:'Resume an activity or add a new one.'};
 return {title:'No activities scheduled today',detail:'Your next activities will appear on their scheduled days.'};
}
