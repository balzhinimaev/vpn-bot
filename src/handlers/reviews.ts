import { Telegraf, Context } from "telegraf";
import { getReviewsKeyboard } from "../keyboards/main";
import { config } from "../config";

const REVIEW_TEXT = `🌐 Весь трафик идёт через современные сервера в Нидерландах, Москве и других локациях. 
Не собирается, не хранится и защищён сквозным шифрованием - спокойно вводи логины/пароли и отправляй личные файлы, они в безопасности
✈️ Скорость передачи серверов 10 Gb/сек, остальные ограничения наложены тарифом провайдера. 

В прикреплённых фото результат Speedtest-а: зелёный слайд - скорость скачивания, фиолетовый - загрузки

✅️Проверить скорость интернета на своем устройстве ты сможешь после подключения VPN
📍 Твой постоянный IP-адрес - даёт снижение риска блокировки аккаунтов из-за частой смены IP`;

const WHY_PAID_TEXT = `💰 <b>Почему VPN платный?</b>

🔒 <b>Качественная инфраструктура:</b>
• Современные сервера в Нидерландах, Москве и других локациях
• Скорость передачи 10 Gb/сек
• Высокая доступность и стабильность

🛡️ <b>Безопасность и конфиденциальность:</b>
• Сквозное шифрование всех данных
• Никаких логов активности
• Защита от утечек DNS

⚡ <b>Техническая поддержка:</b>
• Круглосуточная поддержка пользователей
• Регулярные обновления серверов
• Мониторинг качества соединения

💡 <b>Бесплатные VPN часто:</b>
• Продают ваши данные рекламодателям
• Имеют ограничения скорости и трафика
• Не гарантируют безопасность
• Могут содержать вредоносное ПО`;

/**
 * Отправляет медиа-файл (видео или фото) с умной обработкой ошибок
 */
async function sendReviewMedia(ctx: Context, fileId: string): Promise<boolean> {
  if (!fileId) {
    console.log("⚠️ File ID для отзыва не настроен");
    return false;
  }

  console.log("📤 Попытка отправить медиа с File ID:", fileId);

  // Попытка 1: Отправить как видео
  try {
    await ctx.sendVideo(fileId, {
      caption: "🎥 Видео-отзыв о нашем VPN сервисе",
      supports_streaming: true,
    });
    console.log("✅ Видео успешно отправлено");
    return true;
  } catch (videoError: any) {
    console.log(
      "⚠️ Не удалось отправить как видео:",
      videoError?.response?.description || videoError?.message
    );
  }

  // Попытка 2: Отправить как фото
  try {
    await ctx.sendPhoto(fileId, {
      caption: "📸 Отзыв о нашем VPN сервисе",
    });
    console.log("✅ Фото успешно отправлено");
    return true;
  } catch (photoError: any) {
    console.log(
      "⚠️ Не удалось отправить как фото:",
      photoError?.response?.description || photoError?.message
    );
  }

  // Попытка 3: Отправить как документ
  try {
    await ctx.sendDocument(fileId, {
      caption: "📄 Отзыв о нашем VPN сервисе",
    });
    console.log("✅ Документ успешно отправлен");
    return true;
  } catch (docError: any) {
    console.log(
      "⚠️ Не удалось отправить как документ:",
      docError?.response?.description || docError?.message
    );
  }

  // Попытка 4: Отправить как анимацию (GIF)
  try {
    await ctx.sendAnimation(fileId, {
      caption: "🎬 Отзыв о нашем VPN сервисе",
    });
    console.log("✅ Анимация успешно отправлена");
    return true;
  } catch (animError: any) {
    console.error(
      "❌ Не удалось отправить медиа ни одним способом:",
      animError?.response?.description || animError?.message
    );
    return false;
  }
}

export function registerReviewsHandlers(bot: Telegraf<Context>) {
  // Обработчик кнопки "Отзывы"
  bot.action("reviews", async (ctx) => {
    try {
      await ctx.answerCbQuery();

      // Пытаемся отправить медиа, если настроено
      let mediaSent = false;
      if (config.VIDEO_REVIEW) {
        mediaSent = await sendReviewMedia(ctx, config.VIDEO_REVIEW);

        if (!mediaSent) {
          await ctx.reply(
            "⚠️ <b>Внимание администратору:</b> Не удалось загрузить медиа-отзыв.\n" +
              "Проверьте правильность File ID в конфигурации.\n\n" +
              "<i>Используйте команду /start и отправьте боту видео или фото для получения корректного File ID.</i>",
            { parse_mode: "HTML" }
          );
        }
      }

      // Отправляем текстовое сообщение с клавиатурой
      await ctx.reply(REVIEW_TEXT, {
        reply_markup: getReviewsKeyboard(),
      });
    } catch (error: any) {
      console.error("❌ Критическая ошибка при отправке отзыва:", error);
      await ctx.reply(
        "❌ Произошла ошибка при загрузке отзыва. Попробуйте позже или обратитесь в поддержку.",
        {
          reply_markup: {
            inline_keyboard: [
              [{ text: "💬 Связаться с поддержкой", callback_data: "support" }],
              [{ text: "⬅️ Назад", callback_data: "back_to_main" }],
            ],
          },
        }
      );
      await ctx.answerCbQuery();
    }
  });

  // Обработчик кнопки "Почему VPN платный?"
  bot.action("why_paid", async (ctx) => {
    try {
      await ctx.reply(WHY_PAID_TEXT, {
        parse_mode: "HTML",
        reply_markup: getReviewsKeyboard(),
      });
      await ctx.answerCbQuery();
    } catch (error) {
      console.error("❌ Ошибка при отправке информации о платности:", error);
      await ctx.answerCbQuery("❌ Произошла ошибка");
    }
  });

  // Команда для тестирования отправки медиа (только для админов)
  bot.command("test_review_media", async (ctx) => {
    if (!config.VIDEO_REVIEW) {
      return ctx.reply("❌ VIDEO_REVIEW не настроен в конфигурации");
    }

    await ctx.reply(
      "🔍 Тестирую отправку медиа с File ID:\n" +
        `<code>${config.VIDEO_REVIEW}</code>`,
      { parse_mode: "HTML" }
    );

    const success = await sendReviewMedia(ctx, config.VIDEO_REVIEW);

    if (success) {
      await ctx.reply("✅ Медиа успешно отправлено!");
    } else {
      await ctx.reply(
        "❌ Не удалось отправить медиа.\n\n" +
          "📋 <b>Инструкция по получению File ID:</b>\n" +
          "1. Отправьте видео или фото боту\n" +
          "2. Бот автоматически вернет File ID\n" +
          "3. Скопируйте File ID и добавьте в config.ts:\n" +
          '<code>VIDEO_REVIEW: "ваш_file_id_здесь"</code>',
        { parse_mode: "HTML" }
      );
    }
  });
}
