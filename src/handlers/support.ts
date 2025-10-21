import { Telegraf, Context } from 'telegraf';
import { getBackKeyboard } from '../keyboards/payment';
import { SUPPORT_TEXT } from '../utils/texts';
import { editMessageWithImage } from '../utils/messageSender';

export function registerSupportHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Поддержка"
  bot.action('support', async (ctx) => {
    await editMessageWithImage(ctx, SUPPORT_TEXT, {
      reply_markup: getBackKeyboard()
    });
    await ctx.answerCbQuery();
  });
}
