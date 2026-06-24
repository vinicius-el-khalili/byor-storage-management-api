import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './modules/prisma/prisma.module';
import { ExampleModule } from './modules/example/example.module';
import { StorageItemModule } from './modules/storageManagement/storageItem/storageItem.module';
import { StorageLocationModule } from './modules/storageManagement/storageLocation/storageLocation.module';
import { StorageMovementModule } from './modules/storageManagement/storageMovement/storageMovement.module';
import { StoragePositionModule } from './modules/storageManagement/storagePosition/storagePosition.module';
import { AuthModule } from './modules/auth/auth.module';
import { validate } from './validators/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            singleLine: true,
          },
        },
      },
    }),
    PrismaModule,
    ExampleModule,
    StorageItemModule,
    StorageLocationModule,
    StorageMovementModule,
    StoragePositionModule,
    AuthModule,
  ],
})
export class AppModule {}
