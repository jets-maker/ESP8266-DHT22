export class LightStatus {
  constructor(
    public isOn: boolean,
    public brightness: number, // 0-100
    public updatedAt: Date = new Date(),
  ) {}

  isValidBrightness(): boolean {
    return this.brightness >= 0 && this.brightness <= 100;
  }

  isDim(): boolean {
    return this.isOn && this.brightness < 30;
  }

  isBright(): boolean {
    return this.isOn && this.brightness >= 70;
  }

  getLevel(): 'Off' | 'Dim' | 'Normal' | 'Bright' {
    if (!this.isOn) return 'Off';
    if (this.isDim()) return 'Dim';
    if (this.isBright()) return 'Bright';
    return 'Normal';
  }

  update(isOn?: boolean, brightness?: number) {
    if (typeof isOn === 'boolean') {
      this.isOn = isOn;
    }
    if (typeof brightness === 'number') {
      this.brightness = Math.max(0, Math.min(100, brightness));
    }
    this.updatedAt = new Date();
  }
}
