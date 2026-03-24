# API REST — NestJS + SQL Server con Stored Procedures

API CRUD construida con NestJS y TypeScript, usando `mssql` para conectarse a SQL Server y ejecutar procedimientos almacenados.

---

## Tecnologías

- **NestJS** — framework backend
- **TypeScript**
- **mssql** — driver para SQL Server
- **@nestjs/config** — manejo de variables de entorno

---

## Requisitos previos

- Node.js 18+
- SQL Server con TCP/IP habilitado en el puerto 1433
- Usuario SQL con permisos de `datareader`, `datawriter` y `EXECUTE`

---

## Instalación

```bash
npm install
```

Dependencias clave:
```bash
npm install mssql @nestjs/config
npm install -D @types/mssql
```

---

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
DB_SERVER=localhost           # o NOMBREPC\\SQLEXPRESS si es instancia nombrada
DB_PORT=1433
DB_USER=tu_usuario_sql
DB_PASSWORD=tu_password
DB_DATABASE=ventas
DB_ENCRYPT=false
```

> **Instancia nombrada:** Si en SSMS el servidor aparece como `DESKTOP-ABC\SQLEXPRESS`,
> usa `DB_SERVER=DESKTOP-ABC\\SQLEXPRESS` (doble backslash en el .env).

---

## Estructura del proyecto

```
src/
├── database/
│   └── database.service.ts     ← pool de conexión singleton
├── clientes/
│   ├── dto/
│   │   ├── create-cliente.dto.ts
│   │   └── update-cliente.dto.ts
│   ├── clientes.controller.ts
│   ├── clientes.service.ts
│   └── clientes.module.ts
├── app.module.ts
└── main.ts
```

---

## Stored Procedures requeridos

La API espera los siguientes SPs en la base de datos. Ajusta los nombres en `clientes.service.ts` si los tuyos difieren.

| Operación | Nombre del SP             | Parámetros de entrada                                          |
|-----------|---------------------------|----------------------------------------------------------------|
| GetAll    | `sp_ObtenerClientes`      | ninguno                                                        |
| GetById   | `sp_ObtenerClientePorId`  | `@id INT`                                                      |
| Insert    | `sp_InsertarCliente`      | `@nombre`, `@apellido1`, `@apellido2`, `@ciudad`, `@categoria` |
| Update    | `sp_ActualizarCliente`    | `@id` + los mismos campos del Insert                           |
| Delete    | `sp_EliminarCliente`      | `@id INT`                                                      |

> El SP de Insert debe retornar el registro creado con `SELECT * FROM cliente WHERE id = @nuevo_id`
> para que la API devuelva el objeto al cliente.

---

## Permisos en SQL Server

```sql
USE ventas;

-- Permiso para ejecutar todos los stored procedures
GRANT EXECUTE TO [tu_usuario];

-- Permisos sobre tablas (necesarios para que los SPs funcionen)
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::dbo TO [tu_usuario];
```

---

## Ejecutar el proyecto

```bash
# Desarrollo (hot reload)
npm run start:dev

# Producción
npm run build
npm run start:prod
```

La API corre en `http://localhost:3000` por defecto.

---

## Endpoints

### Clientes

| Método   | Ruta            | Descripción              |
|----------|-----------------|--------------------------|
| `GET`    | `/clientes`     | Obtener todos            |
| `GET`    | `/clientes/:id` | Obtener uno por ID       |
| `POST`   | `/clientes`     | Crear nuevo cliente      |
| `PUT`    | `/clientes/:id` | Actualizar cliente       |
| `DELETE` | `/clientes/:id` | Eliminar cliente         |

---

## Ejemplos de uso

### POST `/clientes`

```json
{
  "nombre": "Carlos",
  "apellido1": "Ramírez",
  "apellido2": "López",
  "ciudad": "Cancún",
  "categoria": 1
}
```

**Respuesta `201`:**
```json
{
  "id": 5,
  "nombre": "Carlos",
  "apellido1": "Ramírez",
  "apellido2": "López",
  "ciudad": "Cancún",
  "categoria": 1
}
```

### PUT `/clientes/5`

```json
{
  "ciudad": "Mérida",
  "categoria": 2
}
```

Solo se envían los campos que se quieren modificar. Los demás se mantienen
según cómo esté implementado el SP de actualización.

### DELETE `/clientes/5`

```json
{
  "message": "Cliente con id 5 eliminado correctamente"
}
```

---

## Errores comunes

### Error de conexión — `Failed to connect`

- Verificar que TCP/IP esté habilitado en SQL Server Configuration Manager
- Confirmar que el puerto 1433 está activo en `IPAll` (sin puerto dinámico)
- Agregar `trustServerCertificate: true` en `database.service.ts`
- Reiniciar el servicio de SQL Server después de cualquier cambio

### `The EXECUTE permission was denied`

```sql
USE ventas;
GRANT EXECUTE TO [tu_usuario];
```

### `Login failed for user`

- Verificar que el servidor tenga modo mixto habilitado:
  SSMS → click derecho en servidor → Properties → Security →
  **SQL Server and Windows Authentication mode**
- Reiniciar el servicio de SQL Server

### `Invalid object name` en el SP

El SP no existe o está en un schema diferente. Verificar con:
```sql
SELECT name FROM sys.procedures WHERE name LIKE 'sp_%cliente%';
```

---

## Notas de desarrollo

- El `DatabaseService` usa un **pool de conexiones singleton** — se crea una sola vez
  al arrancar la app y se reutiliza en cada request. No instanciar manualmente.
- Los parámetros del `.input()` deben coincidir **exactamente** en nombre y tipo
  con los parámetros declarados en el SP de SQL Server.
- `ParseIntPipe` en el controller convierte automáticamente el `:id` de la URL
  a número entero y lanza un `400 Bad Request` si no es un número válido.
- El `NotFoundException` en `findOne` lanza un `404` automático si el cliente no existe,
  y es reutilizado por `update` y `remove` para validar antes de operar.
