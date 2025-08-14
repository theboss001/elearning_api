import { Injectable } from '@nestjs/common';
import {
  IDatabaseConfig,
  IDatabaseConfigService,
  IDatabaseValidationSchema,
} from '@interfaces/database-config';
import { ConfigService } from '@nestjs/config';
import { NamespacedConfigTokens } from '@enums/tokens/namespaced-config.tokens';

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
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.host`,
      {
        infer: true,
      },
    );
  }

  getPort(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.port`,
      {
        infer: true,
      },
    );
  }

  getUsername(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.username`,
      {
        infer: true,
      },
    );
  }

  getPassword(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.password`,
      {
        infer: true,
      },
    );
  }

  getDatabase(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.database`,
      {
        infer: true,
      },
    );
  }

  getSynchronize?(): boolean {
    return this.configService.get<boolean>(
      `${NamespacedConfigTokens.DATABASE}.synchronize`,
      {
        infer: true,
      },
    );
  }

  getLogging?(): boolean {
    return this.configService.get<boolean>(
      `${NamespacedConfigTokens.DATABASE}.logging`,
      {
        infer: true,
      },
    );
  }

  getPoolSize?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.poolSize`,
      {
        infer: true,
      },
    );
  }

  getMaxConnections?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.maxConnections`,
      {
        infer: true,
      },
    );
  }

  getMinConnections?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.minConnections`,
      {
        infer: true,
      },
    );
  }

  getAcquireTimeout?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.acquireTimeout`,
      {
        infer: true,
      },
    );
  }

  getIdleTimeout?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.idleTimeout`,
      {
        infer: true,
      },
    );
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
        `${NamespacedConfigTokens.DATABASE}.ssl.rejectUnauthorized`,
        {
          infer: true,
        },
      ),
      ca: this.configService.get<string>(
        `${NamespacedConfigTokens.DATABASE}.ssl.ca`,
        {
          infer: true,
        },
      ),
      cert: this.configService.get<string>(
        `${NamespacedConfigTokens.DATABASE}.ssl.cert`,
        {
          infer: true,
        },
      ),
      key: this.configService.get<string>(
        `${NamespacedConfigTokens.DATABASE}.ssl.key`,
        {
          infer: true,
        },
      ),
    };
  }

  getConnectTimeout?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.connectTimeout`,
      {
        infer: true,
      },
    );
  }

  getQueryTimeout?(): number {
    return this.configService.get<number>(
      `${NamespacedConfigTokens.DATABASE}.queryTimeout`,
      {
        infer: true,
      },
    );
  }

  getCharset?(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.charset`,
      {
        infer: true,
      },
    );
  }

  getTimezone?(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.timezone`,
      {
        infer: true,
      },
    );
  }

  getCollation?(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.collation`,
      {
        infer: true,
      },
    );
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
          `${NamespacedConfigTokens.DATABASE}.replication.master.host`,
          {
            infer: true,
          },
        ),
        port: this.configService.get<number>(
          `${NamespacedConfigTokens.DATABASE}.replication.master.port`,
          {
            infer: true,
          },
        ),
        username: this.configService.get<string>(
          `${NamespacedConfigTokens.DATABASE}.replication.master.username`,
          {
            infer: true,
          },
        ),
        password: this.configService.get<string>(
          `${NamespacedConfigTokens.DATABASE}.replication.master.password`,
          {
            infer: true,
          },
        ),
        database: this.configService.get<string>(
          `${NamespacedConfigTokens.DATABASE}.replication.master.database`,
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
    }>(`${NamespacedConfigTokens.DATABASE}.cache`, {
      infer: true,
    });
  }
  getMigrationsRun?(): boolean {
    return this.configService.get<boolean>(
      `${NamespacedConfigTokens.DATABASE}.migrationsRun`,
      {
        infer: true,
      },
    );
  }
  getMigrationsTableName?(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.migrationsTableName`,
      {
        infer: true,
      },
    );
  }
  getSubscribers?(): string[] {
    return this.subscribers.map((subscriber) => subscriber.path);
  }
  getNamingStrategy?() {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.namingStrategy`,
      {
        infer: true,
      },
    );
  }
  getMetadataTableName?(): string {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.metadataTableName`,
      {
        infer: true,
      },
    );
  }
  getQueryCache?(): {
    duration: number;
    type: 'database' | 'redis' | 'memory';
  } {
    return this.configService.get<{
      duration: number;
      type: 'database' | 'redis' | 'memory';
    }>(`${NamespacedConfigTokens.DATABASE}.queryCache`, {
      infer: true,
    });
  }
  getExtra?() {
    return this.configService.get<string>(
      `${NamespacedConfigTokens.DATABASE}.extra`,
      {
        infer: true,
      },
    );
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
