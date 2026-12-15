import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from './entities/loan.entity.js';
import { LoansService } from './loans.service.js';
import { LoansController } from './loans.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Loan])],
  providers: [LoansService],
  controllers: [LoansController],
})
export class LoansModule {}
