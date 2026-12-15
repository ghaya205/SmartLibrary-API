import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './entities/book.entity.js';
import { BookTranslation } from './entities/book-translation.entity.js';
import { BooksService } from './books.service.js';
import { BooksController } from './books.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Book, BookTranslation])],
  providers: [BooksService],
  controllers: [BooksController],
  exports: [BooksService],
})
export class BooksModule {}
