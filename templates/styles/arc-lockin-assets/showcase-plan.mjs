// Scene-selected native app-page showcases. No network/accounts, no real health records.
// Explicit topic wins; unknown stories omit the supporting showcase.
export const SHOWCASE_TOPICS=Object.freeze({
 health:['home-page'],focus:['lockin-time'],workout:['arena-scroll','workout-start','workout-checklist'],
 progress:['chart:body-heatmap-combined','chart:skills'],run:['gps-run','gps-share-run'],bike:['gps-bike','gps-share-bike']
});
export function showcaseTopic(value=''){
 const s=String(value).toLowerCase().trim();
 if(Object.hasOwn(SHOWCASE_TOPICS,s))return s;
 if(/\b(bike|biking|bicycle|cycling|cyclist)\b/.test(s))return 'bike';
 if(/\b(running|jogging|runner|marathon|5k|10k|outdoor run|run route|running pace)\b/.test(s))return 'run';
 if(/\b(focus|lockin time|lock in time|deep work|distraction|doomscroll|procrastinat\w*|study session|pomodoro)\b/.test(s))return 'focus';
 if(/\b(heatmap|mobility progress|exercise emphasis|workout skills|training progress)\b/.test(s))return 'progress';
 if(/\b(workout|gym|training|lifting|leg day|push day|pull day|exercise|calisthenics|strength training)\b/.test(s))return 'workout';
 if(/\b(sleep|bedtime|energy|recovery|health|food|meal|nutrition|stress|hydration|water|diet|calorie|heart rate|strain|resting)\b/.test(s))return 'health';
 return null;
}
export function showcasePlan(topicOrStory,duration=4,{includeProgress=true}={}){
 const topic=showcaseTopic(topicOrStory),total=Math.max(0,Number(duration)||0);
 if(!topic||total<1.35)return [];
 let ids=[...SHOWCASE_TOPICS[topic]];
 if(topic==='workout'&&includeProgress&&total>=10.6)ids=['arena-scroll','workout-checklist',...SHOWCASE_TOPICS.progress];
 // Full page first; don't flash three tiny UI tiles inside a short line.
 const capacity=Math.max(1,Math.floor(total/2.65));
 if(topic==='workout'&&capacity===2)ids=['arena-scroll','workout-checklist'];
 ids=ids.slice(0,capacity);
 const slot=total/ids.length;
 return ids.map((id,i)=>({id,topic,start:i*slot,end:(i+1)*slot}));
}
