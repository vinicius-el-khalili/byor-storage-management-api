import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { StorageMovementService } from './services/storageMovement.service';
import { CreateInboundMovementService } from './services/createInboundMovement.service';
import { StorageMovementResponseDto } from './dtos/StorageMovement.response.dto';
import { CreateInboundMovementRequestDto } from './dtos/CreateInboundMovement.request.dto';

@Controller('storage-movements')
export class StorageMovementController {
  constructor(
    private service: StorageMovementService,
    private createInboundMovementService: CreateInboundMovementService,
  ) {}

  @Get()
  async findAll(): Promise<StorageMovementResponseDto[]> {
    const movements = await this.service.findAll();
    return movements.map(
      (movement) => new StorageMovementResponseDto(movement),
    );
  }

  @Post('inbound')
  async createInbound(
    @Body() dto: CreateInboundMovementRequestDto,
  ): Promise<StorageMovementResponseDto> {
    const movement = await this.createInboundMovementService.create(dto);
    return new StorageMovementResponseDto(movement);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StorageMovementResponseDto> {
    const movement = await this.service.findById(id);
    return new StorageMovementResponseDto(movement);
  }
}
