import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class IngestSensorDto {
  @ApiProperty({
    example: 'ESP8266-LAB-01',
    description: 'ID unik perangkat mikrokontroler ESP8266',
  })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiPropertyOptional({
    example: 'DHT22-Lab-Utama',
    description: 'Nama lokasi atau node sensor DHT22',
  })
  @IsOptional()
  @IsString()
  deviceName?: string;

  @ApiProperty({
    example: 28.5,
    description: 'Pembacaan suhu dari sensor DHT22 dalam satuan °C',
    minimum: -40,
    maximum: 80,
  })
  @IsNumber()
  @Min(-40)
  @Max(80)
  temperature: number;

  @ApiProperty({
    example: 62.0,
    description: 'Pembacaan kelembapan udara dari sensor DHT22 dalam satuan %',
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  humidity: number;

  @ApiPropertyOptional({
    example: 100,
    description: 'Persentase daya/sinyal perangkat (opsional)',
    minimum: 0,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  batteryLevel?: number;
}
