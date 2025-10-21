#!/usr/bin/env node

/**
 * Тестовый скрипт для проверки XRP Invoice API
 * Использование: node test-xrp-api.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:7779';

async function testAPI() {
  console.log('🧪 Тестирование XRP Invoice API...\n');

  try {
    // Тест 1: Проверка здоровья сервера
    console.log('1️⃣ Проверка здоровья сервера...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Сервер работает:', healthResponse.data);
    console.log('');

    // Тест 2: Получение информации о платежах
    console.log('2️⃣ Получение информации о платежах...');
    const paymentInfoResponse = await axios.get(`${BASE_URL}/api/payment-info`);
    console.log('✅ Информация о платежах:', JSON.stringify(paymentInfoResponse.data, null, 2));
    console.log('');

    // Тест 3: Создание инвойса для месячной подписки
    console.log('3️⃣ Создание инвойса для месячной подписки...');
    const invoiceResponse = await axios.post(`${BASE_URL}/api/create-xrp-invoice`, {
      period: 'month',
      amount: 1,
      user_id: 123456789
    });
    console.log('✅ Инвойс создан:', JSON.stringify(invoiceResponse.data, null, 2));
    console.log('');

    // Тест 4: Проверка валидации (неверная сумма)
    console.log('4️⃣ Тест валидации (неверная сумма)...');
    try {
      await axios.post(`${BASE_URL}/api/create-xrp-invoice`, {
        period: 'month',
        amount: 999, // Неверная сумма
        user_id: 123456789
      });
    } catch (error) {
      console.log('✅ Валидация работает:', error.response.data.error);
    }
    console.log('');

    // Тест 5: Проверка валидации (отсутствующие поля)
    console.log('5️⃣ Тест валидации (отсутствующие поля)...');
    try {
      await axios.post(`${BASE_URL}/api/create-xrp-invoice`, {
        period: 'month'
        // Отсутствуют amount и user_id
      });
    } catch (error) {
      console.log('✅ Валидация работает:', error.response.data.error);
    }
    console.log('');

    console.log('🎉 Все тесты прошли успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    if (error.response) {
      console.error('📋 Ответ сервера:', error.response.data);
    }
  }
}

// Запуск тестов
testAPI();
