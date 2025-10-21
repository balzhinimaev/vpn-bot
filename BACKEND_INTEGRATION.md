# Backend API Integration

## Описание

Интеграция с удаленным бэкэнд API для регистрации пользователей при команде `/start`.

## Конфигурация

Добавьте следующие переменные в ваш `.env` файл:

```env
BACKEND_API_URL=https://your-backend-api.com
BOT_REGISTRATION_SECRET=your_secret_key_here
```

## API Endpoint

**POST** `/auth/bot-register`

### Запрос
```json
{
  "telegramId": "123456789",
  "username": "username",
  "firstName": "John",
  "lastName": "Doe",
  "languageCode": "en",
  "isPremium": false
}
```

### Заголовки
```
X-Bot-Secret: your_secret_key_here
Content-Type: application/json
```

### Ответ
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "telegramId": "123456789",
    "username": "username",
    "firstName": "John",
    "lastName": "Doe",
    "isPremium": false,
    "telegram_min_app_opened": false
  }
}
```

## Как это работает

1. При команде `/start` бот автоматически регистрирует пользователя в бэкэнд системе
2. Данные пользователя извлекаются из Telegram контекста (`ctx.from`)
3. Токены доступа сохраняются в сессии пользователя для дальнейшего использования
4. Если регистрация не удается, бот продолжает работу без ошибок

## Обработка ошибок

- Если бэкэнд API не настроен, регистрация пропускается
- Если регистрация не удается, бот продолжает работу
- Все ошибки логируются в консоль

## Использование токенов

Токены доступа сохраняются в сессии пользователя и доступны через `ctx.session.accessToken` и `ctx.session.refreshToken` во всех обработчиках.
