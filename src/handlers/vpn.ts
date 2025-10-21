import { Telegraf, Context } from 'telegraf';
import { getBackKeyboard } from '../keyboards/payment';
import { editMessageWithImage } from '../utils/messageSender';
import { 
  AuthService, 
  UserFullData, 
  SubscriptionStatus, 
  VpnAccountInfo 
} from '../services/authService';

export function registerVpnHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Мои VPN"
  bot.action('my_vpn', async (ctx) => {
    try {
      // Проверяем настройку бэкенда
      if (!AuthService.isBackendConfigured()) {
        await editMessageWithImage(ctx, 
          '⚠️ <b>Бэкенд API не настроен</b>\n\nОбратитесь к администратору.',
          { reply_markup: getBackKeyboard() }
        );
        await ctx.answerCbQuery();
        return;
      }

      // Показываем загрузку
      await ctx.answerCbQuery('⏳ Загружаем данные...');

      // Получаем telegram ID
      const telegramId = ctx.from?.id.toString();
      if (!telegramId) {
        throw new Error('Telegram ID not found');
      }

      // Получаем полные данные пользователя
      const userData = await AuthService.getUserFullData(telegramId);

      // Форматируем и отправляем сообщение
      const messageText = formatVpnInfoMessage(userData);
      const keyboard = getVpnKeyboard(userData);

      await editMessageWithImage(ctx, messageText, {
        reply_markup: keyboard
      });

    } catch (error) {
      console.error('❌ Error in my_vpn handler:', error);
      
      // Показываем ошибку пользователю
      const errorMessage = error instanceof Error && error.message.includes('404')
        ? '❌ <b>Пользователь не найден</b>\n\nПопробуйте выполнить команду /start'
        : '❌ <b>Ошибка загрузки данных</b>\n\nПопробуйте позже или обратитесь в поддержку.';

      await editMessageWithImage(ctx, errorMessage, {
        reply_markup: getBackKeyboard()
      });
      
      await ctx.answerCbQuery();
    }
  });
}

/**
 * Форматирует сообщение с информацией о VPN в зависимости от статуса подписки
 */
function formatVpnInfoMessage(userData: UserFullData): string {
  const { subscription, vpnAccount } = userData;

  // Заголовок
  let message = '🔐 <b>Мои VPN подключения</b>\n\n';

  // Информация о подписке
  message += formatSubscriptionInfo(subscription);

  // Информация о VPN аккаунте
  if (vpnAccount) {
    message += '\n\n' + formatVpnAccountInfo(vpnAccount);
  } else {
    message += '\n\n❌ <b>VPN аккаунт не найден</b>\n';
    message += '💡 <i>Активируйте подписку, чтобы получить доступ к VPN</i>';
  }

  return message;
}

/**
 * Форматирует информацию о подписке
 */
function formatSubscriptionInfo(subscription: SubscriptionStatus): string {
  let info = '📊 <b>Статус подписки</b>\n';

  // Иконка статуса
  const statusIcon = getStatusIcon(subscription.status);
  const statusText = getStatusText(subscription.status);
  
  info += `${statusIcon} <b>Статус:</b> ${statusText}\n`;
  
  // Тариф (может быть null для истекших подписок)
  if (subscription.type) {
    info += `📦 <b>Тариф:</b> ${getSubscriptionTypeText(subscription.type)}\n`;
  }

  // Информация о времени
  if (subscription.timeLeft) {
    const timeEmoji = subscription.timeLeft.type === 'hours' ? '⏰' : '📅';
    const timeUnit = subscription.timeLeft.type === 'hours' ? 'час.' : 'дн.';
    info += `${timeEmoji} <b>Осталось:</b> ${subscription.timeLeft.value} ${timeUnit}\n`;
    
    // Дата окончания
    const expiryDate = new Date(subscription.timeLeft.expiresAt);
    info += `🗓 <b>Истекает:</b> ${expiryDate.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}\n`;
  } else if (subscription.status === 'expired') {
    // Для истекших подписок показываем сообщение
    info += `⏰ <b>Подписка истекла</b>\n`;
    info += `💡 <i>Продлите подписку для продолжения использования VPN</i>\n`;
  }

  // Информация о трафике для пробного периода
  if (subscription.trialTraffic) {
    info += '\n📈 <b>Использование трафика:</b>\n';
    const traffic = subscription.trialTraffic;
    info += `• Использовано: ${traffic.usedMB.toFixed(2)} MB из ${traffic.limitMB} MB\n`;
    info += `• Осталось: ${traffic.remainingMB.toFixed(2)} MB\n`;
    info += `• Прогресс: ${traffic.usedPercent}%\n`;
    
    // Предупреждение если трафик заканчивается
    if (traffic.usedPercent >= 80) {
      info += '\n⚠️ <i>Трафик заканчивается! Рекомендуем купить подписку.</i>';
    }
  }

  // Призыв к действию для истекших подписок
  if (subscription.status === 'expired') {
    info += '\n\n🛡 <i>Выберите подходящий тариф и продолжайте пользоваться VPN без ограничений!</i>';
  }

  return info;
}

