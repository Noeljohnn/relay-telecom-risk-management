export const states=['Pending review','In mitigation','Completed','Rejected'];
export const roles=['North planner','South planner','Delivery lead'];
export const refs = [
 ['TX-41','Rivergate 5G','Fiber splice','Transport','Radio activation','Obtain splice test results and confirm a revised handover slot.',3],
 ['TX-52','Metro core','Change permit','Change board','Core cutover','Confirm the permit window and reserve a rollback slot.',2],
 ['TX-63','Coastal LTE','Power handover','Site services','Site acceptance','Request the backup power test and a signed handover.',1],
 ['TX-74','Summit backhaul','Router shipment','Supply chain','Link commissioning','Check dispatch evidence and reserve an approved spare.',2]
].map(([id,name,dependency,owner,blocks,plan,criticality])=>({id:String(id),name:String(name),dependency:String(dependency),owner:String(owner),blocks:String(blocks),plan:String(plan),criticality:Number(criticality)}));
if(new Set(refs.map(r=>r.id)).size!==refs.length || refs.some(r=>!r.owner || !r.plan || ![1,2,3].includes(r.criticality))) throw Error('Invalid reference set');
export type Ref=typeof refs[number];
export const score=(r:Ref,days:number,impact:number)=>20*impact+10*r.criticality+Math.min(10,days*2);
export const band=(n:number)=>n>=80?'High':n>=55?'Medium':'Low';
export function makeCase(id:string,role:string,r:Ref,days:number,impact:number,description:string,created:number,source:string,suggestion:string){
 const points=score(r,days,impact);
 return {id,role,r,days,impact,description,created,source,suggestion,points,priority:band(points),state:states[0],version:0,events:[
 {at:created,actor:role,action:'Submitted',note:description},
 {at:created,actor:'Risk engine',action:band(points)+' priority',note:points+' / 100 · '+r.id+' · '+r.dependency},
 {at:Date.now(),actor:source,action:'Proposed for review',note:suggestion}
 ]};
}
export type Case=ReturnType<typeof makeCase>;
export function seed(){
 const now=Date.now(),hr=3600000;
 return [0,1,0,2,2,3,1,2].map((stage,i)=>{
 const r=refs[i%4], t=now-[32,28,9,54,73,48,7,88][i]*hr;
 const c=makeCase('RS-'+(201+i),roles[i%2],r,[4,3,2,6,2,3,1,4][i],i%3+1,r.dependency+' delayed before '+r.blocks.toLowerCase(),t,'Reference playbook',r.plan);
 c.events[2].at=t+1000;
 if(stage) c.events.push({at:t+2*hr,actor:roles[2],action:stage===3?'Rejected':'In mitigation',note:stage===3?'Duplicate of an existing case.':'Owner confirmed the proposed action.'});
 if(stage===2)c.events.push({at:t+(i+5)*hr,actor:c.role,action:'Completed',note:'Dependency cleared. Test evidence verified.'});
 c.state=states[stage];return c;
 });
}
