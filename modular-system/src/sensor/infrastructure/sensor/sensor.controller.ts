import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SensorService } from '../../sensor/sensor.service.js';
import { IngestSensorDto } from '../dto/ingest-sensor.dto.js';

@ApiTags('Sensor & IoT BFF')
@Controller('sensor')
export class SensorController {
  constructor(private readonly sensorService: SensorService) {}

  @Post('ingest')
  @ApiOperation({
    summary: 'Terima data sensor DHT22 dari ESP8266 (atau simulasi Swagger)',
  })
  @ApiResponse({
    status: 201,
    description: 'Data suhu dan kelembapan berhasil disimpan dan dievaluasi.',
  })
  @ApiResponse({
    status: 400,
    description: 'Payload tidak valid (ditangani Global Exception Filter).',
  })
  ingestSensorData(@Body() dto: IngestSensorDto) {
    return this.sensorService.ingestSensor(dto);
  }

  @Get('mobile/dashboard')
  @ApiOperation({
    summary: 'BFF Mobile: Ringkasan data sensor hemat bandwidth',
  })
  getMobileView() {
    return this.sensorService.getSummaryForMobile();
  }

  @Get('web/analytics')
  @ApiOperation({
    summary: 'BFF Desktop/Web: Detail pembacaan sensor lengkap + riwayat',
  })
  getWebView() {
    return this.sensorService.getFullDetailsForWeb();
  }
}
