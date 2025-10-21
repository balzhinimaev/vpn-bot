import { Telegraf, session } from 'telegraf';
import type { InlineKeyboardButton } from 'telegraf/types';
import express from 'express';
import { config } from './config';
import './types/session'; // Импортируем типы сессий

// Импортируем обработчики
import { registerStartHandlers } from './handlers/start';
import { registerPaymentHandlers } from './handlers/payment';
import { registerSupportHandlers } from './handlers/support';
import { registerVpnHandlers } from './handlers/vpn';
import { registerPartnershipHandlers } from './handlers/partnership';
import { registerGiftHandlers } from './handlers/gift';
import { registerAdvantagesHandlers } from './handlers/advantages';
import { registerReviewsHandlers } from './handlers/reviews';

// Создаем экземпляр бота
const bot = new Telegraf(config.BOT_TOKEN);

// Добавляем поддержку сессий
bot.use(session());

// Создаем Express приложение
const app = express();

// Регистрируем обработчики
registerStartHandlers(bot);
registerPaymentHandlers(bot);
registerSupportHandlers(bot);
registerVpnHandlers(bot);
registerPartnershipHandlers(bot);
registerGiftHandlers(bot);
registerAdvantagesHandlers(bot);
registerReviewsHandlers(bot);

// Обработчик для получения file_id изображения
bot.on('photo', async (ctx) => {
  const photo = ctx.message.photo;
  const fileId = photo[photo.length - 1].file_id; // Берем самое большое разрешение
  
  console.log('📸 Получено изображение!');
  console.log('🆔 File ID:', fileId);
  console.log('📊 Размеры изображения:', photo.map(p => `${p.width}x${p.height}`));
  
  await ctx.reply(`✅ File ID получен: <code>${fileId}</code>`, {
    parse_mode: 'HTML'
  });
});

// Обработчик для получения file_id видео
bot.on('video', async (ctx) => {
  const video = ctx.message.video;
  const fileId = video.file_id;
  
  console.log('🎥 Получено видео!');
  console.log('🆔 File ID:', fileId);
  console.log('📊 Размеры видео:', `${video.width}x${video.height}`);
  console.log('⏱️ Длительность:', `${video.duration} сек`);
  console.log('📦 Размер файла:', video.file_size ? `${Math.round(video.file_size / 1024)} KB` : 'неизвестно');
  
  await ctx.reply(`✅ Video File ID получен: <code>${fileId}</code>\n📊 ${video.width}x${video.height}, ${video.duration}с`, {
    parse_mode: 'HTML'
  });
});

// Обработчик ошибок
bot.catch((err, ctx) => {
  console.error(`Error for ${ctx.updateType}:`, err);
});

// Настраиваем middleware для Express
app.use(express.json());

// Логгирование всех запросов (для отладки)
// app.use((req, res, next) => {
  // console.log(`📥 ${req.method} ${req.path} от ${req.ip}`);
  // next();
// });

// Webhook endpoint для Telegram
app.post(config.WEBHOOK_PATH, (req, res) => {
  // console.log('📨 Получен webhook запрос от Telegram');
  // console.log('🎯 Путь:', req.path);
  // console.log('📋 Headers:', Object.keys(req.headers));
  // console.log('💾 Body type:', typeof req.body);
  
  try {
    bot.handleUpdate(req.body);
    res.sendStatus(200);
    // console.log('✅ Webhook обработан успешно');
  } catch (error) {
    console.error('❌ Ошибка обработки webhook:', error);
    res.sendStatus(500);
  }
});

// Обработчик успешных платежей через Telegram Stars
bot.on('pre_checkout_query', async (ctx) => {
  console.log('💳 Получен pre_checkout_query:', ctx.preCheckoutQuery);
  
  try {
    // Подтверждаем платеж
    await ctx.answerPreCheckoutQuery(true);
    console.log('✅ Pre-checkout query подтвержден');
  } catch (error) {
    console.error('❌ Ошибка подтверждения pre-checkout:', error);
    await ctx.answerPreCheckoutQuery(false, 'Ошибка обработки платежа');
  }
});

