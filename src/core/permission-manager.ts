import { config } from "../shared/config.js";
import { logger } from "./logger.js";
import { pickRandom } from "../shared/replies.js";

export enum PermissionLevel {
  PUBLIC = 'public',
  ALLOWED_USERS = 'allowed_users',
  ADMIN = 'admin'
}

export class PermissionManager {
  /** Verifica se o usuário tem pelo menos uma das permissões exigidas. */
  static hasPermission(username: string, requiredPermissions: string[]): boolean {
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    return requiredPermissions.some(permission => {
      switch (permission) {
        case PermissionLevel.PUBLIC:
          return true;
        case PermissionLevel.ALLOWED_USERS:
          return config.permissions.allowedUsers.includes(username);
        case PermissionLevel.ADMIN:
          // O primeiro nome de ALLOWED_USERS é tratado como administrador
          return config.permissions.allowedUsers[0] === username;
        default:
          logger.warn(`Unknown permission level: ${permission}`);
          return false;
      }
    });
  }

  static getUserPermissionLevel(username: string): PermissionLevel {
    if (config.permissions.allowedUsers[0] === username) return PermissionLevel.ADMIN;
    if (config.permissions.allowedUsers.includes(username)) return PermissionLevel.ALLOWED_USERS;
    return PermissionLevel.PUBLIC;
  }

  static isAllowedUser(username: string): boolean {
    return config.permissions.allowedUsers.includes(username);
  }

  static isAdmin(username: string): boolean {
    return config.permissions.allowedUsers[0] === username;
  }

  static getPermissionDeniedMessage(): string {
    return pickRandom([
      "Esse comando é só para quem tem permissão.",
      "Desculpa, você não tem acesso a esse comando.",
    ]);
  }

  static logPermissionCheck(username: string, requiredPermissions: string[], granted: boolean): void {
    const userLevel = this.getUserPermissionLevel(username);
    logger.log(`🔐 Permission check: ${username} (${userLevel}) -> ${requiredPermissions.join(', ')} = ${granted ? 'GRANTED' : 'DENIED'}`);
  }
}
