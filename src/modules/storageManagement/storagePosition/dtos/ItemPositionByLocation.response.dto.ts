import { ItemPositionByLocation } from '../types/itemPositionByLocation';

export class ItemPositionByLocationResponseDto {
  locationId: string;
  code: string;
  name: string;
  quantity: number;

  constructor(source: ItemPositionByLocation) {
    this.locationId = source.locationId;
    this.code = source.code;
    this.name = source.name;
    this.quantity = source.quantity;
  }
}
