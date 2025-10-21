import { Telegraf, Context } from 'telegraf';
import { getBackKeyboard } from '../keyboards/payment';
import { ADVANTAGES_TEXT } from '../utils/texts';
import { editMessageWithImage } from '../utils/messageSender';

export function registerAdvantagesHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Преимущества"
  bot.action('advantages', async (ctx) => {
    await editMessageWithImage(ctx, ADVANTAGES_TEXT, {
      reply_markup: getBackKeyboard()
    });
    await ctx.answerCbQuery();
  });
}
