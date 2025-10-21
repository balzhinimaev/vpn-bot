import { VlessAccount } from '../services/authService';

// Типы для сессии пользователя
export interface UserSession {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  vlessAccount?: VlessAccount;
}

// Расширяем контекст Telegraf для поддержки сессий
declare module 'telegraf' {
  interface Context {
    session?: UserSession;
  }
}
