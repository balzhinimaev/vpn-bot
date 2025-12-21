import { Telegraf, Context } from 'telegraf';
import { getStarsKeyboard, getBackKeyboard } from '../keyboards/payment';
import { STARS_PAYMENT_MENU_TEXT, REFERRAL_PROMO_TEXT } from '../utils/texts';
import { config } from '../config';
import { editMessageWithImage } from '../utils/messageSender';
import { AuthService } from '../services/authService';

export function registerPaymentHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Оплатить звездами"
  bot.action('pay_stars', async (ctx) => {
    await editMessageWithImage(ctx, STARS_PAYMENT_MENU_TEXT, {
      reply_markup: getStarsKeyboard()
    });
    await ctx.answerCbQuery();
  });

  // Обработчик акции с приглашением друга
  bot.action('referral_promo', async (ctx) => {
    try {
      const userId = ctx.from?.id || 0;
      
      // Получаем реферальный код с бэкенда
      const referralData = await AuthService.getUserReferralCode(userId.toString());
      
      // Получаем статистику рефералов
      const referralStats = await AuthService.getUserReferralStats(userId.toString());
      
      const referralText = `🎁 <b>Акция: Пригласи друга!</b>

🎯 <b>Как получить 1 день премиума бесплатно:</b>

1️⃣ Скопируйте вашу реферальную ссылку
2️⃣ Отправьте другу
3️⃣ Когда друг зарегистрируется - вы получите 1 день премиума!
4️⃣ <b>30% с каждой продажи на ваш счет!</b>

🔗 <b>Ваша реферальная ссылка:</b>
<code>${referralData.referralLink}</code>

📊 <b>Ваша статистика:</b>
• Приглашено друзей: ${referralStats.stats.totalReferrals}
• Активных рефералов: ${referralStats.stats.activeReferrals}
• Получено бонусного трафика: ${referralStats.stats.totalBonusTrafficMB} MB
• Получено бонусных дней: ${referralStats.stats.totalBonusDays}

💡 <b>Без ограничений:</b>
• Приглашайте сколько угодно друзей
• За каждого получайте 1 день премиума
• Дни суммируются!

🎉 <b>Больше друзей = больше бесплатных дней!</b>`;
      
      await editMessageWithImage(ctx, referralText, {
        reply_markup: getBackKeyboard(),
        parse_mode: 'HTML'
      });
      await ctx.answerCbQuery();
    } catch (error) {
      console.error('❌ Error in referral_promo handler:', error);
      
      // Fallback на статический текст если бэкенд недоступен
      const userId = ctx.from?.id || 0;
      const fallbackText = REFERRAL_PROMO_TEXT.replace('{user_id}', userId.toString());
      
      await editMessageWithImage(ctx, fallbackText, {
        reply_markup: getBackKeyboard(),
        parse_mode: 'HTML'
      });
      await ctx.answerCbQuery();
    }
  });

  // Обработчики выбора тарифа (звезды)
  bot.action('pay_stars_2weeks', async (ctx) => {
    const price = config.STARS_PRICES['2weeks'];
    await handleStarsPayment(ctx, '2weeks', price);
  });

  bot.action('pay_stars_month', async (ctx) => {
    const price = config.STARS_PRICES.month;
    await handleStarsPayment(ctx, 'month', price);
  });

  bot.action('pay_stars_3months', async (ctx) => {
    const price = config.STARS_PRICES['3months'];
    await handleStarsPayment(ctx, '3months', price);
  });
}

async function handleStarsPayment(ctx: Context, period: string, amount: number) {
  const paymentText = `⭐ <b>Оплата VPN звездами Telegram</b>

💰 <b>Сумма:</b> ${amount} ⭐
⏰ <b>Период:</b> ${getPeriodText(period)}

🔄 <i>Создание инвойса...</i>`;

  await editMessageWithImage(ctx, paymentText, {
    reply_markup: getBackKeyboard()
  });
  await ctx.answerCbQuery();

  try {
    // Создаем инвойс через Telegram Stars API
    const invoice = await ctx.telegram.createInvoiceLink({
      title: `VPN подписка - ${getPeriodText(period)}`,
      description: `VPN доступ на ${getPeriodText(period)}. Без ограничений скорости, полная конфиденциальность.`,
      payload: JSON.stringify({
        type: 'vpn_subscription',
        period: period,
        user_id: ctx.from?.id,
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

    const successText = `✅ <b>Инвойс создан!</b>

⭐ <b>Сумма:</b> ${amount} звезд
⏰ <b>Период:</b> ${getPeriodText(period)}

🔗 <b>Ссылка для оплаты:</b>
${invoice}

💡 <i>Нажмите на ссылку для оплаты звездами Telegram</i>
⚠️ <i>После оплаты данные для подключения придут автоматически</i>`;

    await editMessageWithImage(ctx, successText, {
      reply_markup: getBackKeyboard()
    });

  } catch (error) {
    console.error('Ошибка создания инвойса:', error);
    
    const errorText = `❌ <b>Ошибка создания инвойса</b>

😔 Произошла ошибка при создании ссылки для оплаты.

🔄 Попробуйте еще раз или обратитесь в поддержку.`;

    await editMessageWithImage(ctx, errorText, {
      reply_markup: getBackKeyboard()
    });
  }
}

function getPeriodText(period: string): string {
  switch (period) {
    case '2weeks': return '14 дней';
    case 'month': return '1 месяц';
    case '3months': return '3 месяца';
    default: return period;
  }
}
