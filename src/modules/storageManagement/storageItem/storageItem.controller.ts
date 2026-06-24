import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';
import { StorageItemService } from './storageItem.service';
import { CreateStorageItemRequestDto } from './dtos/CreateStorageItem.request.dto';
import { UpdateStorageItemRequestDto } from './dtos/UpdateStorageItem.request.dto';
import { StorageItemResponseDto } from './dtos/StorageItem.response.dto';

@Controller('storage-items')
export class StorageItemController {
  constructor(private service: StorageItemService) {}

  @Get()
  async findAll(): Promise<StorageItemResponseDto[]> {
    const items = await this.service.findAll();
    return items.map((item) => new StorageItemResponseDto(item));
  }

  @Post()
  async create(
    @Body() dto: CreateStorageItemRequestDto,
  ): Promise<StorageItemResponseDto> {
    const item = await this.service.create(dto);
    return new StorageItemResponseDto(item);
  }

  @Get('sku/:sku')
  async findBySku(@Param('sku') sku: string): Promise<StorageItemResponseDto> {
    const item = await this.service.findBySku(sku);
    return new StorageItemResponseDto(item);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StorageItemResponseDto> {
    const item = await this.service.findById(id);
    return new StorageItemResponseDto(item);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStorageItemRequestDto,
  ): Promise<StorageItemResponseDto> {
    const item = await this.service.update(id, dto);
    return new StorageItemResponseDto(item);
  }
}
