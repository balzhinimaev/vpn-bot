import { InlineKeyboardMarkup } from 'telegraf/typings/core/types/typegram';

export function getMainKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "⭐ Оплатить звездами", callback_data: "pay_stars" }
      ],
      [
        { text: "💬 Поддержка", callback_data: "support" },
        { text: "🔐 Мои VPN", callback_data: "my_vpn" }
      ],
      [
        { text: "🤝 Партнерка", callback_data: "partnership" },
        { text: "🎁 Подарить другу", callback_data: "gift" }
      ],
      [
        { text: "🎯 Преимущества", callback_data: "advantages" },
        { text: "💬 Отзывы", callback_data: "reviews" }
      ]
    ]
  };
}

export function getReviewsKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: "⬅️ Главное меню", callback_data: "back_to_main" },
        { text: "❓ Почему VPN платный?", callback_data: "why_paid" }
      ],
      [
        { text: "💬 Отзывы", callback_data: "reviews" },
        { text: "⭐ Оплатить звездами", callback_data: "pay_stars" }
      ]
    ]
  };
}
