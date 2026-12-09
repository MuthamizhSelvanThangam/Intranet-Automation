import * as dotenv from 'dotenv';

dotenv.config({
    path: 'IntraBase/Config/Secrets.env'
});

export const DBConfig = {

    dev: {
        server: process.env.DEV_DB_SERVER!,
        database: process.env.DEV_DB_NAME!,
        user: process.env.DEV_DB_USERNAME!,
        password: process.env.DEV_DB_PASSWORD!,
        port: Number(process.env.DEV_DB_PORT),
        connectionTimeout: 30000,   // time to establish the connection
    requestTimeout: 300000      // time to run a request
    },

    live: {
        server: process.env.LIVE_DB_SERVER!,
        database: process.env.LIVE_DB_NAME!,
        user: process.env.LIVE_DB_USERNAME!,
        password: process.env.LIVE_DB_PASSWORD!,
        port: Number(process.env.LIVE_DB_PORT)
    }
};
