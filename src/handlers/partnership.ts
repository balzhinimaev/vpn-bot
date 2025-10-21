import { Telegraf, Context } from 'telegraf';
import { getBackKeyboard } from '../keyboards/payment';
import { PARTNERSHIP_TEXT } from '../utils/texts';
import { editMessageWithImage } from '../utils/messageSender';
import { AuthService } from '../services/authService';

export function registerPartnershipHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Партнерка"
  bot.action('partnership', async (ctx) => {
    try {
      const userId = ctx.from?.id || 0;
      
      // Получаем реальную статистику рефералов с бэкенда
      let referralStats = null;
      let referralCode = null;
      
      if (AuthService.isBackendConfigured()) {
        try {
          // Получаем реферальный код пользователя
          const referralCodeData = await AuthService.getUserReferralCode(userId.toString());
          referralCode = referralCodeData.referralCode;
          
          // Получаем статистику рефералов
          referralStats = await AuthService.getUserReferralStats(userId.toString());
          
          console.log('📊 ===== СТАТИСТИКА РЕФЕРАЛОВ =====');
          console.log('👤 Telegram ID:', userId);
          console.log('🎁 Реферальный код:', referralCode);
          console.log('📈 Всего рефералов:', referralStats.stats.totalReferrals);
          console.log('✅ Активных рефералов:', referralStats.stats.activeReferrals);
          console.log('💾 Бонусный трафик (MB):', referralStats.stats.totalBonusTrafficMB);
          console.log('⏰ Бонусные дни:', referralStats.stats.totalBonusDays);
          console.log('=====================================');
        } catch (error) {
          console.error('❌ Ошибка получения статистики рефералов:', error);
          // Продолжаем с дефолтными значениями
        }
      }
      
      // Формируем текст с реальными данными
      const totalReferrals = referralStats?.stats.totalReferrals || 0;
      const activeReferrals = referralStats?.stats.activeReferrals || 0;
      const bonusTrafficMB = referralStats?.stats.totalBonusTrafficMB || 0;
      const bonusDays = referralStats?.stats.totalBonusDays || 0;
      const userReferralCode = referralCode || `ref_${userId}`;
      
      // Рассчитываем конверсию (активные / общие * 100)
      const conversionRate = totalReferrals > 0 ? Math.round((activeReferrals / totalReferrals) * 100) : 0;
      
      const partnershipText = `🤝 <b>Партнерская программа</b>

💰 <b>Зарабатывайте с нами!</b>

🎁 <b>АКЦИЯ: Пригласи друга - получи 1 день премиума!</b>
Каждый приглашенный друг = 1 день бесплатного VPN!

📈 <b>Условия партнерки:</b>
• 30% с каждой продажи
• Выплаты каждую неделю в звездах Telegram
• Минимум для вывода: 500 ⭐

🔗 <b>Ваша партнерская ссылка:</b>
<code>https://t.me/${process.env.BOT_USERNAME || 'sorry_vpn_bot'}?start=${userReferralCode}</code>

📊 <b>Ваша статистика:</b>
• Привлечено: ${totalReferrals} человек
• Активных: ${activeReferrals} человек
• Бонусный трафик: ${bonusTrafficMB} MB
• Бонусные дни: ${bonusDays} дней
• Конверсия: ${conversionRate}%

💡 <b>Как привлекать клиентов:</b>
• Делитесь ссылкой в соцсетях
• Рассказывайте друзьям
• Создавайте контент о VPN

🎉 <b>Чем больше друзей - тем больше бонусов!</b>`;
      
      await editMessageWithImage(ctx, partnershipText, {
        reply_markup: getBackKeyboard()
      });
      await ctx.answerCbQuery();
    } catch (error) {
      console.error('❌ Error in partnership handler:', error);
      await ctx.answerCbQuery('❌ Произошла ошибка при загрузке статистики');
    }
  });
}
