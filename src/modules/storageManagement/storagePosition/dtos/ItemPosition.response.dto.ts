export class ItemPositionResponseDto {
  itemId: string;
  sku: string;
  name: string;
  quantity: number;

  constructor(source: {
    itemId: string;
    sku: string;
    name: string;
    quantity: number;
  }) {
    this.itemId = source.itemId;
    this.sku = source.sku;
    this.name = source.name;
    this.quantity = source.quantity;
  }
}
