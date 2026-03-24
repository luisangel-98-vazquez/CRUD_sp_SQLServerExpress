import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sql from 'mssql';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private pool: sql.ConnectionPool;
    private readonly logger = new Logger(DatabaseService.name);

    constructor(private configService: ConfigService) { }

    async onModuleInit() {
        const config: sql.config = {
            server: this.configService.get<string>('DB_SERVER', 'localhost'),
            port: this.configService.get<number>('DB_PORT'),
            user: this.configService.get<string>('DB_USER'),
            password: this.configService.get<string>('DB_PASSWORD'),
            database: this.configService.get<string>('DB_DATABASE'),
            options: {
                encrypt: this.configService.get<string>('DB_ENCRYPT') === 'true',
                trustServerCertificate: true, // útil en local/desarrollo
            },
        };

        try {
            this.pool = await new sql.ConnectionPool(config).connect();
            this.logger.log('✅ Conexión a SQL Server establecida');
        } catch (error) {
            this.logger.error('❌ Error al conectar a SQL Server', error);
            throw error;
        }
    }

    async onModuleDestroy() {
        await this.pool?.close();
    }

    // Expone el pool para usarlo en otros servicios
    getPool(): sql.ConnectionPool {
        return this.pool;
    }
}