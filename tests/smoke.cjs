const {test}=require('node:test'),assert=require('node:assert/strict');
process.env.RELAY_MODE='demo';
const {start}=require('../dist/backend/main');
test('Risk lifecycle and role boundaries',async t=>{
 const app=await start(0); t.after(()=>app.close());
 const base='http://127.0.0.1:'+app.getHttpServer().address().port+'/api/';
 const planner='North planner',lead='Delivery lead',other='South planner';
 async function api(role,path,body,status){
 const res=await fetch(base+path,{headers:{'x-demo-role':role,'Content-Type':'application/json'},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
 assert.equal(res.status,status);return res.json()}
 const input={ref:'TX-41',impact:3,days:4,description:'Fiber splice delayed before activation'};
 await api('guest','desk',null,403);
 await api(planner,'cases',{...input,description:'Please refund my order'},400);
 await api(planner,'cases',{...input,days:-2},400);
 await api(lead,'cases',input,403);
 const c=await api(planner,'cases',input,201);
 assert.equal(c.points,98);assert.equal(c.source,'Reference playbook');
 const path='cases/'+c.id;
 const decision={action:'approve',note:'Plan checked',version:0};
 await api(other,path,decision,404);
 await api(planner,path,decision,403);
 await api(planner,path,{...decision,action:'complete'},403);
 await api(lead,path,{...decision,note:''},400);
 await api(lead,path,decision,201);
 await api(lead,path,decision,409);
 const end=await api(planner,path,{...decision,action:'complete',version:1},201);
 assert.equal(end.events.length,5);assert.equal(end.state,'Completed');
 const second=await api(other,'cases',input,201);
 const reject=await api(lead,'cases/'+second.id,{...decision,action:'reject'},201);
 assert.equal(reject.state,'Rejected');
 assert.ok(!(await api(planner,'desk',null,200)).cases.some(x=>x.id===second.id));
});
