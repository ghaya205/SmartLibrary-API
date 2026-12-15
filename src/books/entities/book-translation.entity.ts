import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('book_translations')
export class BookTranslation {
  @PrimaryColumn() bookId: number;
  @PrimaryColumn({ length: 5 }) language: string;
  @Column({ type: 'varchar', length: 150, nullable: true }) title:
    string | null;
}
