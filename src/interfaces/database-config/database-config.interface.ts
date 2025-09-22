export type LogLevel =
  | 'query'
  | 'migration'
  | 'info'
  | 'warn'
  | 'info'
  | 'schema'
  | 'error'
  | 'log';

export interface IDatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize?: boolean;
  logging?: boolean | 'all' | LogLevel[];
  entities?: string[];
  migrations?: string[];
  // Connection pool settings
  poolSize?: number;
  maxConnections?: number;
  minConnections?: number;
  acquireTimeout?: number;
  idleTimeout?: number;
  // SSL configuration
  ssl?:
    | boolean
    | {
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      };
  // Timeout settings
  connectTimeout?: number;
  queryTimeout?: number;
  // Additional database options
  charset?: string;
  timezone?: string;
  collation?: string;
  // Replication settings
  replication?: {
    master: {
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
    };
    slaves: Array<{
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
    }>;
  };
  // Cache settings
  cache?: {
    duration: number;
    type: 'redis' | 'memory' | 'database';
    options?: any;
  };
  // Migration settings
  migrationsRun?: boolean;
  migrationsTableName?: string;
  // Subscriber settings
  subscribers?: string[];
  // Naming strategy
  namingStrategy?: any;
  // Entity metadata
  metadataTableName?: string;
  // Query cache
  queryCache?: {
    duration: number;
    type: 'redis' | 'memory' | 'database';
  };
  // Extra options
  extra?: any;
}

export interface IDatabaseValidationSchema {
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_USERNAME: string;
  DATABASE_PASSWORD: string;
  DATABASE_NAME: string;
  DATABASE_SYNCHRONIZE?: boolean;
  DATABASE_LOGGING?: boolean;
  // Connection pool settings
  DATABASE_POOL_SIZE?: number;
  DATABASE_MAX_CONNECTIONS?: number;
  DATABASE_MIN_CONNECTIONS?: number;
  DATABASE_ACQUIRE_TIMEOUT?: number;
  DATABASE_IDLE_TIMEOUT?: number;
  // SSL configuration
  DATABASE_SSL?: boolean | string;
  DATABASE_SSL_CA?: string;
  DATABASE_SSL_CERT?: string;
  DATABASE_SSL_KEY?: string;
  DATABASE_SSL_REJECT_UNAUTHORIZED?: boolean;
  // Timeout settings
  DATABASE_CONNECT_TIMEOUT?: number;
  DATABASE_QUERY_TIMEOUT?: number;
  // Additional database options
  DATABASE_CHARSET?: string;
  DATABASE_TIMEZONE?: string;
  DATABASE_COLLATION?: string;
  // Replication settings
  DATABASE_REPLICATION_MASTER_HOST?: string;
  DATABASE_REPLICATION_MASTER_PORT?: number;
  DATABASE_REPLICATION_MASTER_USERNAME?: string;
  DATABASE_REPLICATION_MASTER_PASSWORD?: string;
  DATABASE_REPLICATION_MASTER_DATABASE?: string;
  DATABASE_REPLICATION_SLAVES?: string;
  // Cache settings
  DATABASE_CACHE_DURATION?: number;
  DATABASE_CACHE_TYPE?: 'redis' | 'memory' | 'database';
  DATABASE_CACHE_OPTIONS?: string;
  // Migration settings
  DATABASE_MIGRATIONS_RUN?: boolean;
  DATABASE_MIGRATIONS_TABLE_NAME?: string;
  // Naming strategy
  DATABASE_NAMING_STRATEGY?: string;
  // Entity metadata
  DATABASE_METADATA_TABLE_NAME?: string;
  // Query cache
  DATABASE_QUERY_CACHE_DURATION?: number;
  DATABASE_QUERY_CACHE_TYPE?: 'redis' | 'memory' | 'database';
  // Extra options
  DATABASE_EXTRA?: string;
}

export interface IDatabaseConfigService<T extends IDatabaseConfig> {
  getHost(): T['host'];
  getPort(): T['port'];
  getUsername(): T['username'];
  getPassword(): T['password'];
  getDatabase(): T['database'];
  getSynchronize?(): T['synchronize'];
  getLogging?(): T['logging'];
  getEntities?(): T['entities'];
  getMigrations?(): T['migrations'];
  getPoolSize?(): T['poolSize'];
  getMaxConnections?(): T['maxConnections'];
  getMinConnections?(): T['minConnections'];
  getAcquireTimeout?(): T['acquireTimeout'];
  getIdleTimeout?(): T['idleTimeout'];
  getSsl?():
    | boolean
    | {
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      };
  getConnectTimeout?(): T['connectTimeout'];
  getQueryTimeout?(): T['queryTimeout'];
  getCharset?(): T['charset'];
  getTimezone?(): T['timezone'];
  getCollation?(): T['collation'];
  getReplication?(): {
    master: {
      host: T['replication']['master']['host'];
      port: T['replication']['master']['port'];
      username: T['replication']['master']['username'];
      password: T['replication']['master']['password'];
      database: T['replication']['master']['database'];
    };
    slaves: Array<{
      host: T['replication']['slaves'][number]['host'];
      port: T['replication']['slaves'][number]['port'];
      username: T['replication']['slaves'][number]['username'];
      password: T['replication']['slaves'][number]['password'];
      database: T['replication']['slaves'][number]['database'];
    }>;
  };
  getCache?(): {
    duration: T['cache']['duration'];
    type: T['cache']['type'];
    options?: T['cache']['options'];
  };
  getMigrationsRun?(): T['migrationsRun'];
  getMigrationsTableName?(): T['migrationsTableName'];
  getSubscribers?(): T['subscribers'];
  getNamingStrategy?(): T['namingStrategy'];
  getMetadataTableName?(): T['metadataTableName'];
  getQueryCache?(): {
    duration: T['queryCache']['duration'];
    type: T['queryCache']['type'];
  };
  getExtra?(): T['extra'];
}
