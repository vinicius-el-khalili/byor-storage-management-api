import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';
import { StorageLocationService } from './storageLocation.service';
import { CreateStorageLocationRequestDto } from './dtos/CreateStorageLocation.request.dto';
import { UpdateStorageLocationRequestDto } from './dtos/UpdateStorageLocation.request.dto';
import { StorageLocationResponseDto } from './dtos/StorageLocation.response.dto';
import { LocationPositionResponseDto } from '../storagePosition/dtos/LocationPosition.response.dto';

@Controller('storage-locations')
export class StorageLocationController {
  constructor(private service: StorageLocationService) {}

  @Get()
  async findAll(): Promise<StorageLocationResponseDto[]> {
    const locations = await this.service.findAll();
    return locations.map(
      (location) => new StorageLocationResponseDto(location),
    );
  }

  @Post()
  async create(
    @Body() dto: CreateStorageLocationRequestDto,
  ): Promise<StorageLocationResponseDto> {
    const location = await this.service.create(dto);
    return new StorageLocationResponseDto(location);
  }

  @Get('code/:code')
  async findByCode(
    @Param('code') code: string,
  ): Promise<StorageLocationResponseDto> {
    const location = await this.service.findByCode(code);
    return new StorageLocationResponseDto(location);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<StorageLocationResponseDto> {
    const location = await this.service.findById(id);
    return new StorageLocationResponseDto(location);
  }

  @Get(':id/position')
  async getPositions(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<LocationPositionResponseDto> {
    const { location, items } = await this.service.getLocationPositions(id);
    return new LocationPositionResponseDto(location, items);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStorageLocationRequestDto,
  ): Promise<StorageLocationResponseDto> {
    const location = await this.service.update(id, dto);
    return new StorageLocationResponseDto(location);
  }
}
