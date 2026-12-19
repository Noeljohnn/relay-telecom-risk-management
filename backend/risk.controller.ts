import {Body,Controller,Get,Headers,Param,Post,ForbiddenException,BadRequestException,NotFoundException,ConflictException} from '@nestjs/common';
import {randomUUID} from 'node:crypto';
import {roles,makeCase,states} from './data';
import {listProjects,read,save,propose,mode} from './store';
import {identifyRequest,validateText} from './request-auth';

/** HTTP API for the single end-to-end telecom risk workflow. */
@Controller('api')
export class RiskController {
  /** Health check used by Databricks Apps and deployment diagnostics. */
  @Get('health') health(){return {ok:true,mode};}
  /** Returns cases visible to the selected planner or delivery lead. */
  @Get('desk') async list(@Headers() headers:any){const {role,token}=identifyRequest(headers);const [refs,rows]=await Promise.all([listProjects(token),read(token,role)]);return {refs,mode,cases:rows.sort((a,b)=>b.created-a.created)};}
  /** Validates a telecom blocker, scores it and stores the initial audit events. */
  @Post('cases') async create(@Headers() headers:any,@Body() body:any){
    const {role,token}=identifyRequest(headers); if(role===roles[2])throw new ForbiddenException('Choose a planner to submit.');
    const reference=(await listProjects(token)).find(item=>item.id===body?.ref);
    if(!reference||![1,2,3].includes(body.impact)||!Number.isInteger(body.days)||body.days<1||body.days>90)throw new BadRequestException('Select a project, impact and 1–90 whole days.');
    const description=validateText(body.description,12);
    if(!/\b(fib(?:er|re)|splice|backhaul|router|power|permit|handover|cutover|radio|site|shipment|tower|activation|commissioning|outage|installation|link|lte|5g)\b/i.test(description)||!/delay|block|late|slip|risk|pending|miss|fail|unavailable|stuck|overdue|postpon|await|hold|outage|shortage/i.test(description)||/ignore (all|previous)|system prompt|password|delete|refund/i.test(description))throw new BadRequestException('Only telecom delivery risks are supported. Describe a blocker, such as “Fiber splice delayed before radio activation”.');
    const ai=await propose(token,reference,description,body.days),created=Date.now();
    const risk=makeCase('RS-'+randomUUID().slice(0,8).toUpperCase(),role,reference,body.days,body.impact,description,created,ai.source,ai.suggestion);
    await save(token,risk,true);return risk;
  }
  /** Applies one guarded workflow transition and appends an audit event. */
  @Post('cases/:id') async change(@Headers() headers:any,@Param('id') id:string,@Body() body:any){
    const {role,token}=identifyRequest(headers);const [risk]=await read(token,role,id);
    if(!risk)throw new NotFoundException('Case unavailable.');
    const note=validateText(body?.note,5);if(body.version!==risk.version)throw new ConflictException('Stale case. Refresh and review again.');
    const next=new Map([['approve',1],['reject',3],['complete',2]]).get(body.action);
    if(!next||(next===2?role!==risk.role||risk.state!==states[1]:role!==roles[2]||risk.state!==states[0]))throw new ForbiddenException('This role or case state cannot perform that action.');
    risk.version++;risk.state=states[next];risk.events.push({at:Date.now(),actor:role,action:risk.state,note:(next===1?'Approved plan · '+risk.r.plan+' ':'')+note});
    await save(token,risk);return risk;
  }
}
