import * as dotenv from 'dotenv';

// Загружаем переменные окружения из .env файла
dotenv.config();

export interface StarsPrices {
  week: number;
  '2weeks': number;
  month: number;
}

export class Config {
  // Токен бота
  public readonly BOT_TOKEN: string;
  
  // Изображение для всех сообщений
  public readonly DEFAULT_IMAGE_FILE_ID: string;
  
  // Видео или фото с отзывом
  public readonly VIDEO_REVIEW: string;
  
  // YooKassa настройки (не используются, оставлены для совместимости)
  public readonly YOOKASSA_SHOP_ID: string;
  public readonly YOOKASSA_SECRET_KEY: string;
  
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
  public readonly STARS_PRICES: StarsPrices = {
    week: 1,    // 100 звезд за 1 неделю
    '2weeks': 150, // 150 звезд за 2 недели
    month: 200     // 200 звезд за 1 месяц
  };

  constructor() {
    this.BOT_TOKEN = process.env.BOT_TOKEN || '';
    this.DEFAULT_IMAGE_FILE_ID = process.env.DEFAULT_IMAGE_FILE_ID || '';
    this.VIDEO_REVIEW = process.env.VIDEO_REVIEW || '';
    this.YOOKASSA_SHOP_ID = process.env.YOOKASSA_SHOP_ID || '';
    this.YOOKASSA_SECRET_KEY = process.env.YOOKASSA_SECRET_KEY || '';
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
}

// Создаем экземпляр конфигурации
export const config = new Config();
