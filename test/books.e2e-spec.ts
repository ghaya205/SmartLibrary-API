import { Test } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { BooksModule } from '../src/books/books.module.js';
import { Book } from '../src/books/entities/book.entity.js';
import { BookTranslation } from '../src/books/entities/book-translation.entity.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import {
  LoggingInterceptor,
  ResponseInterceptor,
} from '../src/common/interceptors/http.interceptor.js';

describe('Books HTTP layer (e2e, repository mocked)', () => {
  let app: INestApplication;
  const repo = {
    create: vi.fn((x) => x),
    save: vi.fn(async (x) => ({ id: 1, ...x })),
    find: vi.fn(async () => []),
    findOneBy: vi.fn(async () => null),
    preload: vi.fn(),
    remove: vi.fn(),
    softDelete: vi.fn(async () => ({ affected: 1 })),
    createQueryBuilder: vi.fn(),
  };

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [BooksModule] })
      .overrideProvider(getRepositoryToken(Book))
      .useValue(repo)
      .overrideProvider(getRepositoryToken(BookTranslation))
      .useValue({})
      .compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(
      new LoggingInterceptor(),
      new ResponseInterceptor(),
    );
    await app.init();
  });

  afterAll(() => app.close());

  const body = {
    title: 'Clean Code',
    isbn: 'TEST-001',
    price: 85,
    stock: 10,
    year: 2008,
  };

  it('POST creates (201) wrapped in success/data', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/books')
      .send(body)
      .expect(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isbn).toBe('TEST-001');
  });

  it('POST negative price -> 400', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/books')
      .send({ ...body, price: -1 })
      .expect(400);
  });

  it('POST unknown field is rejected (forbidNonWhitelisted)', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/books')
      .send({ ...body, foo: 'bar' })
      .expect(400);
  });

  it('GET unknown id -> 404 in the centralized error format', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/books/9999')
      .expect(404);
    expect(res.body).toMatchObject({
      success: false,
      statusCode: 404,
      path: '/api/v1/books/9999',
    });
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /trash is not captured by :id', async () => {
    repo.find.mockResolvedValueOnce([{ id: 3 }] as never);
    const res = await request(app.getHttpServer())
      .get('/api/v1/books/trash')
      .expect(200);
    expect(res.body).toEqual({ success: true, data: [{ id: 3 }] });
  });

  it('GET /search is routed to the paginated search (not :id)', async () => {
    const qb = {
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };
    repo.createQueryBuilder.mockReturnValue(qb as never);
    const res = await request(app.getHttpServer())
      .get('/api/v1/books/search?page=1&limit=5')
      .expect(200);
    expect(res.body.data).toMatchObject({ page: 1, limit: 5, total: 0 });
  });

  it('GET /api/v2/books uses the paginated search', async () => {
    const qb = {
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };
    repo.createQueryBuilder.mockReturnValue(qb as never);
    const res = await request(app.getHttpServer())
      .get('/api/v2/books?limit=2')
      .expect(200);
    expect(res.body.data.limit).toBe(2);
  });

  it('search rejects limit above 100', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/books/search?limit=500')
      .expect(400);
  });

  it('DELETE /:id/soft soft-deletes', async () => {
    repo.findOneBy.mockResolvedValueOnce({ id: 1 } as never);
    await request(app.getHttpServer())
      .delete('/api/v1/books/1/soft')
      .expect(200);
    expect(repo.softDelete).toHaveBeenCalledWith(1);
  });
});
