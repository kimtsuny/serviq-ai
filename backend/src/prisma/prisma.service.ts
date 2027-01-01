import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import postgres, { type PostgresClient } from '@prisma/orm-postgres/runtime';
import type { Contract } from './contract.d.js';
import { contract } from './db.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  readonly client: PostgresClient<Contract>;

  constructor() {
    const url = process.env['DATABASE_URL'];
    if (!url) {
      throw new Error('DATABASE_URL environment variable is not set');
    }

    this.client = postgres({
      contract,
      url,
    });
  }

  get orm(): PostgresClient<Contract>['orm'] {
    return this.client.orm;
  }

  get sql(): PostgresClient<Contract>['sql'] {
    return this.client.sql;
  }

  get raw(): PostgresClient<Contract>['raw'] {
    return this.client.raw;
  }

  async onModuleInit(): Promise<void> {
    await this.client.connect();
    await this.client.query(
      this.client.raw.sql`SELECT 1 AS ok`.returnsRow({ ok: 'pg/int4@1' }).build(),
    );
    this.logger.log('Connected to PostgreSQL via Prisma 8');
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.close();
    this.logger.log('Disconnected from PostgreSQL');
  }
}
