# VPN Bot Webhook Setup

Бот переделан для работы с webhook вместо polling через Express.js сервер.

## Изменения

### 1. Установлены зависимости
- `express` - веб-сервер
- `@types/express` - типы для TypeScript

### 2. Структура проекта
- `src/main.ts` - переписан для работы с Express и webhook
- `package.json` - добавлены новые скрипты
- `env.example` - обновлен с настройками webhook

### 3. Новые возможности
- **Express сервер** на порту 3001 (настраивается)
- **Webhook endpoint** `/webhook` для получения обновлений от Telegram
- **Health check** endpoint `/health` для мониторинга
- **Информационный endpoint** `/` с статусом бота
- **Graceful shutdown** с очисткой webhook в режиме разработки

## Настройка

### 1. Скопируйте env.example в .env
```bash
cp env.example .env
```

### 2. Заполните переменные окружения
```env
BOT_TOKEN=your_real_bot_token_here
WEBHOOK_URL=https://yourdomain.com  # Для продакшена
NODE_ENV=development                # development/production
```

### 3. Запуск

#### Режим разработки (локально)
```bash
npm run dev
```
- Автоматически перезапускается при изменениях
- Webhook URL может быть пустым
- При остановке автоматически удаляет webhook

#### Режим разработки с ngrok
1. Установите ngrok: https://ngrok.com/
2. Запустите ngrok: `ngrok http 3001`
3. Скопируйте HTTPS URL в WEBHOOK_URL
4. Запустите бота: `npm run dev`

#### Продакшен
```bash
npm run build
npm start
```

## API Endpoints

- `GET /info` - Информация о боте
- `GET /health` - Health check (JSON с статусом)
- `POST /` - Webhook для Telegram (автоматически, путь настраивается через WEBHOOK_PATH)

## Скрипты

- `npm run dev` - Разработка с автоперезапуском
- `npm run dev:watch` - Разработка с отслеживанием файлов
- `npm run build` - Сборка TypeScript
- `npm run start` - Запуск собранной версии
- `npm run test:webhook` - Тест health endpoint

## Проверка работы

### Health check
```bash
curl http://localhost:3001/health
# или
Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET
```

### Информация о боте
```bash
curl http://localhost:3001/info
```

## Развертывание

### 1. На сервере с доменом
1. Настройте WEBHOOK_URL на ваш домен
2. Используйте reverse proxy (nginx) для HTTPS
3. Запустите в production режиме

### 2. С ngrok (для тестирования)
1. Запустите ngrok: `ngrok http 3001`
2. Установите WEBHOOK_URL в .env
3. Запустите бота

### 3. На облачных платформах
- **Heroku**: PORT берется из process.env.PORT
- **Railway/Render**: WEBAPP_PORT=процесс.env.PORT
- **VPS**: Настройте nginx для proxy_pass

## Отличия от polling версии

| Polling | Webhook |
|---------|---------|
| `bot.launch()` | `app.listen()` + webhook |
| Постоянные запросы к API | Получение через POST |
| Простая настройка | Нужен HTTPS домен |
| Больше нагрузки | Мгновенные обновления |

## Troubleshooting

### Ошибка подключения к webhook
- Проверьте доступность WEBHOOK_URL извне
- Убедитесь что используется HTTPS (для продакшена)
- Проверьте настройки файрвола

### Бот не отвечает
- Проверьте логи сервера
- Убедитесь что webhook установлен: `/health`
- Проверьте токен бота

### Ошибки в development
- Можно оставить WEBHOOK_URL пустым
- Используйте ngrok для тестирования webhook
- При остановке webhook удаляется автоматически
