import { DbConnectionManager } from './Connection/DbConnectionManager';

export class QueryRunner {

    public static async executeQuery(
        environment: 'dev' | 'live',
        query: string
    ) {

        const connection =
            await DbConnectionManager.getConnection(
                environment
            );

        const result =
            await connection.request().query(query);

        await connection.close();

        return result.recordset;
    }
}