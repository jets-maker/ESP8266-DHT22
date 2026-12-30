import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SensorModule } from './sensor/sensor.module.js';
import { LightControlModule } from './light-control/light-control.module.js';

@Module({
  imports: [SensorModule, LightControlModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
