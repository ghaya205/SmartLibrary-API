import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  QueryFailedError,
  Not,
  IsNull,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  MoreThanOrEqual,
  Between,
  Like,
  In,
  Equal,
} from 'typeorm';
import { Book } from './entities/book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { SearchBookDto } from './dto/search-book.dto.js';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly repository: Repository<Book>,
  ) {}

  async create(dto: CreateBookDto) {
    try {
      return await this.repository.save(this.repository.create(dto));
    } catch (e) {
      if (
        e instanceof QueryFailedError &&
        (e.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException('ISBN deja utilise');
      }
      throw e;
    }
  }

  findAll() {
    return this.repository.find();
  }

  async findOne(id: number) {
    const book = await this.repository.findOneBy({ id });
    if (!book) throw new NotFoundException('Livre introuvable');
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);
    const book = await this.repository.preload({ ...dto, id });
    if (!book) throw new NotFoundException();
    return this.repository.save(book);
  }

  async remove(id: number) {
    return this.repository.remove(await this.findOne(id));
  }

  // --- Step 14: trash (soft delete) ---
  async softDelete(id: number) {
    await this.findOne(id);
    return this.repository.softDelete(id);
  }

  trash() {
    return this.repository.find({
      withDeleted: true,
      where: { deletedAt: Not(IsNull()) },
    });
  }

  async restore(id: number) {
    const book = await this.repository.findOne({
      where: { id },
      withDeleted: true,
    });
    if (!book) throw new NotFoundException();
    return this.repository.recover(book);
  }

  // --- Step 15: Repository methods ---
  priceBelow60() {
    return this.repository.findBy({ price: LessThan(60) });
  }

  priceAtMost65() {
    return this.repository.findBy({ price: LessThanOrEqual(65) });
  }

  priceAbove80() {
    return this.repository.findBy({ price: MoreThan(80) });
  }

  stockAtLeast5() {
    return this.repository.findBy({ stock: MoreThanOrEqual(5) });
  }

  priceBetween50And100() {
    return this.repository.findBy({ price: Between(50, 100) });
  }

  titleContainsNest() {
    return this.repository.findBy({ title: Like('%Nest%') });
  }

  year2020Or2024() {
    return this.repository.findBy({ year: In([2020, 2024]) });
  }

  yearNot2020() {
    return this.repository.findBy({ year: Not(2020) });
  }

  outOfStock() {
    return this.repository.findBy({ stock: Equal(0) });
  }

  withoutDescription() {
    return this.repository.findBy({ description: IsNull() });
  }

  async countInStock() {
    return {
      count: await this.repository.count({ where: { stock: MoreThan(0) } }),
    };
  }

  sample() {
    return this.repository.find({
      select: { id: true, title: true, price: true },
      where: [{ year: 2020 }, { year: 2024 }],
      order: { price: 'ASC' },
      skip: 0,
      take: 5,
    });
  }

  updatePrice(id: number, price: number) {
    return this.repository.update(id, { price });
  }

  hardDelete(id: number) {
    return this.repository.delete(id);
  }

  saveMany(dtos: CreateBookDto[]) {
    return this.repository.save(this.repository.create(dtos));
  }

  // --- Step 16: pagination with QueryBuilder ---
  async search(dto: SearchBookDto) {
    const qb = this.repository.createQueryBuilder('book');
    if (dto.search) {
      qb.where('book.title LIKE :title', { title: `%${dto.search}%` });
    }
    const [data, total] = await qb
      .orderBy('book.price', 'ASC')
      .addOrderBy('book.id', 'ASC')
      .skip((dto.page - 1) * dto.limit)
      .take(dto.limit)
      .getManyAndCount();
    return {
      data,
      total,
      page: dto.page,
      limit: dto.limit,
      totalPages: Math.ceil(total / dto.limit),
    };
  }
}
