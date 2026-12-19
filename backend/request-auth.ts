import {BadRequestException,ForbiddenException} from '@nestjs/common';
import {roles} from './data';

/** Reads the selected demo role and the Databricks user token forwarded by the app proxy. */
export function identifyRequest(headers:any){
  const role=headers['x-demo-role'];
  if(!roles.includes(role)) throw new ForbiddenException('Choose a demo role.');
  return {role,token:headers['x-forwarded-access-token']||''};
}

/** Keeps free-text fields synthetic and safe for the hackathon demonstration. */
export function validateText(input:any,min:number){
  if(typeof input!=='string'||input.trim().length<min||input.length>350||/https?:|@|\d{8}|[<>]/i.test(input))
    throw new BadRequestException('Use '+min+'–350 characters with synthetic details only. Remove links, email, long numbers and markup.');
  return input.trim();
}
