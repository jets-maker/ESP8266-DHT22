import { Injectable } from '@nestjs/common';
import { LightStatus } from '../domain/light-status.entity.js';
import type { UpdateLightDto } from '../infrastructure/dto/update-light.dto.js';

@Injectable()
export class LightControlService {
  private lightState = new LightStatus(true, 75);

  // BFF Mobile: Informasi esensial untuk tombol cepat & polling ESP8266
  getMobileStatus() {
    return {
      isOn: this.lightState.isOn,
      updatedAt: this.lightState.updatedAt.toISOString(),
    };
  }

  // BFF Desktop/Web: Informasi lengkap beserta level kecerahan
  getWebStatus() {
    return {
      isOn: this.lightState.isOn,
      brightness: this.lightState.brightness,
      level: this.lightState.getLevel(),
      updatedAt: this.lightState.updatedAt.toISOString(),
    };
  }

  updateLight(dto: UpdateLightDto) {
    this.lightState.update(dto.isOn, dto.brightness);
    return this.getWebStatus();
  }
}
