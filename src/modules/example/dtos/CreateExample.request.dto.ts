import { IsEmail, IsString } from 'class-validator';

export class CreateExampleRequestDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;
}
