import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { Book, BookStatus } from '../books/entities/book.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Loan } from './entities/loan.entity.js';

const LOAN_DURATION_DAYS = 14;

@Injectable()
export class LoansService {
  constructor(private dataSource: DataSource) {}

  create(userId: string, bookId: number) {
    return this.dataSource.transaction(async (manager) => {
      const book = await manager.findOne(Book, {
        where: { id: bookId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!book) throw new NotFoundException('Livre introuvable');
      if (book.stock < 1 || book.status !== BookStatus.AVAILABLE) {
        throw new ConflictException('Livre indisponible');
      }
      const active = await manager.findOne(Loan, {
        where: {
          book: { id: bookId },
          user: { id: userId },
          returnedAt: IsNull(),
        },
      });
      if (active) throw new ConflictException('Livre deja emprunte');

      book.stock -= 1;
      if (book.stock === 0) book.status = BookStatus.UNAVAILABLE;
      await manager.save(book);

      const borrowedAt = new Date();
      const dueDate = new Date(
        borrowedAt.getTime() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000,
      );
      const loan = await manager.save(
        manager.create(Loan, {
          book: { id: bookId } as Book,
          user: { id: userId } as User,
          borrowedAt,
          dueDate,
          returnedAt: null,
        }),
      );
      return {
        id: loan.id,
        bookId,
        userId,
        borrowedAt: loan.borrowedAt,
        dueDate: loan.dueDate,
        returnedAt: loan.returnedAt,
      };
    });
  }
}
