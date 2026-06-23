import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // swagger
  const config = new DocumentBuilder()
    .setTitle('TestAPI')
    .setDescription('TestAPI Documentation')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app,config);
  SwaggerModule.setup("swagger",app,document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
