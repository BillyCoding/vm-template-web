export interface Permission {
  id: number;
  description: string;
  module: string;
  status: string;
  type: string;
  links: any[];
}

export interface PermissionUser {
  id: number;
  login: string;
  name: string;
}

// List user permissions
export type ListUserPermissionsDTO = Permission[];

// List permission users
export interface GetPermissionUsersParams {
  permissionsIds: number[];
}
