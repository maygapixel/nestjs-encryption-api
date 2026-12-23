import { Module } from '@nestjs/common';
import { EncryptionController } from './encryption/encryption.controller';
import { EncryptionService } from './encryption/encryption.service';
@Module({ controllers: [EncryptionController], providers: [EncryptionService] })
export class AppModule {}