// Обработчик успешных платежей
bot.on('successful_payment', async (ctx) => {
  console.log('💰 Получен successful_payment:', ctx.message.successful_payment);
  
  try {
    const payment = ctx.message.successful_payment;
    const payload = JSON.parse(payment.invoice_payload);
    
    console.log('💰 Payload:', payload);
    console.log('💰 Payment:', payment);

    if (payload.type === 'vpn_subscription') {
      // Генерируем данные для VPN
      const vpnCredentials = generateVPNCredentials(payload.user_id, payload.period);
      
      const successText = `🎉 <b>Оплата прошла успешно!</b>

⭐ <b>Период:</b> ${getPeriodText(payload.period)}
💰 <b>Сумма:</b> ${payment.total_amount} звезд

🔐 <b>Ваши данные для VPN:</b>
👤 <b>Логин:</b> <code>${vpnCredentials.username}</code>
🔑 <b>Пароль:</b> <code>${vpnCredentials.password}</code>
🌐 <b>Сервер:</b> <code>${vpnCredentials.server}</code>

📱 <b>Скачать приложение:</b>
• <b>Android:</b> <a href="https://play.google.com/store/apps/details?id=com.v2ray.ang">V2RayNG</a>
• <b>iOS:</b> <a href="https://apps.apple.com/app/v2box-v2ray-client/id6446814690">V2Box</a>

⚠️ <i>Сохраните эти данные в надежном месте!</i>`;

      // Формируем клавиатуру с кнопками
      const keyboard: InlineKeyboardButton[][] = [
        [{ text: "🔐 Мои VPN данные", callback_data: "my_vpn" }],
        [{ text: "⬅️ Главное меню", callback_data: "back_to_main" }]
      ];

      // Добавляем кнопку поддержки, если указан контакт в конфиге
      if (config.SUPPORT_TELEGRAM) {
        keyboard.push([{ text: "💬 Поддержка", url: `https://t.me/${config.SUPPORT_TELEGRAM}` }]);
      }

      await ctx.reply(successText, {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: keyboard
        }
      });
    }
  } catch (error) {
    console.error('❌ Ошибка обработки successful_payment:', error);
    await ctx.reply('❌ Произошла ошибка при обработке платежа. Обратитесь в поддержку.');
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Информационный endpoint
app.get('/info', (req, res) => {
  res.json({
    message: 'VPN Telegram Bot Server',
    webhook_path: config.WEBHOOK_PATH,
    status: 'running'
  });
});

// Эндпоинт для создания инвойса оплаты звездами
app.post('/api/create-stars-invoice', async (req, res) => {
  try {
    const { period, amount, user_id } = req.body;

    // Валидация входных данных
    if (!period || !amount || !user_id) {
      return res.status(400).json({
        error: 'Missing required fields: period, amount, user_id'
      });
    }

    // Проверяем валидность периода
    const validPeriods = ['week', '2weeks', 'month'];
    if (!validPeriods.includes(period)) {
      return res.status(400).json({
        error: 'Invalid period. Must be one of: week, 2weeks, month'
      });
    }

    // Проверяем соответствие суммы и периода
    const expectedAmount = config.STARS_PRICES[period as keyof typeof config.STARS_PRICES];
    if (amount !== expectedAmount) {
      return res.status(400).json({
        error: `Invalid amount for period ${period}. Expected: ${expectedAmount}`
      });
    }

    // Создаем инвойс через Telegram Bot API
    const invoice = await bot.telegram.createInvoiceLink({
      title: `VPN подписка - ${getPeriodText(period)}`,
      description: `VPN доступ на ${getPeriodText(period)}. Без ограничений скорости, полная конфиденциальность.`,
      payload: JSON.stringify({
        type: 'vpn_subscription',
        period: period,
        user_id: user_id,
        timestamp: Date.now()
      }),
      provider_token: '', // Для Telegram Stars не нужен provider_token
      currency: 'XTR', // Telegram Stars currency
      prices: [
        {
          label: `VPN ${getPeriodText(period)}`,
          amount: amount // Для Telegram Stars сумма в звездах, не нужно умножать на 100
        }
      ]
    });

    res.json({
      success: true,
      invoice_url: invoice,
      period: period,
      amount: amount,
      currency: 'XTR'
    });

  } catch (error) {
    console.error('Ошибка создания инвойса:', error);
    res.status(500).json({
      error: 'Failed to create invoice',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Эндпоинт для получения информации о платежах
app.get('/api/payment-info', (req, res) => {
  res.json({
    stars_prices: config.STARS_PRICES,
    currency: 'XTR'
  });
});

// Вспомогательная функция для получения текста периода
function getPeriodText(period: string): string {
  switch (period) {
    case 'week': return '1 неделя';
    case '2weeks': return '2 недели';
    case 'month': return '1 месяц';
    default: return period;
  }
}

// Функция для генерации VPN данных
function generateVPNCredentials(userId: number, period: string) {
  const timestamp = Date.now();
  const username = `user_${userId}_${timestamp}`;
  const password = `pass_${Math.random().toString(36).substring(2, 15)}`;
  const server = 'vpn.example.com'; // Замените на ваш реальный сервер
  
  return {
    username,
    password,
    server,
    period,
    expiresAt: new Date(Date.now() + getPeriodDuration(period))
  };
}

// Функция для получения длительности периода в миллисекундах
function getPeriodDuration(period: string): number {
  switch (period) {
    case 'week': return 7 * 24 * 60 * 60 * 1000; // 7 дней
    case '2weeks': return 14 * 24 * 60 * 60 * 1000; // 14 дней
    case 'month': return 30 * 24 * 60 * 60 * 1000; // 30 дней
    default: return 7 * 24 * 60 * 60 * 1000;
  }
}

// Запускаем бота и сервер
async function startBot() {
  try {
    console.log('🚀 Запуск VPN бота с webhook...');
    
    // Устанавливаем команды бота
    await bot.telegram.setMyCommands([
      { command: 'start', description: 'Главное меню' },
      { command: 'help', description: 'Помощь' }
    ]);

    // Устанавливаем webhook URL
    if (config.WEBHOOK_URL) {
      const webhookUrl = `${config.WEBHOOK_URL}${config.WEBHOOK_PATH}`;
      await bot.telegram.setWebhook(webhookUrl);
      console.log(`🔗 Webhook установлен: ${webhookUrl}`);
    } else {
      console.warn('⚠️ WEBHOOK_URL не установлен, используется режим разработки');
    }

    // Запускаем Express сервер
    app.listen(config.WEBAPP_PORT, config.WEBAPP_HOST, () => {
      console.log('✅ VPN бот успешно запущен!');
      console.log(`🌐 Сервер запущен на http://${config.WEBAPP_HOST}:${config.WEBAPP_PORT}`);
      console.log(`📱 Бот работает в режиме webhook`);
      console.log(`🎯 Webhook endpoint: ${config.WEBHOOK_PATH}`);
    });
    
    // Graceful shutdown
    const shutdown = async () => {
      console.log('\n🛑 Остановка сервера...');
      try {
        // Удаляем webhook при остановке (в режиме разработки)
        if (process.env.NODE_ENV === 'development') {
          await bot.telegram.deleteWebhook();
          console.log('🗑️ Webhook удален');
        }
        process.exit(0);
      } catch (error) {
        console.error('❌ Ошибка при остановке:', error);
        process.exit(1);
      }
    };

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
    
  } catch (error) {
    console.error('❌ Ошибка при запуске бота:', error);
    process.exit(1);
  }
}

// Запускаем бота
startBot();
