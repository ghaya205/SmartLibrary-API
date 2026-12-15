import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/entities/user.entity.js';
import { CredentialsDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    private jwt: JwtService,
  ) {}

  async register(dto: CredentialsDto) {
    if (await this.repo.findOneBy({ email: dto.email })) {
      throw new ConflictException('Email deja utilise');
    }
    const user = await this.repo.save(
      this.repo.create({
        email: dto.email,
        password: await bcrypt.hash(dto.password, 12),
        role: UserRole.STUDENT,
      }),
    );
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(dto: CredentialsDto) {
    const user = await this.repo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email=:email', { email: dto.email })
      .getOne();
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    return {
      access_token: await this.jwt.signAsync({ sub: user.id, role: user.role }),
    };
  }
}
