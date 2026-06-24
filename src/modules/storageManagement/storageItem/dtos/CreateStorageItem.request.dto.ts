import { IsString } from 'class-validator';

export class CreateStorageItemRequestDto {
  @IsString()
  sku: string;

  @IsString()
  name: string;
}
