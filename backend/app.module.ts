import {Module} from '@nestjs/common';
import {RiskController} from './risk.controller';

/** Root NestJS module containing the Relay API controller. */
@Module({controllers:[RiskController]})
export class AppModule {}
