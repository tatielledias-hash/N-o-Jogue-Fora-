
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

interface RequisicaoAutenticada {
  headers: {
    authorization?: string;
  };
  usuario?: {
    id_usuario: number;
  };
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const requisicao =
      context.switchToHttp().getRequest<RequisicaoAutenticada>();

    const autorizacao = requisicao.headers.authorization;

    const [tipo, token] = autorizacao?.split(' ') ?? [];

    // Verifica se o token foi enviado
    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'É necessário fazer login para acessar seu perfil.',
      );
    }

    try {
      // Valida a assinatura e a validade do JWT
      const payload = await this.jwtService.verifyAsync<{
        sub: number;
        email: string;
      }>(token);

      if (
        !Number.isInteger(payload.sub) ||
        payload.sub <= 0
      ) {
        throw new UnauthorizedException();
      }

      // Identifica o usuário autenticado
      requisicao.usuario = {
        id_usuario: payload.sub,
      };

      return true;
    } catch {
      throw new UnauthorizedException(
        'Token inválido ou expirado. Faça login novamente.',
      );
    }
  }
}
