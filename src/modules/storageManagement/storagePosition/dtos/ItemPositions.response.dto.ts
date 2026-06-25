import { StorageItem } from '@prisma/client';
import { ItemPositionByLocation } from '../types/itemPositionByLocation';
import { ItemPositionByLocationResponseDto } from './ItemPositionByLocation.response.dto';

export class ItemPositionsResponseDto {
  itemId: string;
  sku: string;
  name: string;
  total: number;
  locations: ItemPositionByLocationResponseDto[];

  constructor(item: StorageItem, locations: ItemPositionByLocation[]) {
    this.itemId = item.id;
    this.sku = item.sku;
    this.name = item.name;
    this.total = locations.reduce(
      (sum, location) => sum + location.quantity,
      0,
    );
    this.locations = locations.map(
      (location) => new ItemPositionByLocationResponseDto(location),
    );
  }
}
