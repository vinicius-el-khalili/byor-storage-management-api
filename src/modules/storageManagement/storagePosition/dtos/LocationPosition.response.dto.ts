import { StorageLocation } from '@prisma/client';
import { ItemPosition } from '../storagePosition.repository';

export class LocationPositionResponseDto {
  locationId: string;
  code: string;
  name: string;
  items: ItemPosition[];

  constructor(location: StorageLocation, items: ItemPosition[]) {
    this.locationId = location.id;
    this.code = location.code;
    this.name = location.name;
    this.items = items;
  }
}
