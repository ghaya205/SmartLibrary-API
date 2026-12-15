import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import type { Relation } from 'typeorm';
import { Profile } from './profile.entity.js';
import { TimestampEntity } from '../../common/entities/timestamp.entity.js';

export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT',
}

@Entity('users')
export class User extends TimestampEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) email: string;
  @Column({ select: false }) password: string;
  @Column({ type: 'enum', enum: UserRole, default: UserRole.STUDENT })
  role: UserRole;
  @Column({ type: 'varchar', nullable: true, select: false })
  resetTokenHash: string | null;
  @Column({ type: 'datetime', nullable: true, select: false })
  resetTokenExpiresAt: Date | null;
  @OneToOne(() => Profile, (p) => p.user) profile: Relation<Profile>;
}
