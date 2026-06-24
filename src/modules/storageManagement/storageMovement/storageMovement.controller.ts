import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { StorageMovementService } from './services/storageMovement.service';
import { StorageMovementResponseDto } from './dtos/StorageMovement.response.dto';

@Controller('storage-movements')
export class StorageMovementController {
  constructor(private service: StorageMovementService) {}

  @Get()
  async findAll(): Promise<StorageMovementResponseDto[]> {
    const movements = await this.service.findAll();
    return movements.map(
      (movement) => new StorageMovementResponseDto(movement),
    );
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StorageMovementResponseDto> {
    const movement = await this.service.findById(id);
    return new StorageMovementResponseDto(movement);
  }
}
