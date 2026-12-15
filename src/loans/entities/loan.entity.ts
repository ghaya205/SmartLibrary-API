import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { Book } from '../../books/entities/book.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('loans')
export class Loan {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Book, { nullable: false, onDelete: 'RESTRICT' })
  book: Relation<Book>;
  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  user: Relation<User>;
  @Column({ type: 'datetime' }) borrowedAt: Date;
  @Column({ type: 'datetime' }) dueDate: Date;
  @Column({ type: 'datetime', nullable: true }) returnedAt: Date | null;
}
