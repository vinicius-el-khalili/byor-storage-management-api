import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateOutboundMovementRequestDto {
  @IsUUID()
  itemId: string;

  @IsUUID()
  originLocationId: string;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
