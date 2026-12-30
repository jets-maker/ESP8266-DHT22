export type SensorStatus = 'NORMAL' | 'SUCCESS' | 'WARNING' | 'DANGER';
export type SensorMetricType = 'temperature' | 'humidity';

export interface SensorReadingLog {
  id: string;
  deviceId: string;
  deviceName: string;
  temperature: number;
  humidity: number;
  status: SensorStatus;
  timestamp: string;
}

export class SensorData {
  constructor(
    public readonly id: string,
    public value: number,
    public unit: string,
    public deviceName: string,
    public batteryLevel: number,
    public timestamp: Date,
    public metricType: SensorMetricType = 'temperature',
  ) {}

  evaluateStatus(): SensorStatus {
    if (this.metricType === 'humidity') {
      if (this.value >= 45 && this.value <= 65) return 'SUCCESS';
      if (this.value >= 35 && this.value <= 75) return 'NORMAL';
      if ((this.value >= 25 && this.value < 35) || (this.value > 75 && this.value <= 85)) {
        return 'WARNING';
      }
      return 'DANGER';
    }

    // Default: temperature (°C)
    if (this.value >= 20 && this.value <= 26) return 'SUCCESS';
    if (this.value >= 18 && this.value <= 30) return 'NORMAL';
    if ((this.value >= 15 && this.value < 18) || (this.value > 30 && this.value <= 35)) {
      return 'WARNING';
    }
    return 'DANGER';
  }

  isNormal(): boolean {
    const status = this.evaluateStatus();
    return status === 'NORMAL' || status === 'SUCCESS';
  }

  isBatteryCritical(): boolean {
    return this.batteryLevel < 20;
  }
}