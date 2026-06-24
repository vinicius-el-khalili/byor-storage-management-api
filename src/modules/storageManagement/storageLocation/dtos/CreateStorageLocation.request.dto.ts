import { IsString } from 'class-validator';

export class CreateStorageLocationRequestDto {
  @IsString()
  code: string;

  @IsString()
  name: string;
}
