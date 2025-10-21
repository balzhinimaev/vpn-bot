import { Telegraf, Context } from 'telegraf';
import { getBackKeyboard } from '../keyboards/payment';
import { GIFT_TEXT } from '../utils/texts';
import { editMessageWithImage } from '../utils/messageSender';

export function registerGiftHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Подарить другу"
  bot.action('gift', async (ctx) => {
    await editMessageWithImage(ctx, GIFT_TEXT, {
      reply_markup: getBackKeyboard()
    });
    await ctx.answerCbQuery();
  });
}
