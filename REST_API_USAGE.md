# Использование внешнего REST API из Telegram Bot

## Архитектура

- **Telegram Bot** (`src/main.ts`) - клиент, который общается с Telegram API
- **Внешний REST API** - отдельный сервис с эндпоинтами для управления пользователями
- **AuthService** (`src/services/authService.ts`) - сервис для взаимодействия с внешним API

## Доступные методы в AuthService

### 1. Проверка существования пользователя

```typescript
import { AuthService } from './services/authService';

// Проверяет, зарегистрирован ли пользователь
const result = await AuthService.checkUserExists('123456789');
console.log(result);
// { exists: true, userId: "64f9a1b2c3d4e5f6g7h8i9j0" }
// или
// { exists: false, userId: null }
```

### 2. Получение полных данных пользователя

```typescript
// Получает всю информацию о пользователе
const userData = await AuthService.getUserFullData('123456789');
console.log(userData);
/*
{
  user: {
    id: "64f9a1b2c3d4e5f6g7h8i9j0",
    telegramId: "123456789",
    username: "johndoe",
    firstName: "John",
    lastName: "Doe",
    isPremium: false,
    isBlocked: false
  },
  subscription: {
    status: "trial",
    type: "trial",
    timeLeft: {
      type: "hours",
      value: 2,
      expiresAt: "2025-10-18T12:00:00.000Z"
    },
    trialTraffic: {
      limitMB: 100,
      usedMB: 23.45,
      remainingMB: 76.55,
      usedPercent: 23
    }
  },
  vpnAccount: {
    id: "64f9a1b2c3d4e5f6g7h8i9j1",
    email: "user_123456789@example.com",
    uuid: "a1b2c3d4-e5f6-g7h8-i9j0-k1l2m3n4o5p6",
    link: "vless://...",
    isActive: true,
    expiresAt: "2025-10-18T12:00:00.000Z",
    createdAt: "2025-10-17T09:00:00.000Z"
  }
}
*/
```

### 3. Получение информации о подписке

```typescript
// Получает только данные подписки
const subscription = await AuthService.getUserSubscription('123456789');
console.log(subscription);
/*
{
  status: "trial",
  type: "trial",
  timeLeft: {
    type: "hours",
    value: 2,
    expiresAt: "2025-10-18T12:00:00.000Z"
  },
  trialTraffic: {
    limitMB: 100,
    usedMB: 23.45,
    remainingMB: 76.55,
    usedPercent: 23
  }
}
*/
```

### 4. Получение VPN аккаунта

```typescript
// Получает данные VPN аккаунта
const vpnAccount = await AuthService.getUserVpnAccount('123456789');
console.log(vpnAccount);
// Возвращает VpnAccountInfo или null, если аккаунта нет
```

### 5. Регистрация пользователя

```typescript
// Регистрирует нового пользователя
const authResponse = await AuthService.registerUser({
  telegramId: '123456789',
  username: 'johndoe',
  firstName: 'John',
  lastName: 'Doe',
  languageCode: 'ru',
  isPremium: false,
  referralCode: 'ABC123' // опционально
});
```

## Конфигурация

Для работы с внешним API нужно настроить переменные окружения:

```env
BACKEND_API_URL=https://your-api-domain.com
BOT_REGISTRATION_SECRET=your-secret-key
```

## Пример использования в обработчиках бота

```typescript
// В обработчике команды /start
bot.command('start', async (ctx) => {
  const telegramId = ctx.from.id.toString();
  
  try {
    // Проверяем, существует ли пользователь
    const exists = await AuthService.checkUserExists(telegramId);
    
    if (exists.exists) {
      // Пользователь уже зарегистрирован
      const userData = await AuthService.getUserFullData(telegramId);
      
      await ctx.reply(`Добро пожаловать обратно, ${userData.user.firstName}!`);
      
      // Показываем информацию о подписке
      if (userData.subscription.status === 'trial') {
        await ctx.reply(`У вас пробный период. Осталось: ${userData.subscription.timeLeft?.value} ${userData.subscription.timeLeft?.type}`);
      }
    } else {
      // Регистрируем нового пользователя
      const authResponse = await AuthService.registerUser({
        telegramId: telegramId,
        username: ctx.from.username,
        firstName: ctx.from.first_name,
        lastName: ctx.from.last_name,
        languageCode: ctx.from.language_code,
        isPremium: ctx.from.is_premium || false
      });
      
      await ctx.reply(`Добро пожаловать, ${authResponse.user.firstName}! Вы успешно зарегистрированы.`);
    }
  } catch (error) {
    console.error('Ошибка при работе с API:', error);
    await ctx.reply('Произошла ошибка. Попробуйте позже.');
  }
});
```

## Обработка ошибок

Все методы AuthService могут выбрасывать исключения. Рекомендуется оборачивать вызовы в try-catch:

```typescript
try {
  const result = await AuthService.checkUserExists(telegramId);
  // Обработка успешного результата
} catch (error) {
  if (error.message.includes('404')) {
    // Пользователь не найден
  } else if (error.message.includes('Backend API configuration is missing')) {
    // Не настроен API
  } else {
    // Другие ошибки
  }
}
```
