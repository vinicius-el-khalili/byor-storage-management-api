import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { StoragePositionService } from './storagePosition.service';
import { ItemPositionsResponseDto } from './dtos/ItemPositions.response.dto';

@Controller('storage-positions')
export class StoragePositionController {
  constructor(private service: StoragePositionService) {}

  @Get('items')
  async getAllItemPositions(): Promise<ItemPositionsResponseDto[]> {
    const results = await this.service.getAllItemPositions();
    return results.map(
      (result) => new ItemPositionsResponseDto(result.item, result.locations),
    );
  }

  @Get('items/:itemId')
  async getItemPositions(
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<ItemPositionsResponseDto> {
    const { item, locations } = await this.service.getItemPositions(itemId);
    return new ItemPositionsResponseDto(item, locations);
  }
}
