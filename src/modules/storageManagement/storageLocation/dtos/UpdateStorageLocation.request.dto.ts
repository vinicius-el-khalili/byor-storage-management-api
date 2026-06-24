import { IsString } from 'class-validator';

export class UpdateStorageLocationRequestDto {
  @IsString()
  name: string;
}
