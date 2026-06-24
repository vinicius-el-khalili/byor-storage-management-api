import { IsString } from 'class-validator';

export class UpdateStorageItemRequestDto {
  @IsString()
  name: string;
}
