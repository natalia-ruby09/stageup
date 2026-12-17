import { SetMetadata } from "@nestjs/common";

export const ROLES_KEY = "roles";

// Uso: @Roles("ADMINISTRADOR") sobre un endpoint o controlador
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
