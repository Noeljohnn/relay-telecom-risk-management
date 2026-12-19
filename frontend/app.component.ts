import {Component,signal,computed} from '@angular/core';
import {DatePipe,DecimalPipe} from '@angular/common';
import {roles,states,refs,Case,score,band} from '../backend/data';
@Component({selector:'app-root',imports:[DatePipe,DecimalPipe],templateUrl:'./app.component.html'})
export class AppComponent {
 filters=['All',...states];
 roles=roles;states=states;refs=refs;score=score;band=band;
 role=signal(roles[0]); cases=signal<Case[]>([]); current=signal<Case|null>(null);
 page=signal('Cases'); busy=signal(false); error=signal(''); mode=signal(''); filter=signal('All');
 ref=signal(refs[0]); days=signal(4);impact=signal(3);
 visible=computed(()=>this.cases().filter(c=>this.filter()==='All'||c.state===this.filter()));
 stats=computed(()=>{
 const all=this.cases(),done=all.filter(c=>c.state===states[2]),open=all.filter(c=>states.indexOf(c.state)<2);
 const rows=states.map(name=>({name,count:all.filter(c=>c.state===name).length}));
 const blockers=this.refs.map(r=>({name:r.dependency,count:open.filter(c=>c.r.id===r.id).length})).sort((a,b)=>b.count-a.count);
 return {rows,blockers,open:open.length,late:open.filter(c=>Date.now()-c.created>24*3600000),avg:done.length?done.reduce((n,c)=>n+(c.events[c.events.length-1].at-c.created),0)/done.length/3600000:null};
 });
 constructor(){void this.load()}
 go(page:string){this.error.set('');this.page.set(page);window.scrollTo(0,0)}
 select(c:Case){this.current.set(c);this.go('Detail')}
 async api(path:string,body?:any){
 const response=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'x-demo-role':this.role(),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 if(!response.headers.get('Content-Type')?.includes('json'))throw Error('Session unavailable. Reopen the app and check SQL access.');
 const result=await response.json();if(!response.ok)throw Error(result.message);return result;
 }
 async load(role=this.role()){
 const id=this.current()?.id;
 this.busy.set(true);this.role.set(role);this.current.set(null);this.cases.set([]);this.filter.set('All');this.go('Cases');
 try{const data=await this.api('desk');this.refs=data.refs;this.ref.set(this.refs.find(r=>r.id===this.ref().id)??this.refs[0]);this.mode.set(data.mode);this.cases.set(data.cases);
 const c=data.cases.find((x:Case)=>x.id===id);if(c)this.select(c);
 }catch(e:any){this.error.set(e.message)}finally{this.busy.set(false)}
 }
 async submit(path:string,body:any){
 if(this.busy())return;
 this.busy.set(true);this.error.set('');
 try{const c=await this.api(path,body);this.cases.update(rows=>[c,...rows.filter(x=>x.id!==c.id)].sort((a,b)=>b.created-a.created));this.filter.set('All');this.select(c)}
 catch(e:any){this.error.set(e.message)}finally{this.busy.set(false)}
 }
}
