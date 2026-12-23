import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
export class DecryptDto {
  @ApiProperty({ description: 'Base64 RSA private-key transformed AES key' })
  @IsString() @IsNotEmpty()
  data1!: string;
  @ApiProperty({ description: 'Base64 AES-GCM envelope' })
  @IsString() @IsNotEmpty()
  data2!: string;
}
