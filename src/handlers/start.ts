import { Telegraf, Context } from 'telegraf';
import { getMainKeyboard } from '../keyboards/main';
import { MAIN_MENU_TEXT } from '../utils/texts';
import { sendMessageWithImage, editMessageWithImage } from '../utils/messageSender';
import { AuthService, UserRegistrationData, AuthResponse } from '../services/authService';

export function registerStartHandlers(bot: Telegraf<Context>) {
  // Обработчик команды /start
  bot.start(async (ctx) => {
    try {
      let trialMessageSent = false;
      let referralCode: string | undefined;
      
      // Извлекаем реферальный код из параметров команды
      const startPayload = ctx.startPayload;
      if (startPayload && startPayload.startsWith('ref_')) {
        referralCode = startPayload;
        console.log('🎁 Referral code detected:', referralCode);
      }
      
      // Проверяем существование пользователя и регистрируем только если нужно
      if (AuthService.isBackendConfigured()) {
        try {
          // Сначала проверяем, существует ли пользователь
          const userCheck = await AuthService.checkUserExists(ctx.from.id.toString());
          
          let authResponse: AuthResponse;
          
          if (userCheck.exists) {
            console.log('✅ ===== ПОЛЬЗОВАТЕЛЬ УЖЕ СУЩЕСТВУЕТ =====');
            console.log('🆔 ID пользователя:', userCheck.userId);
            console.log('👤 Telegram ID:', ctx.from.id);
            console.log('⏰ Время проверки:', new Date().toLocaleString('ru-RU'));
            console.log('=====================================');
            
            // Получаем полные данные существующего пользователя
            const userFullData = await AuthService.getUserFullData(ctx.from.id.toString());
            
            // Создаем AuthResponse из существующих данных
            authResponse = {
              accessToken: '', // Будет получен отдельно если нужен
              refreshToken: '', // Будет получен отдельно если нужен
              user: {
                id: userFullData.user.id,
                telegramId: userFullData.user.telegramId,
                username: userFullData.user.username,
                firstName: userFullData.user.firstName,
                lastName: userFullData.user.lastName,
                isPremium: userFullData.user.isPremium,
                telegram_min_app_opened: false,
                subscriptionStatus: userFullData.subscription.status,
                trialEndsAt: userFullData.subscription.timeLeft?.expiresAt,
                referralCount: 0 // Можно получить отдельно если нужно
              },
              vlessAccount: userFullData.vpnAccount ? {
                id: userFullData.vpnAccount.id,
                uuid: userFullData.vpnAccount.uuid,
                email: userFullData.vpnAccount.email,
                link: userFullData.vpnAccount.link,
                port: 443, // Стандартный порт
                security: 'auto',
                expiresAt: userFullData.vpnAccount.expiresAt
              } : undefined
            };
          } else {
            console.log('🆕 ===== РЕГИСТРАЦИЯ НОВОГО ПОЛЬЗОВАТЕЛЯ =====');
            console.log('👤 Telegram ID:', ctx.from.id);
            console.log('⏰ Время регистрации:', new Date().toLocaleString('ru-RU'));
            console.log('=====================================');
            
            // Регистрируем нового пользователя
            const userData: UserRegistrationData = {
              telegramId: ctx.from.id.toString(),
              username: ctx.from.username,
              firstName: ctx.from.first_name,
              lastName: ctx.from.last_name,
              languageCode: ctx.from.language_code,
              isPremium: ctx.from.is_premium || false,
              referralCode: referralCode
            };
            
            authResponse = await AuthService.registerUser(userData);
          }
          
          // Подробное логирование ответа от сервера
          if (userCheck.exists) {
            console.log('🎉 ===== ДАННЫЕ ПОЛЬЗОВАТЕЛЯ =====');
            console.log('✅ Статус: Пользователь найден в системе');
          } else {
            console.log('🎉 ===== РЕГИСТРАЦИЯ ПОЛЬЗОВАТЕЛЯ =====');
            console.log('✅ Статус: Успешно зарегистрирован');
          }
          console.log('🆔 ID пользователя:', authResponse.user.id);
          console.log('👤 Telegram ID:', authResponse.user.telegramId);
          console.log('📝 Username:', authResponse.user.username || 'не указан');
          console.log('👋 Имя:', authResponse.user.firstName || 'не указано');
          console.log('👋 Фамилия:', authResponse.user.lastName || 'не указана');
          console.log('⭐ Premium:', authResponse.user.isPremium ? 'Да' : 'Нет');
          console.log('🔐 Access Token получен:', authResponse.accessToken ? 'Да' : 'Нет');
          console.log('🔄 Refresh Token получен:', authResponse.refreshToken ? 'Да' : 'Нет');
          
          // Дополнительная информация о подписке
          if (authResponse.user.subscriptionStatus) {
            console.log('📊 Статус подписки:', authResponse.user.subscriptionStatus);
          }
          if (authResponse.user.trialEndsAt) {
            console.log('⏳ Пробный период до:', new Date(authResponse.user.trialEndsAt).toLocaleString('ru-RU'));
          }
          
          // Информация о реферальной системе
          if (authResponse.user.referralCode) {
            console.log('🎁 Реферальный код пользователя:', authResponse.user.referralCode);
          }
          if (authResponse.user.referredBy) {
            console.log('👥 Приглашен пользователем:', authResponse.user.referredBy);
          }
          if (authResponse.user.referralCount !== undefined) {
            console.log('📈 Количество рефералов:', authResponse.user.referralCount);
          }
          if (authResponse.referral) {
            console.log('🎁 ===== РЕФЕРАЛЬНАЯ СИСТЕМА =====');
            console.log('✅ Статус реферала:', authResponse.referral.success ? 'Успешно' : 'Ошибка');
            if (authResponse.referral.error) {
              console.log('❌ Ошибка реферала:', authResponse.referral.error);
            }
            console.log('=============================');
          }
          
          // Информация о VLESS аккаунте
          if (authResponse.vlessAccount) {
            console.log('🌐 ===== VLESS АККАУНТ =====');
            console.log('🆔 VLESS ID:', authResponse.vlessAccount.id);
            console.log('🔑 UUID:', authResponse.vlessAccount.uuid);
            console.log('📧 Email:', authResponse.vlessAccount.email);
            console.log('🔌 Порт:', authResponse.vlessAccount.port);
            console.log('🔒 Безопасность:', authResponse.vlessAccount.security);
            console.log('⏰ Истекает:', new Date(authResponse.vlessAccount.expiresAt).toLocaleString('ru-RU'));
            console.log('🔗 VLESS ссылка:', authResponse.vlessAccount.link);
            console.log('=============================');
          }
          
          console.log('⏰ Время регистрации:', new Date().toLocaleString('ru-RU'));
          console.log('📋 Полный ответ сервера:', JSON.stringify(authResponse, null, 2));
          console.log('=====================================');
          
          // Сохраняем токены и данные в контексте для дальнейшего использования
          ctx.session = ctx.session || {};
          if (authResponse.accessToken) {
            ctx.session.accessToken = authResponse.accessToken;
          }
          if (authResponse.refreshToken) {
            ctx.session.refreshToken = authResponse.refreshToken;
          }
          ctx.session.userId = authResponse.user.id;
          
          // Сохраняем VLESS данные если они есть
          if (authResponse.vlessAccount) {
            ctx.session.vlessAccount = authResponse.vlessAccount;
            console.log('💾 VLESS данные сохранены в сессии');
          }

          // Сообщение пользователю о пробном периоде и мгновенной VLESS-ссылке
          if (authResponse.user.subscriptionStatus === 'trial' && authResponse.vlessAccount?.link) {
            const remaining = authResponse.user.trialEndsAt
              ? formatRemainingTime(authResponse.user.trialEndsAt)
              : '24 часа';
            const vlessLinkEscaped = escapeHtml(authResponse.vlessAccount.link);

            const trialText = `🎁 <b>Пробный доступ активирован!</b>

⏳ <b>Осталось:</b> ${remaining}

🔥 <b>Что вы получаете уже сейчас:</b>
• Безлимитная скорость и стабильность
• Полная конфиденциальность и защита данных
• Доступ к любимым сайтам и приложениям

🌐 <b>Ваша VLESS ссылка для подключения:</b>
<code>${vlessLinkEscaped}</code>

💡 <i>Нажмите на ссылку выше, чтобы скопировать. Затем вставьте в VPN приложение.</i>

📱 Не знаете как подключиться? Нажмите «Инструкция по подключению»`;

            await sendMessageWithImage(ctx, trialText, {
              reply_markup: {
                inline_keyboard: [
                  [
                    { text: '⭐ Оплатить звездами', callback_data: 'pay_stars' }
                  ],
                  [
                    { text: '📱 Инструкция по подключению', callback_data: 'connection_guide' }
                  ],
                  [
                    { text: '⬅️ Главное меню', callback_data: 'back_to_main' }
                  ]
                ]
              }
            });

            trialMessageSent = true;
          }
        } catch (error) {
          console.log('❌ ===== ОШИБКА РЕГИСТРАЦИИ =====');
          console.error('❌ Статус: Регистрация не удалась');
          console.error('🔧 Причина:', error instanceof Error ? error.message : 'Неизвестная ошибка');
          console.error('📊 Тип ошибки:', error instanceof Error ? error.constructor.name : typeof error);
          console.error('⏰ Время ошибки:', new Date().toLocaleString('ru-RU'));
          console.log('=====================================');
          // Продолжаем работу даже если регистрация не удалась
        }
      } else {
        console.log('⚠️ ===== РЕЖИМ РАЗРАБОТКИ =====');
        console.log('⚠️ Статус: Бэкэнд API не настроен');
        console.log('🔧 Регистрация пропущена');
        console.log('🔄 Бот работает в автономном режиме');
        console.log('⏰ Время:', new Date().toLocaleString('ru-RU'));
        console.log('=====================================');
      }

      // Отправляем главное меню, если не отправляли триальное сообщение
      if (!trialMessageSent) {
        await sendMessageWithImage(ctx, MAIN_MENU_TEXT, {
          reply_markup: getMainKeyboard()
        });
      }
    } catch (error) {
      console.error('❌ Error in start handler:', error);
      // Отправляем главное меню даже при ошибке
      await sendMessageWithImage(ctx, MAIN_MENU_TEXT, {
        reply_markup: getMainKeyboard()
      });
    }
  });

  // Обработчик кнопки "Назад в главное меню"
  bot.action('back_to_main', async (ctx) => {
    await editMessageWithImage(ctx, MAIN_MENU_TEXT, {
      reply_markup: getMainKeyboard()
    });
    await ctx.answerCbQuery();
  });

  // Обработчик кнопки "Инструкция по подключению"
  bot.action('connection_guide', async (ctx) => {
    try {
      await ctx.answerCbQuery();
      
      // Пытаемся получить актуальные данные с бэкенда
      let vlessLink: string | null = null;
      
      if (AuthService.isBackendConfigured() && ctx.from?.id) {
        try {
          const vpnAccount = await AuthService.getUserVpnAccount(ctx.from.id.toString());
          vlessLink = vpnAccount?.link || null;
        } catch (error) {
          console.log('⚠️ Failed to fetch VPN account from backend, trying session:', error);
        }
      }
      
      // Если не получили с бэкенда, пробуем из сессии
      if (!vlessLink) {
        vlessLink = ctx.session?.vlessAccount?.link || null;
      }
      
      if (!vlessLink) {
        await ctx.answerCbQuery('❌ VLESS ссылка не найдена. Обратитесь в поддержку.', { show_alert: true });
        return;
      }

      const guideText = `📱 <b>Инструкция по подключению</b>

<b>Шаг 1: Скачайте приложение</b>
• iPhone/iPad: V2Box (App Store)
• Android: v2rayNG (Google Play)
• Windows: v2rayN
• macOS: V2rayU

<b>Шаг 2: Скопируйте вашу ссылку</b>
<code>${escapeHtml(vlessLink)}</code>

<b>Шаг 3: Добавьте в приложение</b>
1. Откройте приложение
2. Нажмите "+" или "Добавить"
3. Выберите "Импорт из буфера обмена" или вставьте ссылку
4. Нажмите "Подключиться"

✅ <b>Готово! Интернет без ограничений!</b>

❓ Возникли проблемы? Напишите в поддержку!`;
      
      await ctx.reply(guideText, {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '💬 Поддержка', callback_data: 'support' },
              { text: '⭐ Оплатить звездами', callback_data: 'pay_stars' }
            ],
            [
              { text: '⬅️ Главное меню', callback_data: 'back_to_main' }
            ]
          ]
        }
      });
    } catch (error) {
      console.error('❌ Error in connection_guide handler:', error);
      await ctx.reply('❌ Произошла ошибка. Попробуйте позже или обратитесь в поддержку.');
    }
  });
}

// Форматирует оставшееся время до окончания триала в читабельный вид
function formatRemainingTime(isoDate: string): string {
  const end = new Date(isoDate).getTime();
  const now = Date.now();
  let ms = Math.max(0, end - now);

  const days = Math.floor(ms / (24 * 60 * 60 * 1000));
  ms -= days * 24 * 60 * 60 * 1000;
  const hours = Math.floor(ms / (60 * 60 * 1000));
  ms -= hours * 60 * 60 * 1000;
  const minutes = Math.floor(ms / (60 * 1000));

  if (days > 0) {
    return `${days} дн. ${hours} ч.`;
  }
  if (hours > 0) {
    return `${hours} ч. ${minutes} мин.`;
  }
  return `${Math.max(1, minutes)} мин.`;
}

// Экранирует спецсимволы HTML (нужно для безопасного вывода ссылки в <code>)
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
