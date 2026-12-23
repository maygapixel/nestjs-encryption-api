import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { EncryptionService } from './encryption.service';
import { EncryptDto } from './dto/encrypt.dto';
import { DecryptDto } from './dto/decrypt.dto';

@ApiTags('encryption')
@Controller()
export class EncryptionController {
  constructor(private readonly service: EncryptionService) {}

  @Post('get-encrypt-data') @HttpCode(200)
  @ApiBody({ type: EncryptDto })
  @ApiOkResponse({ schema: { example: { successful: true, error_code: '', data: { data1: 'base64...', data2: 'base64...' } } } })
  encrypt(@Body() request: EncryptDto) {
    return { successful: true, error_code: '', data: this.service.encrypt(request.payload) };
  }

  @Post('get-decrypt-data') @HttpCode(200)
  @ApiBody({ type: DecryptDto })
  @ApiOkResponse({ schema: { example: { successful: true, error_code: '', data: { payload: 'Hello World' } } } })
  decrypt(@Body() request: DecryptDto) {
    try {
      return { successful: true, error_code: '', data: { payload: this.service.decrypt(request.data1, request.data2) } };
    } catch {
      return { successful: false, error_code: 'DECRYPTION_FAILED', data: null };
    }
  }
}
