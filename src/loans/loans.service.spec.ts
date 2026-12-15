import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { LoansService } from './loans.service.js';
import { BookStatus } from '../books/entities/book.entity.js';

describe('LoansService', () => {
  let service: LoansService;
  const manager = {
    findOne: vi.fn(),
    save: vi.fn(),
    create: vi.fn((_e: unknown, x: unknown) => x),
  };
  const dataSource = {
    transaction: vi.fn((cb: (m: typeof manager) => unknown) => cb(manager)),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const mod = await Test.createTestingModule({
      providers: [LoansService, { provide: DataSource, useValue: dataSource }],
    }).compile();
    service = mod.get(LoansService);
  });

  it('throws when the book does not exist', async () => {
    manager.findOne.mockResolvedValueOnce(null);
    await expect(service.create('u1', 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('throws when the book is out of stock', async () => {
    manager.findOne.mockResolvedValueOnce({
      id: 1,
      stock: 0,
      status: BookStatus.UNAVAILABLE,
    });
    await expect(service.create('u1', 1)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('throws when the user already has the book', async () => {
    manager.findOne
      .mockResolvedValueOnce({ id: 1, stock: 2, status: BookStatus.AVAILABLE })
      .mockResolvedValueOnce({ id: 9 });
    await expect(service.create('u1', 1)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('creates a loan and marks the last copy unavailable', async () => {
    const book = { id: 1, stock: 1, status: BookStatus.AVAILABLE };
    manager.findOne.mockResolvedValueOnce(book).mockResolvedValueOnce(null);
    manager.save.mockImplementation((x: object) =>
      Promise.resolve({ id: 5, ...x }),
    );
    const loan = await service.create('u1', 1);
    expect(book.stock).toBe(0);
    expect(book.status).toBe(BookStatus.UNAVAILABLE);
    expect(loan).toMatchObject({ id: 5, bookId: 1, userId: 'u1' });
    expect(loan.dueDate.getTime() - loan.borrowedAt.getTime()).toBe(
      14 * 24 * 60 * 60 * 1000,
    );
  });
});
