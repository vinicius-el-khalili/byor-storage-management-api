export class ItemPositionResponseDto {
  itemId: string;
  locationId: string;
  position: number;

  constructor(itemId: string, locationId: string, position: number) {
    this.itemId = itemId;
    this.locationId = locationId;
    this.position = position;
  }
}
