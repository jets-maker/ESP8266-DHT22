import { Injectable } from '@nestjs/common';
import {
  SensorData,
  type SensorReadingLog,
  type SensorStatus,
} from '../domain/sensor.entity.js';
import type { IngestSensorDto } from '../infrastructure/dto/ingest-sensor.dto.js';

@Injectable()
export class SensorService {
  private readonly maxHistory = 50;

  // Data awal simulasi sebelum ESP8266 mengirimkan pembacaan DHT22 pertama
  private latestSensors: SensorData[] = [
    new SensorData(
      'ESP8266-LAB-01-TEMP',
      28.5,
      '°C',
      'DHT22-Lab-Utama (Suhu)',
      100,
      new Date(),
      'temperature',
    ),
    new SensorData(
      'ESP8266-LAB-01-HUM',
      62.0,
      '%',
      'DHT22-Lab-Utama (Kelembapan)',
      100,
      new Date(),
      'humidity',
    ),
  ];

  private historyLogs: SensorReadingLog[] = [
    {
      id: 'LOG-INIT-1',
      deviceId: 'ESP8266-LAB-01',
      deviceName: 'DHT22-Lab-Utama',
      temperature: 28.5,
      humidity: 62.0,
      status: 'NORMAL',
      timestamp: new Date().toISOString(),
    },
  ];

  private combineStatus(tempStatus: SensorStatus, humStatus: SensorStatus): SensorStatus {
    const rank: Record<SensorStatus, number> = {
      SUCCESS: 0,
      NORMAL: 1,
      WARNING: 2,
      DANGER: 3,
    };
    return rank[tempStatus] >= rank[humStatus] ? tempStatus : humStatus;
  }

  ingestSensor(dto: IngestSensorDto) {
    const now = new Date();
    const label = dto.deviceName?.trim() || 'DHT22-Lab-Utama';
    const battery = dto.batteryLevel ?? 100;

    const tempEntity = new SensorData(
      `${dto.deviceId}-TEMP`,
      dto.temperature,
      '°C',
      `${label} (Suhu)`,
      battery,
      now,
      'temperature',
    );

    const humEntity = new SensorData(
      `${dto.deviceId}-HUM`,
      dto.humidity,
      '%',
      `${label} (Kelembapan)`,
      battery,
      now,
      'humidity',
    );

    this.latestSensors = [tempEntity, humEntity];

    const overallStatus = this.combineStatus(
      tempEntity.evaluateStatus(),
      humEntity.evaluateStatus(),
    );

    const logEntry: SensorReadingLog = {
      id: `LOG-${now.getTime()}`,
      deviceId: dto.deviceId,
      deviceName: label,
      temperature: dto.temperature,
      humidity: dto.humidity,
      status: overallStatus,
      timestamp: now.toISOString(),
    };

    this.historyLogs.unshift(logEntry);
    if (this.historyLogs.length > this.maxHistory) {
      this.historyLogs.length = this.maxHistory;
    }

    return {
      success: true,
      message: 'Data sensor DHT22 berhasil diterima',
      data: logEntry,
    };
  }

  // BFF Mobile: Payload ringkas & hemat bandwidth
  getSummaryForMobile() {
    return this.latestSensors.map((sensor) => ({
      id: sensor.id,
      v: sensor.value,
      u: sensor.unit,
      st: sensor.evaluateStatus(),
    }));
  }

  // BFF Desktop / Web: Analitik lengkap + riwayat pembacaan
  getFullDetailsForWeb() {
    const latest = this.latestSensors.map((sensor) => ({
      id: sensor.id,
      deviceName: sensor.deviceName,
      reading: {
        current: sensor.value,
        unit: sensor.unit,
        status: sensor.evaluateStatus(),
        isOptimal: sensor.isNormal(),
      },
      status: {
        battery: `${sensor.batteryLevel}%`,
        lastSeen: sensor.timestamp.toISOString(),
      },
    }));

    return {
      latest,
      history: this.historyLogs,
    };
  }
}