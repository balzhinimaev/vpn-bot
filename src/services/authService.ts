import { config } from '../config';

export interface UserRegistrationData {
  telegramId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  languageCode?: string;
  isPremium: boolean;
  referralCode?: string;
}

export interface VlessAccount {
  id: string;
  uuid: string;
  email: string;
  link: string;
  port: number;
  security: string;
  expiresAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    telegramId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    isPremium: boolean;
    telegram_min_app_opened: boolean;
    subscriptionStatus?: string;
    trialEndsAt?: string;
    referralCode?: string;
    referredBy?: string;
    referralCount?: number;
  };
  vlessAccount?: VlessAccount;
  referral?: {
    success: boolean;
    error?: string;
  };
}

// Новые интерфейсы для Bot API
export interface TimeLeft {
  type: 'hours' | 'days';
  value: number;
  expiresAt: string;
}

export interface TrialTraffic {
  limitMB: number;
  usedMB: number;
  remainingMB: number;
  usedPercent: number;
}

export interface SubscriptionStatus {
  status: 'trial' | 'active' | 'expired' | 'cancelled';
  type: 'trial' | 'monthly' | 'quarterly' | 'yearly' | null;
  timeLeft: TimeLeft | null;
  trialTraffic: TrialTraffic | null;
  isPaid?: boolean;
  isTrial?: boolean;
  isExpired?: boolean;
}

export interface VpnAccountInfo {
  id: string;
  email: string;
  uuid: string;
  link: string;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
}

// Интерфейсы для реферальной системы
export interface ReferralStats {
  user: {
    telegramId: string;
    referralCode: string;
    referralCount: number;
    referralBonusTrafficMB: number;
    referralBonusDays: number;
  };
  stats: {
    totalReferrals: number;
    activeReferrals: number;
    totalBonusTrafficMB: number;
    totalBonusDays: number;
  };
  referrals: Array<{
    id: string;
    referredUser: {
      telegramId: string;
      username?: string;
      firstName?: string;
      lastName?: string;
      isPremium: boolean;
      subscriptionStatus: string;
    };
    bonusGranted: boolean;
    bonusType: string;
    bonusTrafficMB: number;
    bonusDays: number;
    bonusGrantedAt: string;
    isActive: boolean;
    createdAt: string;
  }>;
}

export interface ReferralCode {
  telegramId: string;
  referralCode: string;
  referralLink: string;
  referralCount: number;
}

// Интерфейсы для платежей Telegram Stars
export type StarsPeriod = '2weeks' | 'month' | '3months';

export interface StarsPaymentRequest {
  telegramId: string;
  paymentId: string;
  providerPaymentId?: string;
  totalAmount: number;
  currency: 'XTR';
  period: StarsPeriod;
  invoicePayload: string;
}

export interface StarsPaymentSuccessResponse {
  success: true;
  payment: {
    id: string;
    telegramPaymentId: string;
    amount: number;
    status: 'completed';
    createdAt: string;
  };
  subscription: {
    id: string;
    type: 'biweekly' | 'monthly' | 'quarterly';
    status: 'active';
    startsAt: string;
    expiresAt: string;
    daysAdded: number;
  };
  vpnAccount: {
    id: string;
    uuid: string;
    email: string;
    link: string;
    isActive: true;
    expiresAt: string;
  } | null;
}

export interface StarsPaymentErrorResponse {
  success: false;
  error: string;
  code: 'USER_NOT_FOUND' | 'INVALID_AMOUNT' | 'INTERNAL_ERROR';
}

export interface UserFullData {
  user: {
    id: string;
    telegramId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    isPremium: boolean;
    isBlocked: boolean;
  };
  subscription: SubscriptionStatus;
  vpnAccount: VpnAccountInfo | null;
}

export class AuthService {
  private static readonly REGISTRATION_ENDPOINT = '/auth/bot-register';

