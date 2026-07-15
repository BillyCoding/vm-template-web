export interface AuthDetailStore {
  id: number | null;
  operatorId: number;
  storeId: number;
  name: string | null;
}

export interface AuthDetailProps {
  userInfo: {
    id: number;
    companyId: number;
    userSysId: number;
    identifier: {
      login: string;
      type: string;
      userType: string;
      status: string;
    };
    posIdentifier: {
      login: string;
      type: string;
      userType: string;
      status: string;
    };
    posLevel: number;
    cpf: string;
    rg: string;
    operatorType: string;
    forceCashDrawer: boolean;
    ignoreDigital: boolean;
    pictureId: string;
    name: string;
    birthDate: string;
    registrationDate: Date;
    stores: AuthDetailStore[];
    profiles: any[];
    electronicAddresses: any[];
    phones: any[];
    pictureLink: null;
    seller: boolean;
  };
}

export class AuthDetailDTO {
  userInfo: AuthDetailProps['userInfo'];
  constructor({ userInfo }: AuthDetailProps) {
    this.userInfo = userInfo;
  }
}
