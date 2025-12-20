# VPN Telegram Bot

Telegram бот для продажи VPN подписок с оплатой звездами Telegram. Бот предоставляет пользователям доступ к VPN сервису через простой интерфейс Telegram.

## 🚀 Возможности

- **Оплата звездами Telegram** - быстрая оплата без комиссий
- **Пробный период** - автоматическая активация триала для новых пользователей
- **Реферальная система** - приглашайте друзей и получайте бонусы
- **VLESS протокол** - современный и быстрый VPN протокол
- **Интеграция с бэкендом** - полная интеграция с API для управления пользователями
- **Webhook поддержка** - стабильная работа в продакшене
- **Многоязычность** - поддержка русского языка

## 📋 Тарифы

| Период | Цена | Описание |
|--------|------|----------|
| 1 неделя | 100 ⭐ | Базовый тариф |
| 2 недели | 150 ⭐ | Популярный выбор |
| 1 месяц | 200 ⭐ | Максимальная экономия |

## 🛠 Технологии

- **Node.js** - серверная платформа
- **TypeScript** - типизированный JavaScript
- **Telegraf** - библиотека для Telegram Bot API
- **Express** - веб-сервер для webhook
- **Axios** - HTTP клиент для API запросов

## 📦 Установка

### Требования

- Node.js 18+ 
- npm или yarn
- Telegram Bot Token
- Настроенный бэкенд API (опционально)

### Шаги установки

1. **Клонируйте репозиторий**
```bash
git clone <repository-url>
cd vpn-bot
```

2. **Установите зависимости**
```bash
npm install
```

3. **Настройте переменные окружения**
```bash
cp env.example .env
```

4. **Отредактируйте .env файл**
```env
# Обязательные настройки
BOT_TOKEN=your_bot_token_here
BOT_USERNAME=your_bot_username

# Настройки изображений
DEFAULT_IMAGE_FILE_ID=your_image_file_id
VIDEO_REVIEW=your_video_file_id

# Webhook настройки (для продакшена)
WEBHOOK_URL=https://yourdomain.com
WEBHOOK_PATH=/webhook

# Express сервер
WEBAPP_HOST=localhost
WEBAPP_PORT=3001

# Бэкенд API (опционально)
BACKEND_API_URL=https://your-backend-api.com
BOT_REGISTRATION_SECRET=your_secret_key
BOT_SECRET=your_bot_secret

# Поддержка
SUPPORT_TELEGRAM=support_username
```

5. **Соберите проект**
```bash
npm run build
```

6. **Запустите бота**
```bash
npm start
```

## 🔧 Разработка

### Режим разработки

```bash
# Запуск с автоперезагрузкой
npm run dev

# Запуск с отслеживанием изменений
npm run dev:watch

# Сборка с отслеживанием изменений
npm run build:watch
```

### Структура проекта

```
src/
├── config.ts              # Конфигурация приложения
├── main.ts                # Главный файл приложения
├── handlers/              # Обработчики команд
│   ├── start.ts          # Команда /start
│   ├── payment.ts        # Обработка платежей
│   ├── support.ts        # Поддержка
│   ├── vpn.ts           # VPN информация
│   ├── partnership.ts   # Партнерская программа
│   ├── gift.ts         # Подарочные подписки
│   ├── advantages.ts   # Преимущества
│   └── reviews.ts      # Отзывы
├── keyboards/            # Клавиатуры
│   ├── main.ts         # Главное меню
│   └── payment.ts      # Платежные клавиатуры
├── services/            # Сервисы
│   └── authService.ts  # Аутентификация
├── types/              # TypeScript типы
│   └── session.ts      # Типы сессий
└── utils/              # Утилиты
    ├── messageSender.ts # Отправка сообщений
    └── texts.ts        # Тексты бота
```

## 🌐 API Endpoints

### Webhook
- `POST /webhook` - получение обновлений от Telegram

### Платежи
- `POST /api/create-stars-invoice` - создание инвойса для оплаты звездами
- `GET /api/payment-info` - информация о тарифах

### Мониторинг
- `GET /health` - проверка состояния сервера
- `GET /info` - информация о боте

## 🔐 Безопасность

- Все платежи обрабатываются через Telegram Stars API
- Данные пользователей шифруются
- Webhook защищен от подделки
- Валидация всех входящих данных

## 📱 Поддерживаемые приложения

### Android
- **V2RayNG** - [Google Play](https://play.google.com/store/apps/details?id=com.v2ray.ang)

### iOS
- **V2Box** - [App Store](https://apps.apple.com/app/v2box-v2ray-client/id6446814690)

### Desktop
- **Windows**: v2rayN
- **macOS**: V2rayU

## 🚀 Деплой

### Docker (рекомендуется)

1. **Создайте .env файл**
```bash
cp env.example .env
# Отредактируйте .env и добавьте все необходимые переменные
```

2. **Соберите и запустите через Docker Compose**
```bash
docker-compose up -d --build
```

3. **Просмотр логов**
```bash
docker-compose logs -f vpn-bot
```

4. **Остановка**
```bash
docker-compose down
```

**Примечание:** Убедитесь, что в `.env` файле `WEBAPP_HOST=0.0.0.0` для работы в Docker (это устанавливается автоматически через docker-compose.yml).

### Настройка webhook

1. **Установите webhook URL**
```bash
curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://yourdomain.com/webhook"}'
```

2. **Проверьте статус webhook**
```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/getWebhookInfo"
```

### Переменные окружения для продакшена

```env
NODE_ENV=production
WEBHOOK_URL=https://yourdomain.com
WEBHOOK_PATH=/webhook
WEBAPP_HOST=0.0.0.0
WEBAPP_PORT=3001
```

## 🔄 Интеграция с бэкендом

Бот поддерживает интеграцию с внешним API для:
- Регистрации пользователей
- Управления подписками
- Генерации VLESS конфигураций
- Обработки рефералов

### Настройка интеграции

```env
BACKEND_API_URL=https://your-backend-api.com
BOT_REGISTRATION_SECRET=your_secret_key
BOT_SECRET=your_bot_secret
```

## 📊 Мониторинг

### Логирование

Бот ведет подробные логи:
- Регистрация пользователей
- Обработка платежей
- Ошибки и исключения
- Webhook события

### Health Check

```bash
curl http://localhost:3001/health
```

## 🛠 Команды

| Команда | Описание |
|---------|----------|
| `/start` | Главное меню |
| `/help` | Справка |

## 📞 Поддержка

- **Telegram**: @aphhhxhi
- **Режим работы**: 24/7

## 📄 Лицензия

MIT License

## 🤝 Вклад в проект

1. Форкните репозиторий
2. Создайте ветку для новой функции
3. Внесите изменения
4. Создайте Pull Request

## 📈 Roadmap

- [ ] Поддержка дополнительных валют
- [ ] Интеграция с другими VPN протоколами
- [ ] Расширенная аналитика
- [ ] Многоязычная поддержка
- [ ] Мобильное приложение

---

**Создано с ❤️ для безопасного интернета**
