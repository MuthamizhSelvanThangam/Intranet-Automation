import sql from 'mssql';
import { DBConfig } from '../Config/DBConfig';

export class DbConnectionManager {
  private static devPool: sql.ConnectionPool | null = null;
  private static livePool: sql.ConnectionPool | null = null;

  public static async getConnection(
    environment: 'dev' | 'live'
  ): Promise<sql.ConnectionPool> {

    if (environment === 'dev') {
      if (this.devPool?.connected) {
        return this.devPool;
      }

      this.devPool = await new sql.ConnectionPool({
        user: DBConfig.dev.user,
        password: DBConfig.dev.password,
        server: DBConfig.dev.server,
        database: DBConfig.dev.database,
        port: DBConfig.dev.port,
        // mssql defaults to 15s; the Orders list query needs longer.
        requestTimeout: 180000,
        options: {
          encrypt: true,
          trustServerCertificate: true
        }
      }).connect();

      return this.devPool;
    }

    if (this.livePool?.connected) {
      return this.livePool;
    }

    this.livePool = await new sql.ConnectionPool({
      user: DBConfig.live.user,
      password: DBConfig.live.password,
      server: DBConfig.live.server,
      database: DBConfig.live.database,
      port: DBConfig.live.port,
      // mssql defaults to 15s; the Orders list query needs longer.
      requestTimeout: 180000,
      options: {
        encrypt: true,
        trustServerCertificate: true
      }
    }).connect();

    return this.livePool;
  }

  public static async closeAllConnections(): Promise<void> {
    if (this.devPool) {
      await this.devPool.close();
      this.devPool = null;
    }

    if (this.livePool) {
      await this.livePool.close();
      this.livePool = null;
    }
  }
}
