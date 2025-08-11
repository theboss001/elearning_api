import { IDatabaseConfig } from '@interfaces/database-config';
import { plainToInstance } from 'class-transformer';
import {
  IsString,
  IsNumber,
  Max,
  Min,
  validateSync,
  IsBoolean,
  IsArray,
  IsObject,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

class DatabaseConfigVariables implements IDatabaseConfig {
  @IsString()
  @IsNotEmpty()
  host: string;

  @IsNumber()
  @Min(1)
  @Max(65535)
  port: number;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsNotEmpty()
  database: string;

  @IsBoolean()
  @IsOptional()
  synchronize?: boolean;

  @IsBoolean()
  @IsOptional()
  logging?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  entities?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  migrations?: string[];

  @IsNumber()
  @IsOptional()
  poolSize?: number;

  @IsNumber()
  @IsOptional()
  maxConnections?: number;

  @IsNumber()
  @IsOptional()
  minConnections?: number;

  @IsNumber()
  @IsOptional()
  acquireTimeout?: number;

  @IsNumber()
  @IsOptional()
  idleTimeout?: number;

  @IsOptional()
  ssl?:
    | boolean
    | {
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      };

  @IsNumber()
  @IsOptional()
  connectTimeout?: number;

  @IsNumber()
  @IsOptional()
  queryTimeout?: number;

  @IsString()
  @IsOptional()
  charset?: string;

  @IsString()
  @IsOptional()
  timezone?: string;

  @IsString()
  @IsOptional()
  collation?: string;

  @IsObject()
  @IsOptional()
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

  @IsOptional()
  @IsObject()
  cache?: {
    duration: number;
    type: 'redis' | 'memory' | 'database';
    options?: any;
  };

  @IsBoolean()
  @IsOptional()
  migrationsRun?: boolean;

  @IsString()
  @IsOptional()
  migrationsTableName?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  subscribers?: string[];

  @IsObject()
  @IsOptional()
  namingStrategy?: any;

  @IsString()
  @IsOptional()
  metadataTableName?: string;

  @IsObject()
  @IsOptional()
  queryCache?: { duration: number; type: 'redis' | 'memory' | 'database' };

  @IsOptional()
  extra?: any;
}

export function validateDatabase(
  config: Record<string, unknown>,
): IDatabaseConfig {
  const validatedConfig = plainToInstance(DatabaseConfigVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: true,
  });
  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig as unknown as IDatabaseConfig;
}
