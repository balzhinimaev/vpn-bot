import { InlineKeyboardMarkup } from 'telegraf/typings/core/types/typegram';

export function getStarsKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "49 ⭐ - 14 дней", callback_data: "pay_stars_2weeks" }
      ],
      [
        { text: "99 ⭐ - 1 месяц", callback_data: "pay_stars_month" }
      ],
      [
        { text: "249 ⭐ - 3 месяца", callback_data: "pay_stars_3months" }
      ],
      [
        { text: "🎁 Пригласить друга - получить 1 день", callback_data: "referral_promo" }
      ],
      [
        { text: "💬 Поддержка", callback_data: "support" },
        { text: "⬅️ Назад", callback_data: "back_to_main" }
      ]
    ]
  };
}

export function getBackKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "⬅️ Назад", callback_data: "back_to_main" }
      ]
    ]
  };
}
