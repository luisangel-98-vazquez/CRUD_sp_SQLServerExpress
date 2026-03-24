// npx ts-node test-connection.ts
import * as sql from 'mssql';

const config: sql.config = {
    server: 'LAPTOP-3COQAF4C\\SQLEXPRESS',
    port: 1433,
    user: 'UsuarioFull',
    password: 'Password456!',
    database: 'ventas',
    options: {
        encrypt: false,
        trustServerCertificate: true,
    },
};

async function test() {
    try {
        const pool = await new sql.ConnectionPool(config).connect();
        console.log('✅ Conexión exitosa');

        const result = await pool.request()
            .input('nombre', sql.VarChar(100), 'Juan')
            .input('apellido1', sql.VarChar(100), 'Pérez')
            .input('apellido2', sql.VarChar(100), 'López')
            .input('ciudad', sql.VarChar(100), 'Cancún')
            .input('categoria', sql.Int, 1)
            .execute('sp_InsertarCliente');

        console.log('Resultado SP:', result.recordset);
        await pool.close();
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

test();