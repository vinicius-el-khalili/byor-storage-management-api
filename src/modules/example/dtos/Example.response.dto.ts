import { Example } from '@prisma/client';

export class ExampleResponseDto {
  id: number;
  name: string;
  email: string;
  createdAt: Date;

  constructor(source: Example) {
    this.id = source.id;
    this.name = source.name;
    this.email = source.email;
    this.createdAt = source.createdAt;
  }
}
