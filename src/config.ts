import * as dotenv from 'dotenv';

// Загружаем переменные окружения из .env файла
dotenv.config();

export interface StarsPrices {
  '2weeks': number;
  month: number;
  '3months': number;
}

export class Config {
  // Токен бота
  public readonly BOT_TOKEN: string;
  
  // Изображение для всех сообщений
  public readonly DEFAULT_IMAGE_FILE_ID: string;
  
  // Видео или фото с отзывом
  public readonly VIDEO_REVIEW: string;
  
  // YooKassa настройки
  public readonly YOOKASSA_MODE: 'test' | 'production';
  public readonly YOOKASSA_SHOP_ID: string;
  public readonly YOOKASSA_SECRET_KEY: string;
  public readonly YOOKASSA_TEST_SHOP_ID: string;
  public readonly YOOKASSA_TEST_SECRET_KEY: string;
  
  // Webhook настройки
  public readonly WEBHOOK_URL: string;
  public readonly WEBHOOK_PATH: string;
  public readonly WEBAPP_HOST: string;
  public readonly WEBAPP_PORT: number;
  
  // Backend API настройки
  public readonly BACKEND_API_URL: string;
  public readonly BOT_REGISTRATION_SECRET: string;
  public readonly BOT_SECRET: string;
  
  // Настройки бота
  public readonly BOT_USERNAME: string;
  
  // Контакт поддержки
  public readonly SUPPORT_TELEGRAM: string;
  
  // Тарифы в звездах Telegram
  // ТЕСТОВЫЕ ЦЕНЫ: 1 звезда для всех тарифов (для тестирования)
  public readonly STARS_PRICES: StarsPrices = {
    '2weeks': 1,   // 1 звезда за 14 дней (тест)
    month: 1,      // 1 звезда за 1 месяц (тест)
    '3months': 1   // 1 звезда за 3 месяца (тест)
  };

  constructor() {
    this.BOT_TOKEN = process.env.BOT_TOKEN || '';
    this.DEFAULT_IMAGE_FILE_ID = process.env.DEFAULT_IMAGE_FILE_ID || '';
    this.VIDEO_REVIEW = process.env.VIDEO_REVIEW || '';
    this.YOOKASSA_MODE = (process.env.YOOKASSA_MODE || 'test') as 'test' | 'production';
    this.YOOKASSA_SHOP_ID = process.env.YOOKASSA_SHOP_ID || '';
    this.YOOKASSA_SECRET_KEY = process.env.YOOKASSA_SECRET_KEY || '';
    this.YOOKASSA_TEST_SHOP_ID = process.env.YOOKASSA_TEST_SHOP_ID || '';
    this.YOOKASSA_TEST_SECRET_KEY = process.env.YOOKASSA_TEST_SECRET_KEY || '';
    this.WEBHOOK_URL = process.env.WEBHOOK_URL || '';
    this.WEBHOOK_PATH = process.env.WEBHOOK_PATH || '/webhook';
    this.WEBAPP_HOST = process.env.WEBAPP_HOST || 'localhost';
    this.WEBAPP_PORT = parseInt(process.env.WEBAPP_PORT || '3001', 10);
    this.BACKEND_API_URL = process.env.BACKEND_API_URL || '';
    this.BOT_REGISTRATION_SECRET = process.env.BOT_REGISTRATION_SECRET || '';
    this.BOT_SECRET = process.env.BOT_SECRET || '';
    this.BOT_USERNAME = process.env.BOT_USERNAME || '';
    this.SUPPORT_TELEGRAM = process.env.SUPPORT_TELEGRAM || '';

    // Проверяем обязательные переменные
    if (!this.BOT_TOKEN) {
      throw new Error('BOT_TOKEN is required');
    }
  }

  /**
   * Получает Shop ID для YooKassa в зависимости от режима
   * @returns Shop ID (тестовый или продакшн)
   */
  public getYooKassaShopId(): string {
    if (this.YOOKASSA_MODE === 'test') {
      if (!this.YOOKASSA_TEST_SHOP_ID) {
        throw new Error('YOOKASSA_TEST_SHOP_ID is required when YOOKASSA_MODE=test');
      }
      return this.YOOKASSA_TEST_SHOP_ID;
    } else {
      if (!this.YOOKASSA_SHOP_ID) {
        throw new Error('YOOKASSA_SHOP_ID is required when YOOKASSA_MODE=production');
      }
      return this.YOOKASSA_SHOP_ID;
    }
  }

  /**
   * Получает Secret Key для YooKassa в зависимости от режима
   * @returns Secret Key (тестовый или продакшн)
   */
  public getYooKassaSecretKey(): string {
    if (this.YOOKASSA_MODE === 'test') {
      if (!this.YOOKASSA_TEST_SECRET_KEY) {
        throw new Error('YOOKASSA_TEST_SECRET_KEY is required when YOOKASSA_MODE=test');
      }
      return this.YOOKASSA_TEST_SECRET_KEY;
    } else {
      if (!this.YOOKASSA_SECRET_KEY) {
        throw new Error('YOOKASSA_SECRET_KEY is required when YOOKASSA_MODE=production');
      }
      return this.YOOKASSA_SECRET_KEY;
    }
  }

  /**
   * Проверяет, что все необходимые YooKassa credentials настроены для текущего режима
   * @throws Error если credentials не настроены
   */
  public validateYooKassaCredentials(): void {
    if (this.YOOKASSA_MODE === 'test') {
      if (!this.YOOKASSA_TEST_SHOP_ID || !this.YOOKASSA_TEST_SECRET_KEY) {
        throw new Error('YooKassa test credentials are not configured. Please set YOOKASSA_TEST_SHOP_ID and YOOKASSA_TEST_SECRET_KEY');
      }
    } else {
      if (!this.YOOKASSA_SHOP_ID || !this.YOOKASSA_SECRET_KEY) {
        throw new Error('YooKassa production credentials are not configured. Please set YOOKASSA_SHOP_ID and YOOKASSA_SECRET_KEY');
      }
    }
  }
}

// Создаем экземпляр конфигурации
export const config = new Config();
