import { registerAs } from '@nestjs/config';
import { IDatabaseConfig } from '@interfaces/database-config';
import { NamespacedConfigTokens } from '@enums/tokens/namespaced-config.tokens';
import { validateDatabase } from '@validators/config-validation';

export class DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  poolSize?: number;
  maxConnections?: number;
  minConnections?: number;
  acquireTimeout?: number;
  idleTimeout?: number;
  connectTimeout?: number;
  queryTimeout?: number;

  constructor() {
    this.host = process.env.DATABASE_HOST;

    this.port = Number(process.env.DATABASE_PORT);

    this.username = process.env.DATABASE_USERNAME;

    this.password = process.env.DATABASE_PASSWORD;

    this.database = process.env.DATABASE_NAME;

    this.poolSize = Number(process.env.DATABASE_POOL_SIZE);

    this.maxConnections = Number(process.env.DATABASE_MAX_CONNECTIONS);

    this.minConnections = Number(process.env.DATABASE_MIN_CONNECTIONS);

    this.acquireTimeout = Number(process.env.DATABASE_ACQUIRE_TIMEOUT);

    this.idleTimeout = Number(process.env.DATABASE_IDLE_TIMEOUT);

    this.connectTimeout = Number(process.env.DATABASE_CONNECT_TIMEOUT);

    this.queryTimeout = Number(process.env.DATABASE_QUERY_TIMEOUT);
  }

  getDatabaseConfig() {
    return {
      host: this.host,
      port: this.port,
      username: this.username,
      password: this.password,
      database: this.database,
      poolSize: this.poolSize,
      maxConnections: this.maxConnections,
      minConnections: this.minConnections,
      acquireTimeout: this.acquireTimeout,
      idleTimeout: this.idleTimeout,
      connectTimeout: this.connectTimeout ?? 30000,
      queryTimeout: this.queryTimeout,
    };
  }
}

export const databaseConfig = registerAs(
  NamespacedConfigTokens.DATABASE,
  () => {
    const dbConfig = new DatabaseConfig();
    const config = dbConfig.getDatabaseConfig();

    // Validate the config
    return validateDatabase(
      config[NamespacedConfigTokens.DATABASE] as unknown as Record<
        string,
        unknown
      >,
    );
  },
);
