import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LightControlService } from '../application/light-control.service.js';
import { UpdateLightDto } from './dto/update-light.dto.js';

@ApiTags('Smart Light Control')
@Controller('light-control')
export class LightControlController {
  constructor(private readonly lightControlService: LightControlService) {}

  @Get('mobile')
  @ApiOperation({
    summary: 'BFF Mobile & IoT: Status esensial lampu (isOn)',
  })
  getMobileStatus() {
    return this.lightControlService.getMobileStatus();
  }

  @Get('web')
  @ApiOperation({
    summary: 'BFF Desktop/Web: Status lengkap lampu & tingkat kecerahan',
  })
  getWebStatus() {
    return this.lightControlService.getWebStatus();
  }

  @Patch()
  @ApiOperation({
    summary: 'Perbarui status ON/OFF dan kecerahan lampu ruangan',
  })
  @ApiResponse({
    status: 200,
    description: 'Status lampu berhasil diperbarui.',
  })
  updateLight(@Body() dto: UpdateLightDto) {
    return this.lightControlService.updateLight(dto);
  }
}
