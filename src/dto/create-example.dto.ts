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

export class ExampleResponseDto {
  name: string;
  email: string;
  age: number | null;
  createdAt: Date;

  constructor(args: {
    name: string;
    email: string;
    age?: number;
    createdAt: Date;
  }) {
    this.name = args.name;
    this.email = args.email;
    this.age = args.age ?? null;
    this.createdAt = args.createdAt;
  }
}
