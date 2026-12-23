import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';
export class EncryptDto {
  @ApiProperty({ example: 'Hello World', minLength: 0, maxLength: 2000 })
  @IsString()
  @MaxLength(2000)
  payload!: string;
}
