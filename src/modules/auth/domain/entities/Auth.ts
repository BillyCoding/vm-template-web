interface AuthLinks {
  self: { href: string; type: string };
  refresh: { href: string; type: string };
  detail: { href: string; type: string };
  permission: { href: string; type: string };
  session: { href: string; type: string };
}

interface Company {
  id: number;
  logo: string;
  name: string;
}

export interface AuthDTOProps {
  company: Company;
  accessToken: string;
  refreshToken: string;
  ambient: string;
  minutesToExpire: number;
  secondsToExpire: number;
  _links: AuthLinks;
}

export class AuthDTO {
  company: Company;
  accessToken: string;
  refreshToken: string;
  ambient: string;
  minutesToExpire: number;
  secondsToExpire: number;
  _links: AuthLinks;

  constructor(props: AuthDTOProps) {
    this.company = props.company;
    this.accessToken = props.accessToken;
    this.refreshToken = props.refreshToken;
    this.ambient = props.ambient;
    this.minutesToExpire = props.minutesToExpire;
    this.secondsToExpire = props.secondsToExpire;
    this._links = props._links;
  }

  updateTokens(
    accessToken: string,
    refreshToken: string,
    secondsToExpire: number
  ) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.secondsToExpire = secondsToExpire;
  }
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface RefreshTokenParams {
  refreshToken: string;
}
