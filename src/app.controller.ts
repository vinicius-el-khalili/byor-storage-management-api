import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { CreateExampleDto, ExampleResponseDto } from './dto/create-example.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('example')
  createExample(@Body() dto: CreateExampleDto): ExampleResponseDto {
    const response = new ExampleResponseDto({
      ...dto,
      createdAt: new Date(),
    });
    return response;
  }
}
