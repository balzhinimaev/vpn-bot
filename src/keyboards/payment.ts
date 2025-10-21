import { InlineKeyboardMarkup } from 'telegraf/typings/core/types/typegram';

export function getStarsKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "100 ⭐ - 1 неделя", callback_data: "pay_stars_week" }
      ],
      [
        { text: "150 ⭐ - 2 недели", callback_data: "pay_stars_2weeks" }
      ],
      [
        { text: "200 ⭐ - 1 месяц", callback_data: "pay_stars_month" }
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
