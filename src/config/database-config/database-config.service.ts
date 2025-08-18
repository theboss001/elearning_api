import { Injectable } from '@nestjs/common';
import {
  IDatabaseConfig,
  IDatabaseConfigService,
  IDatabaseValidationSchema,
} from '@interfaces/database-config';
import { ConfigService } from '@nestjs/config';

export interface CompositeConfigServiceSchema
  extends IDatabaseValidationSchema {}

@Injectable()
export class DatabaseConfigService
  implements IDatabaseConfigService<IDatabaseConfig>
{
  private readonly slaves: Array<{
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
  }> = [];

  private readonly subscribers: Array<{
    name: string;
    path: string;
  }> = [];

  constructor(
    private readonly configService: ConfigService<CompositeConfigServiceSchema>,
  ) {}

  getHost(): string {
    return this.configService.get<string>(`database.host`, {
      infer: true,
    });
  }

  getPort(): number {
    return this.configService.get<number>(`database.port`, {
      infer: true,
    });
  }

  getUsername(): string {
    return this.configService.get<string>(`database.username`, {
      infer: true,
    });
  }

  getPassword(): string {
    return this.configService.get<string>(`database.password`, {
      infer: true,
    });
  }

  getDatabase(): string {
    return this.configService.get<string>(`database.database`, {
      infer: true,
    });
  }

  getSynchronize?(): boolean {
    return this.configService.get<boolean>(`database.synchronize`, {
      infer: true,
    });
  }

  getLogging?(): boolean {
    return this.configService.get<boolean>(`database.logging`, {
      infer: true,
    });
  }

  getPoolSize?(): number {
    return this.configService.get<number>(`database.poolSize`, {
      infer: true,
    });
  }

  getMaxConnections?(): number {
    return this.configService.get<number>(`database.maxConnections`, {
      infer: true,
    });
  }

  getMinConnections?(): number {
    return this.configService.get<number>(`database.minConnections`, {
      infer: true,
    });
  }

  getAcquireTimeout?(): number {
    return this.configService.get<number>(`database.acquireTimeout`, {
      infer: true,
    });
  }

  getIdleTimeout?(): number {
    return this.configService.get<number>(`database.idleTimeout`, {
      infer: true,
    });
  }

  getSsl?():
    | boolean
    | {
        rejectUnauthorized?: boolean;
        ca?: string;
        cert?: string;
        key?: string;
      } {
    return {
      rejectUnauthorized: this.configService.get<boolean>(
        `database.ssl.rejectUnauthorized`,
        {
          infer: true,
        },
      ),
      ca: this.configService.get<string>(`database.ssl.ca`, {
        infer: true,
      }),
      cert: this.configService.get<string>(`database.ssl.cert`, {
        infer: true,
      }),
      key: this.configService.get<string>(`database.ssl.key`, {
        infer: true,
      }),
    };
  }

  getConnectTimeout?(): number {
    return this.configService.get<number>(`database.connectTimeout`, {
      infer: true,
    });
  }

  getQueryTimeout?(): number {
    return this.configService.get<number>(`database.queryTimeout`, {
      infer: true,
    });
  }

  getCharset?(): string {
    return this.configService.get<string>(`database.charset`, {
      infer: true,
    });
  }

  getTimezone?(): string {
    return this.configService.get<string>(`database.timezone`, {
      infer: true,
    });
  }

  getCollation?(): string {
    return this.configService.get<string>(`database.collation`, {
      infer: true,
    });
  }

  getReplication?(): {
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
  } {
    return {
      master: {
        host: this.configService.get<string>(
          `database.replication.master.host`,
          {
            infer: true,
          },
        ),
        port: this.configService.get<number>(
          `database.replication.master.port`,
          {
            infer: true,
          },
        ),
        username: this.configService.get<string>(
          `database.replication.master.username`,
          {
            infer: true,
          },
        ),
        password: this.configService.get<string>(
          `database.replication.master.password`,
          {
            infer: true,
          },
        ),
        database: this.configService.get<string>(
          `database.replication.master.database`,
          {
            infer: true,
          },
        ),
      },
      slaves: [...this.slaves],
    };
  }
  getCache?(): {
    duration: number;
    type: 'database' | 'redis' | 'memory';
    options?: any;
  } {
    return this.configService.get<{
      duration: number;
      type: 'database' | 'redis' | 'memory';
      options?: any;
    }>(`database.cache`, {
      infer: true,
    });
  }
  getMigrationsRun?(): boolean {
    return this.configService.get<boolean>(`database.migrationsRun`, {
      infer: true,
    });
  }
  getMigrationsTableName?(): string {
    return this.configService.get<string>(`database.migrationsTableName`, {
      infer: true,
    });
  }
  getSubscribers?(): string[] {
    return this.subscribers.map((subscriber) => subscriber.path);
  }
  getNamingStrategy?() {
    return this.configService.get<string>(`database.namingStrategy`, {
      infer: true,
    });
  }
  getMetadataTableName?(): string {
    return this.configService.get<string>(`database.metadataTableName`, {
      infer: true,
    });
  }
  getQueryCache?(): {
    duration: number;
    type: 'database' | 'redis' | 'memory';
  } {
    return this.configService.get<{
      duration: number;
      type: 'database' | 'redis' | 'memory';
    }>(`database.queryCache`, {
      infer: true,
    });
  }
  getExtra?() {
    return this.configService.get<string>(`database.extra`, {
      infer: true,
    });
  }

  registerSlave(slave: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
  }) {
    this.slaves.push(slave);
  }

  registerSubscriber(subscriber: { name: string; path: string }) {
    this.subscribers.push(subscriber);
  }
}
