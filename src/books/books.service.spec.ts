import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { BooksService } from './books.service.js';
import { Book } from './entities/book.entity.js';

describe('BooksService', () => {
  let service: BooksService;
  const repo = {
    create: vi.fn((x) => x),
    save: vi.fn(),
    find: vi.fn(),
    findOneBy: vi.fn(),
    preload: vi.fn(),
    remove: vi.fn(),
    softDelete: vi.fn(),
    recover: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    findBy: vi.fn(),
    createQueryBuilder: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const mod = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: getRepositoryToken(Book), useValue: repo },
      ],
    }).compile();
    service = mod.get(BooksService);
  });

  const dto = {
    title: 'Clean Code',
    isbn: 'TEST-001',
    price: 85,
    stock: 10,
    year: 2008,
  };

  it('creates a book', async () => {
    repo.save.mockResolvedValue({ id: 1, ...dto });
    await expect(service.create(dto)).resolves.toMatchObject({ id: 1 });
  });

  it('maps duplicate ISBN to 409', async () => {
    const err = new QueryFailedError('q', [], {
      code: 'ER_DUP_ENTRY',
    } as never);
    repo.save.mockRejectedValue(err);
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('findOne throws 404 when missing', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(9999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates an existing book', async () => {
    repo.findOneBy.mockResolvedValue({ id: 1 });
    repo.preload.mockResolvedValue({ id: 1, price: 50 });
    repo.save.mockResolvedValue({ id: 1, price: 50 });
    await expect(service.update(1, { price: 50 })).resolves.toEqual({
      id: 1,
      price: 50,
    });
  });

  it('removes an existing book', async () => {
    repo.findOneBy.mockResolvedValue({ id: 1 });
    repo.remove.mockResolvedValue({ id: 1 });
    await service.remove(1);
    expect(repo.remove).toHaveBeenCalledWith({ id: 1 });
  });

  it('softDelete checks existence then soft-deletes', async () => {
    repo.findOneBy.mockResolvedValue({ id: 1 });
    repo.softDelete.mockResolvedValue({ affected: 1 });
    await expect(service.softDelete(1)).resolves.toEqual({ affected: 1 });
    expect(repo.softDelete).toHaveBeenCalledWith(1);
  });

  it('restore throws 404 when the book does not exist', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.restore(5)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('restore recovers a trashed book', async () => {
    repo.findOne.mockResolvedValue({ id: 5 });
    repo.recover.mockResolvedValue({ id: 5, deletedAt: null });
    await service.restore(5);
    expect(repo.recover).toHaveBeenCalledWith({ id: 5 });
  });

  it('search paginates and computes totalPages', async () => {
    const qb = {
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[{ id: 1 }], 11]),
    };
    repo.createQueryBuilder.mockReturnValue(qb);
    const res = await service.search({ page: 2, limit: 5, search: 'Nest' });
    expect(qb.where).toHaveBeenCalled();
    expect(qb.skip).toHaveBeenCalledWith(5);
    expect(qb.take).toHaveBeenCalledWith(5);
    expect(res).toMatchObject({ total: 11, page: 2, limit: 5, totalPages: 3 });
  });

  it('search without a term skips the WHERE clause', async () => {
    const qb = {
      where: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };
    repo.createQueryBuilder.mockReturnValue(qb);
    await service.search({ page: 1, limit: 5 });
    expect(qb.where).not.toHaveBeenCalled();
  });
});
