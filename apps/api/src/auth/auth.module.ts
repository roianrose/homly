import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

const secret = process.env.JWT_SECRET ?? (process.env.NODE_ENV === 'production' ? undefined : 'homly-local-development-secret-change-me');
if (!secret) throw new Error('JWT_SECRET must be configured in production');

@Module({
  imports: [JwtModule.register({ secret, signOptions: { expiresIn: '1h' } })],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtAuthGuard],
})
export class AuthModule {}
