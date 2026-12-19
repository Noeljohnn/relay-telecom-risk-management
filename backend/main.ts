import 'reflect-metadata';
import {NestFactory} from '@nestjs/core';
import {NestExpressApplication} from '@nestjs/platform-express';
import {join} from 'node:path';
import {AppModule} from './app.module';

/** Starts Relay locally or on the port provided by Databricks Apps. */
export async function start(port=Number(process.env.DATABRICKS_APP_PORT||process.env.PORT||3000)){
  const app=await NestFactory.create<NestExpressApplication>(AppModule,{logger:['error']});
  app.useStaticAssets(join(__dirname,'../frontend/browser'));
  await app.listen(port,process.env.DATABRICKS_APP_PORT?'0.0.0.0':'127.0.0.1');
  return app;
}

if(require.main===module)void start();
