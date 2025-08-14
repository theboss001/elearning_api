import { registerAs } from '@nestjs/config';
import { IDatabaseConfig } from '@interfaces/database-config';
import { NamespacedConfigTokens } from '@enums/tokens/namespaced-config.tokens';
import { validateDatabase } from '@validators/config-validation';

export class DatabaseConfig implements IDatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize?: boolean;
  logging?: boolean;
  entities?: string[];
  migrations?: string[];
  poolSize?: number;
  maxConnections?: number;
  minConnections?: number;
  acquireTimeout?: number;
  idleTimeout?: number;
  ssl?:
    | boolean
    | {
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      };
  connectTimeout?: number;
  queryTimeout?: number;
  charset?: string;
  timezone?: string;
  collation?: string;
  replication?: {
    master: {
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
    };
    slaves: {
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
    }[];
  };
  cache?: {
    duration: number;
    type: 'database' | 'redis' | 'memory';
    options?: any;
  };
  migrationsRun?: boolean;
  migrationsTableName?: string;
  subscribers?: string[];
  namingStrategy?: any;
  metadataTableName?: string;
  queryCache?: { duration: number; type: 'database' | 'redis' | 'memory' };
  extra?: any;

  constructor() {
    this.host = process.env.DATABASE_HOST;
    this.port = Number(process.env.DATABASE_PORT);
    this.username = process.env.DATABASE_USERNAME;
    this.password = process.env.DATABASE_PASSWORD;
    this.database = process.env.DATABASE_NAME;
    this.synchronize = process.env.DATABASE_SYNCHRONIZE === 'true';
    this.logging = process.env.DATABASE_LOGGING === 'true';
    this.entities = process.env.DATABASE_ENTITIES
      ? process.env.DATABASE_ENTITIES.split(',')
      : [];
    this.migrations = process.env.DATABASE_MIGRATIONS
      ? process.env.DATABASE_MIGRATIONS.split(',')
      : [];
    this.poolSize = Number(process.env.DATABASE_POOL_SIZE);
    this.maxConnections = Number(process.env.DATABASE_MAX_CONNECTIONS);
    this.minConnections = Number(process.env.DATABASE_MIN_CONNECTIONS);
    this.acquireTimeout = Number(process.env.DATABASE_ACQUIRE_TIMEOUT);
    this.idleTimeout = Number(process.env.DATABASE_IDLE_TIMEOUT);
    this.ssl = process.env.DATABASE_SSL === 'true' || false;
    this.connectTimeout = Number(process.env.DATABASE_CONNECT_TIMEOUT) || 30000;
    this.queryTimeout = Number(process.env.DATABASE_QUERY_TIMEOUT) || 30000;
    this.charset = process.env.DATABASE_CHARSET || 'utf8';
    this.timezone = process.env.DATABASE_TIMEZONE || 'UTC';
    this.collation = process.env.DATABASE_COLLATION || 'utf8_general_ci';
    // Only set replication if master host is provided
    if (process.env.DATABASE_MASTER_HOST) {
      this.replication = {
        master: {
          host: process.env.DATABASE_MASTER_HOST,
          port: Number(process.env.DATABASE_MASTER_PORT) || 5432,
          username: process.env.DATABASE_MASTER_USERNAME || 'postgres',
          password: process.env.DATABASE_MASTER_PASSWORD || 'password',
          database: process.env.DATABASE_MASTER_DATABASE || 'elearning',
        },
        slaves: process.env.DATABASE_SLAVES
          ? process.env.DATABASE_SLAVES.split(',').map((slave) => ({
              host: slave,
              port: Number(process.env.DATABASE_SLAVE_PORT) || 5432,
              username: process.env.DATABASE_SLAVE_USERNAME || 'postgres',
              password: process.env.DATABASE_SLAVE_PASSWORD || 'password',
              database: process.env.DATABASE_SLAVE_DATABASE || 'elearning',
            }))
          : [],
      };
    }
    // Only set cache if duration is provided
    if (process.env.DATABASE_CACHE_DURATION) {
      this.cache = {
        duration: Number(process.env.DATABASE_CACHE_DURATION),
        type:
          (process.env.DATABASE_CACHE_TYPE as
            | 'database'
            | 'redis'
            | 'memory') || 'memory',
      };
    }
    this.migrationsRun =
      process.env.DATABASE_MIGRATIONS_RUN === 'true' || false;
    this.migrationsTableName = process.env.DATABASE_MIGRATIONS_TABLE_NAME;
    this.subscribers = process.env.DATABASE_SUBSCRIBERS
      ? process.env.DATABASE_SUBSCRIBERS.split(',')
      : [];
    // Only set namingStrategy if it's a valid object, otherwise leave undefined
    this.namingStrategy = process.env.DATABASE_NAMING_STRATEGY
      ? { strategy: process.env.DATABASE_NAMING_STRATEGY }
      : undefined;
    this.metadataTableName = process.env.DATABASE_METADATA_TABLE_NAME;
    // Only set query cache if duration is provided
    if (process.env.DATABASE_QUERY_CACHE_DURATION) {
      this.queryCache = {
        duration: Number(process.env.DATABASE_QUERY_CACHE_DURATION),
        type:
          (process.env.DATABASE_QUERY_CACHE_TYPE as
            | 'database'
            | 'redis'
            | 'memory') || 'memory',
      };
    }
    this.extra = process.env.DATABASE_EXTRA;
  }

  getDatabaseConfig(): Record<string, IDatabaseConfig> {
    return {
      [NamespacedConfigTokens.DATABASE]: {
        host: this.host,
        port: this.port,
        username: this.username,
        password: this.password,
        database: this.database,
        synchronize: this.synchronize,
        logging: this.logging,
        entities: this.entities,
        migrations: this.migrations,
        poolSize: this.poolSize,
        maxConnections: this.maxConnections,
        minConnections: this.minConnections,
        acquireTimeout: this.acquireTimeout,
        idleTimeout: this.idleTimeout,
        ssl: JSON.parse(this.ssl as string),
        connectTimeout: this.connectTimeout,
        queryTimeout: this.queryTimeout,
        charset: this.charset,
        timezone: this.timezone,
        collation: this.collation,
        replication: this.replication,
        cache: this.cache,
        migrationsRun: this.migrationsRun,
        migrationsTableName: this.migrationsTableName,
        subscribers: this.subscribers,
        namingStrategy: this.namingStrategy,
        metadataTableName: this.metadataTableName,
        queryCache: this.queryCache,
        extra: this.extra,
      },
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
