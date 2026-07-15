import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { AuthDTOProps, LoginParams } from '@/modules/auth/domain/entities/Auth';
import { logger } from '@/core/infra/log/logger';
import { AuthDetailProps } from '@/modules/auth/domain/entities/AuthDetail';
import { ListUserPermissionsDTO } from '../../domain/entities/Permission';

/**
 * Mock de AuthRepository — utilizado quando o DEMO_MODE está ativo.
 * Emula respostas de login/logout sem comunicação com a API real.
 */
export class AuthRepositoryMock implements IAuthRepository {
  async login(params: LoginParams): Promise<AuthDTOProps> {
    await new Promise((resolve) => setTimeout(resolve, 600)); // simula latência

    const mockResponse: AuthDTOProps = {
      company: {
        id: 1,
        logo: 'https://dummyimage.com/120x40/000/fff&text=VMIX',
        name: 'VMIX Demo Co.',
      },
      accessToken: 'demo-access-token-123',
      refreshToken: 'demo-refresh-token-abc',
      ambient: 'DEMO',
      minutesToExpire: 59,
      secondsToExpire: 3600,
      _links: {
        self: { href: '/token', type: 'POST' },
        refresh: { href: '/token/refresh', type: 'POST' },
        detail: { href: '/token/detail', type: 'GET' },
        permission: { href: '/token/permissions', type: 'POST' },
        session: { href: '/logout', type: 'POST' },
      },
    };

    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'Login mockado concluído com sucesso',
      data: mockResponse,
    });

    return mockResponse;
  }

  async logout(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'Logout mockado concluído.',
    });
  }

  async detail() {
    const mockResponse: AuthDetailProps = {
      userInfo: {
        id: 195,
        companyId: 1,
        userSysId: 195,
        identifier: {
          login: 'visualmix',
          type: 'USERNAME',
          userType: 'VISUALSTORE_OPERATOR',
          status: 'DISABLE',
        },
        posIdentifier: {
          login: 'NOT_IMPLEMENTED',
          type: 'POS_ID',
          userType: 'OPERATOR_POS',
          status: 'DISABLE',
        },
        posLevel: 5,
        cpf: '0',
        rg: '0',
        operatorType: 'NORMAL',
        forceCashDrawer: false,
        ignoreDigital: false,
        pictureId: '0',
        name: 'Visual Mix',
        birthDate: '1980-01-01',
        registrationDate: new Date(),
        stores: [
          {
            id: null,
            operatorId: 195,
            storeId: 1,
            name: null,
          },
        ],
        profiles: [],
        electronicAddresses: [],
        phones: [],
        pictureLink: null,
        seller: true,
      },
    };
    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'Detail mockado concluído.',
    });
    return mockResponse;
  }

  async permission(): Promise<ListUserPermissionsDTO> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const mockResponse: ListUserPermissionsDTO = [
      {
        id: 4735,
        description: 'Exibe Parametros de PDV',
        module: 'P5Station - Parametros',
        status: 'ENABLE',
        type: 'ALL',
        links: [],
      },
    ];
    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'Permissões mockado concluído.',
    });
    return mockResponse;
  }

  async listPermissionUsers() {
    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'listPermissionUsers mockado concluído.',
    });
    return [];
  }

  async refreshToken() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const mockResponse: AuthDTOProps = {
      company: {
        id: 1,
        logo: 'https://dummyimage.com/120x40/000/fff&text=VMIX',
        name: 'VMIX Demo Co.',
      },
      accessToken: 'demo-access-token-123',
      refreshToken: 'demo-refresh-token-abc',
      ambient: 'DEMO',
      minutesToExpire: 59,
      secondsToExpire: 3600,
      _links: {
        self: { href: '/token', type: 'POST' },
        refresh: { href: '/token/refresh', type: 'POST' },
        detail: { href: '/token/detail', type: 'GET' },
        permission: { href: '/token/permissions', type: 'POST' },
        session: { href: '/logout', type: 'POST' },
      },
    };
    logger({
      level: 'success',
      context: 'AuthRepositoryMock',
      message: 'RefreshToken mockado concluído.',
    });
    return mockResponse;
  }
}
