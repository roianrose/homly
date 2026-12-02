import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

const publicUser = (user: { id: string; email: string | null; fullName: string | null; avatarUrl: string | null; preferredLocale: string; preferredCurrency: string; role: string; createdAt: Date }) => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  avatarUrl: user.avatarUrl,
  preferredLocale: user.preferredLocale,
  preferredCurrency: user.preferredCurrency,
  role: user.role,
  createdAt: user.createdAt,
});

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account with this email already exists');
    const passwordHash = await hash(input.password, 12);
    let user;
    try {
      user = await this.prisma.user.create({
        data: { email, passwordHash, fullName: input.fullName?.trim() || null },
        select: { id: true, email: true, fullName: true, avatarUrl: true, preferredLocale: true, preferredCurrency: true, role: true, createdAt: true },
      });
    } catch (error) {
      // The unique constraint is the final guard when two registrations race.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
    return { user: publicUser(user), accessToken: await this.issueToken(user.id, user.email) };
  }

  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user?.passwordHash || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return {
      user: publicUser(user),
      accessToken: await this.issueToken(user.id, user.email),
    };
  }

  async profile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, fullName: true, avatarUrl: true, preferredLocale: true, preferredCurrency: true, role: true, createdAt: true },
    });
    if (!user) throw new UnauthorizedException('Account no longer exists');
    return publicUser(user);
  }

  async updateProfile(userId: string, input: UpdateProfileDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName.trim() } : {}),
        ...(input.preferredLocale !== undefined ? { preferredLocale: input.preferredLocale } : {}),
        ...(input.preferredCurrency !== undefined ? { preferredCurrency: input.preferredCurrency } : {}),
      },
      select: { id: true, email: true, fullName: true, avatarUrl: true, preferredLocale: true, preferredCurrency: true, role: true, createdAt: true },
    });
    return publicUser(user);
  }

  private issueToken(id: string, email: string | null) {
    return this.jwt.signAsync({ sub: id, email }, { expiresIn: '1h' });
  }
}
