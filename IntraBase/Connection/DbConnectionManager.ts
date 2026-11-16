import sql from 'mssql';
import { DBConfig } from '../Config/DBConfig';

export class DbConnectionManager {

    public static async getConnection(
        environment: 'dev' | 'live'
    ): Promise<sql.ConnectionPool> {

        const config =
            environment === 'dev'
                ? DBConfig.dev
                : DBConfig.live;

        return await sql.connect({
            user: config.user,
            password: config.password,
            server: config.server,
            database: config.database,
            port: config.port,

            options: {
                encrypt: true,
                trustServerCertificate: true
            }
        });
    }
}