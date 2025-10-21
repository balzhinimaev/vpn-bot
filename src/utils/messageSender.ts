import { Context } from 'telegraf';
import { config } from '../config';

/**
 * Отправляет сообщение с изображением
 * @param ctx - контекст Telegraf
 * @param text - текст сообщения
 * @param options - дополнительные опции (клавиатура, parse_mode и т.д.)
 */
export async function sendMessageWithImage(
  ctx: Context, 
  text: string, 
  options: any = {}
) {
  try {
    // Если есть file_id изображения, отправляем с фото
    if (config.DEFAULT_IMAGE_FILE_ID) {
      return await ctx.replyWithPhoto(config.DEFAULT_IMAGE_FILE_ID, {
        caption: text,
        parse_mode: 'HTML',
        ...options
      });
    } else {
      // Если нет изображения, отправляем обычное сообщение
      return await ctx.reply(text, {
        parse_mode: 'HTML',
        ...options
      });
    }
  } catch (error) {
    console.error('Ошибка при отправке сообщения с изображением:', error);
    // Fallback - отправляем обычное сообщение
    return await ctx.reply(text, {
      parse_mode: 'HTML',
      ...options
    });
  }
}

/**
 * Редактирует сообщение с изображением
 * @param ctx - контекст Telegraf
 * @param text - новый текст сообщения
 * @param options - дополнительные опции
 */
export async function editMessageWithImage(
  ctx: Context, 
  text: string, 
  options: any = {}
) {
  try {
    // Если есть file_id изображения, пытаемся отредактировать как фото
    if (config.DEFAULT_IMAGE_FILE_ID) {
      try {
        // Пытаемся отредактировать существующее сообщение с фото
        return await ctx.editMessageMedia({
          type: 'photo',
          media: config.DEFAULT_IMAGE_FILE_ID,
          caption: text,
          parse_mode: 'HTML'
        }, {
          reply_markup: options.reply_markup
        });
      } catch (editError) {
        console.log('Не удалось отредактировать сообщение с фото, отправляем новое:', editError);
        // Если редактирование не удалось, отправляем новое сообщение
        return await ctx.replyWithPhoto(config.DEFAULT_IMAGE_FILE_ID, {
          caption: text,
          parse_mode: 'HTML',
          ...options
        });
      }
    } else {
      // Если нет изображения, редактируем обычное сообщение
      return await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        ...options
      });
    }
  } catch (error) {
    console.error('Ошибка при редактировании сообщения с изображением:', error);
    // Fallback - редактируем обычное сообщение
    try {
      return await ctx.editMessageText(text, {
        parse_mode: 'HTML',
        ...options
      });
    } catch (fallbackError) {
      console.error('Fallback также не сработал:', fallbackError);
      // Последний fallback - отправляем новое сообщение
      return await ctx.reply(text, {
        parse_mode: 'HTML',
        ...options
      });
    }
  }
}
