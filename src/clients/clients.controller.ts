import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Controller('clientes')
export class ClientsController {
  constructor(private readonly clientesService: ClientsService) {}

  // GET /clientes
  @Get()
  findAll() {
    return this.clientesService.findAll();
  }

  // GET /clientes/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.findOne(id);
  }

  // POST /clientes
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createClienteDto: CreateClientDto) {
    return this.clientesService.create(createClienteDto);
  }

  // PUT /clientes/:id
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClienteDto: UpdateClientDto,
  ) {
    return this.clientesService.update(id, updateClienteDto);
  }

  // DELETE /clientes/:id
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.remove(id);
  }
}