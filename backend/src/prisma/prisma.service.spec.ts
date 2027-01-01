import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockConnect = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
const mockQuery = vi.fn<() => Promise<unknown[]>>().mockResolvedValue([{ ok: 1 }]);
const mockClose = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
const mockBuild = vi.fn(() => ({ kind: 'mock-plan' }));
const mockReturnsRow = vi.fn(() => ({ build: mockBuild }));
const mockRawSql = vi.fn(() => ({ returnsRow: mockReturnsRow }));

const mockClient = {
  orm: {},
  sql: {},
  raw: { sql: mockRawSql },
  connect: mockConnect,
  query: mockQuery,
  close: mockClose,
};

const mockPostgres = vi.fn(() => mockClient);

vi.mock('@prisma/orm-postgres/runtime', () => ({
  default: mockPostgres,
}));

vi.mock('./db.js', () => ({
  contract: { mock: true },
}));

const { PrismaService } = await import('./prisma.service.js');

describe('PrismaService', () => {
  const originalDatabaseUrl = process.env['DATABASE_URL'];

  beforeEach(() => {
    vi.clearAllMocks();
    process.env['DATABASE_URL'] = 'postgresql://user:pass@localhost:5432/test_db';
  });

  afterEach(() => {
    if (originalDatabaseUrl === undefined) {
      delete process.env['DATABASE_URL'];
    } else {
      process.env['DATABASE_URL'] = originalDatabaseUrl;
    }
  });

  it('throws if DATABASE_URL is not set', () => {
    delete process.env['DATABASE_URL'];
    expect(() => new PrismaService()).toThrow(
      'DATABASE_URL environment variable is not set',
    );
  });

  it('creates a postgres client with the emitted contract and DATABASE_URL', () => {
    const service = new PrismaService();

    expect(mockPostgres).toHaveBeenCalledWith({
      contract: { mock: true },
      url: 'postgresql://user:pass@localhost:5432/test_db',
    });
    expect(service.client).toBe(mockClient);
    expect(service.orm).toBe(mockClient.orm);
    expect(service.sql).toBe(mockClient.sql);
    expect(service.raw).toBe(mockClient.raw);
  });

  it('connects and verifies connectivity on module init', async () => {
    const service = new PrismaService();
    await service.onModuleInit();

    expect(mockConnect).toHaveBeenCalledTimes(1);
    expect(mockRawSql).toHaveBeenCalledTimes(1);
    expect(mockReturnsRow).toHaveBeenCalledWith({ ok: 'pg/int4@1' });
    expect(mockBuild).toHaveBeenCalledTimes(1);
    expect(mockQuery).toHaveBeenCalledWith({ kind: 'mock-plan' });
  });

  it('closes the client on module destroy', async () => {
    const service = new PrismaService();
    await service.onModuleDestroy();

    expect(mockClose).toHaveBeenCalledTimes(1);
  });
});
