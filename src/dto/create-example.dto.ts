import { IsEmail, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateExampleDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsInt()
  @Min(18)
  age?: number;
}
