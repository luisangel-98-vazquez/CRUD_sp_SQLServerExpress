import { Injectable, NotFoundException } from '@nestjs/common';
import * as sql from 'mssql';
import { DatabaseService } from '../database/database.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(private readonly db: DatabaseService) {}

  // ─── GET ALL ────────────────────────────────────────────────────────────────
  async findAll() {
    const pool = this.db.getPool();
    const result = await pool
      .request()
      .execute('sp_ObtenerClientes'); 

    return result.recordset;
  }

  // ─── GET BY ID ──────────────────────────────────────────────────────────────
  async findOne(id: number) {
    const pool = this.db.getPool();
    const result = await pool
      .request()
      .input('id', sql.Int, id)
      .execute('sp_ObtenerClientePorId'); 
    const cliente = result.recordset[0];

    if (!cliente) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }

    return cliente;
  }

  // ─── CREATE ─────────────────────────────────────────────────────────────────
  async create(dto: CreateClientDto) {
    const pool = this.db.getPool();
    const result = await pool
      .request()
      .input('nombre',    sql.VarChar(100), dto.nombre)
      .input('apellido1', sql.VarChar(100), dto.apellido1)
      .input('apellido2', sql.VarChar(100), dto.apellido2 ?? null)
      .input('ciudad',    sql.VarChar(100), dto.ciudad)
      .input('categoria', sql.Int,          dto.categoria)
      .execute('sp_InsertarCliente');

    return result.recordset[0]; 
  }

  // ─── UPDATE ─────────────────────────────────────────────────────────────────
  async update(id: number, dto: UpdateClientDto) {
    await this.findOne(id);

    const pool = this.db.getPool();
    const result = await pool
      .request()
      .input('id',        sql.Int,          id)
      .input('nombre',    sql.VarChar(100), dto.nombre    ?? null)
      .input('apellido1', sql.VarChar(100), dto.apellido1 ?? null)
      .input('apellido2', sql.VarChar(100), dto.apellido2 ?? null)
      .input('ciudad',    sql.VarChar(100), dto.ciudad    ?? null)
      .input('categoria', sql.Int,          dto.categoria ?? null)
      .execute('sp_ActualizarCliente'); 

    return result.recordset[0] ?? { message: 'Cliente actualizado correctamente' };
  }

  // ─── DELETE ─────────────────────────────────────────────────────────────────
  async remove(id: number) {
    await this.findOne(id);

    const pool = this.db.getPool();
    await pool
      .request()
      .input('id', sql.Int, id)
      .execute('sp_EliminarCliente'); 

    return { message: `Cliente con id ${id} eliminado correctamente` };
  }
}