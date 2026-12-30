import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class UpdateLightDto {
  @ApiPropertyOptional({
    example: true,
    description: 'Status nyala lampu (true = ON, false = OFF)',
  })
  @IsOptional()
  @IsBoolean()
  isOn?: boolean;

  @ApiPropertyOptional({
    example: 75,
    description: 'Tingkat kecerahan lampu (0 - 100%)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  brightness?: number;
}
