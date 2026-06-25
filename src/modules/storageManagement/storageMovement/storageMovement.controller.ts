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
import { CreateOutboundMovementService } from './services/createOutboundMovement.service';
import { CreateTransferMovementService } from './services/createTransferMovement.service';
import { StorageMovementResponseDto } from './dtos/StorageMovement.response.dto';
import { CreateInboundMovementRequestDto } from './dtos/CreateInboundMovement.request.dto';
import { CreateOutboundMovementRequestDto } from './dtos/CreateOutboundMovement.request.dto';
import { CreateTransferMovementRequestDto } from './dtos/CreateTransferMovement.request.dto';

@Controller('storage-movements')
export class StorageMovementController {
  constructor(
    private service: StorageMovementService,
    private createInboundMovementService: CreateInboundMovementService,
    private createOutboundMovementService: CreateOutboundMovementService,
    private createTransferMovementService: CreateTransferMovementService,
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

  @Post('outbound')
  async createOutbound(
    @Body() dto: CreateOutboundMovementRequestDto,
  ): Promise<StorageMovementResponseDto> {
    const movement = await this.createOutboundMovementService.create(dto);
    return new StorageMovementResponseDto(movement);
  }

  @Post('transfer')
  async createTransfer(
    @Body() dto: CreateTransferMovementRequestDto,
  ): Promise<StorageMovementResponseDto> {
    const movement = await this.createTransferMovementService.create(dto);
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