/**
 * Форматирует информацию о VPN аккаунте
 */
function formatVpnAccountInfo(vpnAccount: VpnAccountInfo): string {
  let info = '🌐 <b>Данные для подключения</b>\n\n';

  // Статус активности
  // const activeIcon = vpnAccount.isActive ? '✅' : '❌';
  // const activeText = vpnAccount.isActive ? 'Активен' : 'Неактивен';
  // info += `${activeIcon} <b>Статус:</b> ${activeText}\n\n`;

  // Данные для подключения
  // info += `📧 <b>Email:</b> <code>${vpnAccount.email}</code>\n`;
  // info += `🔑 <b>UUID:</b> <code>${vpnAccount.uuid}</code>\n\n`;

  // VLESS ссылка
  info += `🔗 <b>VLESS ссылка для подключения:</b>\n`;
  info += `<code>${escapeHtml(vpnAccount.link)}</code>\n\n`;
  info += `💡 <i>Нажмите на ссылку выше, чтобы скопировать</i>\n\n`;

  // Инструкция
  info += `📱 <b>Рекомендуемые приложения:</b>\n`;
  info += `• <b>iOS/iPadOS:</b> V2Box (App Store)\n`;
  info += `• <b>Android:</b> v2rayNG (Google Play)\n`;
  info += `• <b>Windows:</b> v2rayN\n`;
  info += `• <b>macOS:</b> V2rayU`;

  return info;
}

/**
 * Получает иконку для статуса подписки
 */
function getStatusIcon(status: string): string {
  switch (status) {
    case 'trial': return '🔹';
    case 'active': return '✅';
    case 'expired': return '⏰';
    case 'cancelled': return '❌';
    default: return '❓';
  }
}

/**
 * Получает текстовое описание статуса
 */
function getStatusText(status: string): string {
  switch (status) {
    case 'trial': return 'Пробный период';
    case 'active': return 'Активна';
    case 'expired': return 'Истекла';
    case 'cancelled': return 'Отменена';
    default: return 'Неизвестно';
  }
}

/**
 * Получает текстовое описание типа подписки
 */
function getSubscriptionTypeText(type: string): string {
  switch (type) {
    case 'trial': return 'Пробный';
    case 'monthly': return 'Месячная (30 дней)';
    case 'quarterly': return 'Квартальная (90 дней)';
    case 'yearly': return 'Годовая (365 дней)';
    default: return type;
  }
}

/**
 * Создает клавиатуру в зависимости от статуса подписки
 */
function getVpnKeyboard(userData: UserFullData) {
  const buttons = [];

  // Если подписка истекла - показываем кнопку покупки
  if (userData.subscription.status === 'expired') {
    buttons.push([
      { text: '⭐ Оплатить звездами', callback_data: 'pay_stars' }
    ]);
  }
  // Если подписка истекает или это триал - показываем кнопку покупки
  else if (userData.subscription.status === 'trial' || 
      (userData.subscription.timeLeft && userData.subscription.timeLeft.value < 3)) {
    buttons.push([
      { text: '⭐ Оплатить звездами', callback_data: 'pay_stars' }
    ]);
  }

  // Кнопка инструкции, если есть VPN аккаунт
  if (userData.vpnAccount) {
    buttons.push([
      { text: '📱 Инструкция по подключению', callback_data: 'connection_guide' }
    ]);
  }

  // Кнопка поддержки и назад
  buttons.push([
    { text: '💬 Поддержка', callback_data: 'support' },
    { text: '⬅️ Назад', callback_data: 'back_to_main' }
  ]);

  return { inline_keyboard: buttons };
}

/**
 * Экранирует HTML спецсимволы
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