  /**
   * Регистрирует пользователя в бэкэнд системе
   */
  static async registerUser(userData: UserRegistrationData): Promise<AuthResponse> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}${this.REGISTRATION_ENDPOINT}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Bot-Secret': config.BOT_REGISTRATION_SECRET
        },
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Registration failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as AuthResponse;
      
      console.log('✅ User registered successfully:', {
        userId: data.user.id,
        telegramId: data.user.telegramId,
        username: data.user.username
      });

      return data;
    } catch (error) {
      console.error('❌ User registration error:', error);
      throw error;
    }
  }

  /**
   * Проверяет, настроен ли бэкэнд API
   */
  static isBackendConfigured(): boolean {
    return !!(config.BACKEND_API_URL && config.BOT_REGISTRATION_SECRET);
  }

  /**
   * Получает полные данные пользователя через Bot API
   */
  static async getUserFullData(telegramId: string): Promise<UserFullData> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}/bot/user/${telegramId}`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get user data: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as UserFullData;
      
      console.log('✅ User data retrieved successfully:', {
        userId: data.user.id,
        subscriptionStatus: data.subscription.status,
        hasVpnAccount: !!data.vpnAccount
      });

      return data;
    } catch (error) {
      console.error('❌ Get user data error:', error);
      throw error;
    }
  }

  /**
   * Получает только информацию о подписке пользователя
   */
  static async getUserSubscription(telegramId: string): Promise<SubscriptionStatus> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}/bot/user/${telegramId}/subscription`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get subscription: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as SubscriptionStatus;
      
      console.log('✅ Subscription data retrieved:', {
        status: data.status,
        type: data.type
      });

      return data;
    } catch (error) {
      console.error('❌ Get subscription error:', error);
      throw error;
    }
  }

  /**
   * Проверяет существование пользователя по Telegram ID
   */
  static async checkUserExists(telegramId: string): Promise<{ exists: boolean; userId: string | null }> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}/bot/check-user/${telegramId}`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to check user existence: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as { exists: boolean; telegramId: string; userId: string | null };
      
      console.log('✅ User existence check:', {
        telegramId: data.telegramId,
        exists: data.exists,
        userId: data.userId
      });

      return {
        exists: data.exists,
        userId: data.userId
      };
    } catch (error) {
      console.error('❌ Check user existence error:', error);
      throw error;
    }
  }

  /**
   * Получает только данные VPN аккаунта пользователя
   */
  static async getUserVpnAccount(telegramId: string): Promise<VpnAccountInfo | null> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}/bot/user/${telegramId}/vpn`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        // 404 означает что у пользователя нет VPN аккаунта
        if (response.status === 404) {
          return null;
        }
        const errorText = await response.text();
        throw new Error(`Failed to get VPN account: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as { hasAccount: boolean; vpnAccount?: VpnAccountInfo };
      
      // Проверяем есть ли аккаунт
      if (!data.hasAccount || !data.vpnAccount) {
        return null;
      }

      console.log('✅ VPN account data retrieved:', {
        accountId: data.vpnAccount.id,
        isActive: data.vpnAccount.isActive
      });

      return data.vpnAccount;
    } catch (error) {
      console.error('❌ Get VPN account error:', error);
      throw error;
    }
  }

  /**
   * Получить реферальный код пользователя
   */
  static async getUserReferralCode(telegramId: string): Promise<ReferralCode> {
    try {
      const response = await fetch(`${config.BACKEND_API_URL}/bot/user/${telegramId}/referral-code`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get referral code: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as ReferralCode;
      
      console.log('✅ Referral code retrieved:', {
        telegramId: data.telegramId,
        referralCode: data.referralCode,
        referralCount: data.referralCount
      });

      return data;
    } catch (error) {
      console.error('❌ Get referral code error:', error);
      throw error;
    }
  }

  /**
   * Получить статистику рефералов пользователя
   */
  static async getUserReferralStats(telegramId: string): Promise<ReferralStats> {
    try {
      const response = await fetch(`${config.BACKEND_API_URL}/bot/user/${telegramId}/referrals`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to get referral stats: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json() as ReferralStats;
      
      console.log('✅ Referral stats retrieved:', {
        telegramId: data.user.telegramId,
        totalReferrals: data.stats.totalReferrals,
        activeReferrals: data.stats.activeReferrals
      });

      return data;
    } catch (error) {
      console.error('❌ Get referral stats error:', error);
      throw error;
    }
  }

  /**
   * Обрабатывает успешный платёж Telegram Stars
   */
  static async processStarsPayment(paymentData: StarsPaymentRequest): Promise<StarsPaymentSuccessResponse> {
    if (!config.BACKEND_API_URL || !config.BOT_REGISTRATION_SECRET) {
      throw new Error('Backend API configuration is missing');
    }

    const url = `${config.BACKEND_API_URL}/bot/payments/stars`;
    
    try {
      console.log('💳 Processing Stars payment:', {
        telegramId: paymentData.telegramId,
        paymentId: paymentData.paymentId,
        amount: paymentData.totalAmount,
        period: paymentData.period
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-bot-secret': config.BOT_REGISTRATION_SECRET
        },
        body: JSON.stringify(paymentData)
      });

      const data = await response.json();

      if (!response.ok) {
        const errorData = data as StarsPaymentErrorResponse;
        console.error('❌ Stars payment failed:', {
          status: response.status,
          error: errorData.error,
          code: errorData.code
        });
        throw new Error(errorData.error || `Payment failed: ${response.status}`);
      }

      const successData = data as StarsPaymentSuccessResponse;
      
      console.log('✅ Stars payment processed successfully:', {
        paymentId: successData.payment.id,
        subscriptionType: successData.subscription.type,
        expiresAt: successData.subscription.expiresAt,
        daysAdded: successData.subscription.daysAdded,
        hasVpnAccount: !!successData.vpnAccount
      });

      return successData;
    } catch (error) {
      console.error('❌ Process Stars payment error:', error);
      throw error;
    }
  }
}
