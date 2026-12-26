export interface CreatePermissionReq {
    name: string;
    scopeType: number;
    description?: string;
}

export interface UpdatePermissionReq {
    scopeType: number;
    description?: string;
}

export interface PermissionRes {
    name: string;
    scopeType: number;
    description?: string;
}