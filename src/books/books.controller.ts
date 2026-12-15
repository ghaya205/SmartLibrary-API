import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Version,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { SearchBookDto } from './dto/search-book.dto.js';
import { UpdatePriceDto } from './dto/update-price.dto.js';

@ApiTags('Books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @ApiOperation({ summary: 'Creer un livre' })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 409 })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @Get()
  @Version('2')
  findAllV2(@Query() dto: SearchBookDto) {
    return this.booksService.search(dto);
  }

  // Static GET routes must stay declared before GET :id.
  @Get('trash')
  trash() {
    return this.booksService.trash();
  }

  @Get('search')
  search(@Query() dto: SearchBookDto) {
    return this.booksService.search(dto);
  }

  @Get('queries/price-below-60')
  priceBelow60() {
    return this.booksService.priceBelow60();
  }

  @Get('queries/price-at-most-65')
  priceAtMost65() {
    return this.booksService.priceAtMost65();
  }

  @Get('queries/price-above-80')
  priceAbove80() {
    return this.booksService.priceAbove80();
  }

  @Get('queries/stock-at-least-5')
  stockAtLeast5() {
    return this.booksService.stockAtLeast5();
  }

  @Get('queries/price-between-50-100')
  priceBetween50And100() {
    return this.booksService.priceBetween50And100();
  }

  @Get('queries/title-contains-nest')
  titleContainsNest() {
    return this.booksService.titleContainsNest();
  }

  @Get('queries/year-2020-or-2024')
  year2020Or2024() {
    return this.booksService.year2020Or2024();
  }

  @Get('queries/year-not-2020')
  yearNot2020() {
    return this.booksService.yearNot2020();
  }

  @Get('queries/out-of-stock')
  outOfStock() {
    return this.booksService.outOfStock();
  }

  @Get('queries/without-description')
  withoutDescription() {
    return this.booksService.withoutDescription();
  }

  @Get('queries/count-in-stock')
  countInStock() {
    return this.booksService.countInStock();
  }

  @Get('queries/sample')
  sample() {
    return this.booksService.sample();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookDto) {
    return this.booksService.update(id, dto);
  }

  @Patch(':id/price')
  updatePrice(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePriceDto,
  ) {
    return this.booksService.updatePrice(id, dto.price);
  }

  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.restore(id);
  }

  @Delete(':id/soft')
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.softDelete(id);
  }

  @Delete(':id/hard')
  hardDelete(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.hardDelete(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}
