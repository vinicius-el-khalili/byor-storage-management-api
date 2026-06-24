import { StorageLocation } from '@prisma/client';
import { ItemPosition } from '../storagePosition.repository';
import { ItemPositionResponseDto } from './ItemPosition.response.dto';

export class LocationPositionResponseDto {
  locationId: string;
  code: string;
  name: string;
  items: ItemPositionResponseDto[];

  constructor(location: StorageLocation, items: ItemPosition[]) {
    this.locationId = location.id;
    this.code = location.code;
    this.name = location.name;
    this.items = items.map((item) => new ItemPositionResponseDto(item));
  }
}
