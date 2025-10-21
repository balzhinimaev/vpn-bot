# XRP Invoice API Documentation

## Обзор

API для создания инвойсов в XRP (звезды Telegram) и получения ссылок на оплату для VPN бота.

## Эндпоинты

### 1. Создание XRP инвойса

**POST** `/api/create-xrp-invoice`

Создает инвойс для оплаты звездами Telegram.

#### Параметры запроса

```json
{
  "period": "month|3months|6months",
  "amount": 199,
  "user_id": 123456789
}
```

#### Параметры

- `period` (string, обязательный) - Период подписки: `month`, `3months`, `6months`
- `amount` (number, обязательный) - Сумма в звездах Telegram
- `user_id` (number, обязательный) - ID пользователя Telegram

#### Ответ при успехе

```json
{
  "success": true,
  "invoice_url": "https://t.me/invoice/...",
  "period": "month",
  "amount": 199,
  "currency": "XTR"
}
```

#### Ответ при ошибке

```json
{
  "error": "Missing required fields: period, amount, user_id"
}
```

### 2. Информация о платежах

**GET** `/api/payment-info`

Возвращает информацию о доступных тарифах и валютах.

#### Ответ

```json
{
  "regular_prices": {
    "month": 199,
    "3months": 500,
    "6months": 900
  },
  "xrp_prices": {
    "month": 199,
    "3months": 500,
    "6months": 900
  },
  "currencies": {
    "regular": "RUB",
    "xrp": "XTR"
  }
}
```

## Примеры использования

### Создание инвойса для месячной подписки

```bash
curl -X POST http://localhost:3001/api/create-xrp-invoice \
  -H "Content-Type: application/json" \
  -d '{
    "period": "month",
    "amount": 199,
    "user_id": 123456789
  }'
```

### Создание инвойса для 3-месячной подписки

```bash
curl -X POST http://localhost:3001/api/create-xrp-invoice \
  -H "Content-Type: application/json" \
  -d '{
    "period": "3months",
    "amount": 500,
    "user_id": 123456789
  }'
```

## Telegram Bot Integration

### Обработчики в боте

1. **`pay_xrp`** - Переход к меню оплаты звездами
2. **`pay_xrp_month`** - Оплата месячной подписки звездами
3. **`pay_xrp_3months`** - Оплата 3-месячной подписки звездами
4. **`pay_xrp_6months`** - Оплата 6-месячной подписки звездами

### Обработка платежей

- **`pre_checkout_query`** - Подтверждение платежа перед обработкой
- **`successful_payment`** - Обработка успешного платежа и выдача VPN данных

## Конфигурация

### Переменные окружения

Добавьте в ваш `.env` файл:

```env
# Telegram Bot Token (уже должен быть)
BOT_TOKEN=your_bot_token_here

# Остальные настройки остаются без изменений
```

### Тарифы

Тарифы настраиваются в `src/config.ts`:

```typescript
export const XRP_PRICES: XRPPrices = {
  month: 199, // 199 звезд за месяц
  '3months': 500, // 500 звезд за 3 месяца
  '6months': 900 // 900 звезд за 6 месяцев
};
```

## Безопасность

1. **Валидация данных** - Все входные параметры проверяются
2. **Проверка сумм** - Сумма должна соответствовать выбранному периоду
3. **Payload шифрование** - Данные платежа передаются в зашифрованном виде

## Обработка ошибок

API возвращает соответствующие HTTP коды:

- `200` - Успешный запрос
- `400` - Ошибка валидации данных
- `500` - Внутренняя ошибка сервера

## Логирование

Все операции логируются в консоль:

- Создание инвойсов
- Обработка платежей
- Ошибки

## Тестирование

Для тестирования используйте:

```bash
# Проверка здоровья сервера
curl http://localhost:3001/health

# Получение информации о платежах
curl http://localhost:3001/api/payment-info
```

## Примечания

1. **Telegram Stars** - Валюта XTR используется для звезд Telegram
2. **Provider Token** - Для Telegram Stars не требуется provider_token
3. **Суммы** - Для Telegram Stars сумма указывается в звездах (НЕ нужно умножать на 100)
4. **VPN Данные** - Генерируются автоматически после успешной оплаты
5. **Отличие от обычных платежей** - Обычные платежи требуют суммы в копейках, но Telegram Stars работают напрямую со звездами
