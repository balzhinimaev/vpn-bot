/**
 * Тестовый скрипт для проверки Bot API endpoints
 * 
 * Использование:
 * node test-bot-api.js <telegramId>
 * 
 * Пример:
 * node test-bot-api.js 123456789
 */

const https = require('https');
const http = require('http');

// Настройки (замените на свои)
const BACKEND_API_URL = process.env.BACKEND_API_URL || 'http://localhost:8080';
const BOT_SECRET = process.env.BOT_REGISTRATION_SECRET || 'your-secret-key';

// Цвета для консоли
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(color, ...args) {
  console.log(color, ...args, colors.reset);
}

/**
 * Выполняет GET запрос к API
 */
function makeRequest(endpoint) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, BACKEND_API_URL);
    const protocol = url.protocol === 'https:' ? https : http;
    
    const options = {
      method: 'GET',
      headers: {
        'x-bot-secret': BOT_SECRET,
        'Content-Type': 'application/json'
      }
    };

    const req = protocol.get(url, options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            data: jsonData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: data
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Тестирует получение полных данных пользователя
 */
async function testGetUserFullData(telegramId) {
  log(colors.cyan, '\n📋 Тест: Получение полных данных пользователя');
  log(colors.blue, `   Endpoint: GET /bot/user/${telegramId}`);

  try {
    const result = await makeRequest(`/bot/user/${telegramId}`);
    
    if (result.status === 200) {
      log(colors.green, '   ✅ Успешно!');
      console.log('\n   📊 Данные пользователя:');
      console.log('   ├─ ID:', result.data.user.id);
      console.log('   ├─ Telegram ID:', result.data.user.telegramId);
      console.log('   ├─ Username:', result.data.user.username || 'не указан');
      console.log('   ├─ Имя:', result.data.user.firstName || 'не указано');
      console.log('   └─ Premium:', result.data.user.isPremium ? 'Да' : 'Нет');
      
      console.log('\n   📦 Подписка:');
      console.log('   ├─ Статус:', result.data.subscription.status);
      console.log('   ├─ Тип:', result.data.subscription.type);
      console.log('   ├─ Осталось:', result.data.subscription.timeLeft.value, result.data.subscription.timeLeft.type);
      console.log('   └─ Истекает:', new Date(result.data.subscription.timeLeft.expiresAt).toLocaleString('ru-RU'));
      
      if (result.data.subscription.trialTraffic) {
        console.log('\n   📈 Трафик:');
        console.log('   ├─ Лимит:', result.data.subscription.trialTraffic.limitMB, 'MB');
        console.log('   ├─ Использовано:', result.data.subscription.trialTraffic.usedMB.toFixed(2), 'MB');
        console.log('   ├─ Осталось:', result.data.subscription.trialTraffic.remainingMB.toFixed(2), 'MB');
        console.log('   └─ Процент:', result.data.subscription.trialTraffic.usedPercent + '%');
      }
      
      if (result.data.vpnAccount) {
        console.log('\n   🌐 VPN Аккаунт:');
        console.log('   ├─ Email:', result.data.vpnAccount.email);
        console.log('   ├─ UUID:', result.data.vpnAccount.uuid);
        console.log('   ├─ Активен:', result.data.vpnAccount.isActive ? 'Да' : 'Нет');
        console.log('   ├─ Истекает:', new Date(result.data.vpnAccount.expiresAt).toLocaleString('ru-RU'));
        console.log('   └─ Ссылка:', result.data.vpnAccount.link.substring(0, 50) + '...');
      } else {
        console.log('\n   ❌ VPN аккаунт не найден');
      }
      
      return true;
    } else {
      log(colors.red, `   ❌ Ошибка: ${result.status}`);
      console.log('   Ответ:', result.data);
      return false;
    }
  } catch (error) {
    log(colors.red, '   ❌ Ошибка запроса:', error.message);
    return false;
  }
}

/**
 * Тестирует получение только подписки
 */
async function testGetUserSubscription(telegramId) {
  log(colors.cyan, '\n📦 Тест: Получение подписки пользователя');
  log(colors.blue, `   Endpoint: GET /bot/user/${telegramId}/subscription`);

  try {
    const result = await makeRequest(`/bot/user/${telegramId}/subscription`);
    
    if (result.status === 200) {
      log(colors.green, '   ✅ Успешно!');
      console.log('\n   📊 Подписка:');
      console.log('   ├─ Статус:', result.data.status);
      console.log('   ├─ Тип:', result.data.type);
      console.log('   ├─ Осталось:', result.data.timeLeft.value, result.data.timeLeft.type);
      console.log('   ├─ Истекает:', new Date(result.data.timeLeft.expiresAt).toLocaleString('ru-RU'));
      console.log('   ├─ Оплачена:', result.data.isPaid ? 'Да' : 'Нет');
      console.log('   ├─ Пробная:', result.data.isTrial ? 'Да' : 'Нет');
      console.log('   └─ Истекла:', result.data.isExpired ? 'Да' : 'Нет');
      
      if (result.data.trialTraffic) {
        console.log('\n   📈 Трафик:');
        console.log('   ├─ Использовано:', result.data.trialTraffic.usedMB.toFixed(2), 'MB');
        console.log('   ├─ Лимит:', result.data.trialTraffic.limitMB, 'MB');
        console.log('   └─ Процент:', result.data.trialTraffic.usedPercent + '%');
      }
      
      return true;
    } else {
      log(colors.red, `   ❌ Ошибка: ${result.status}`);
      console.log('   Ответ:', result.data);
      return false;
    }
  } catch (error) {
    log(colors.red, '   ❌ Ошибка запроса:', error.message);
    return false;
  }
}

/**
 * Тестирует получение только VPN аккаунта
 */
async function testGetUserVpnAccount(telegramId) {
  log(colors.cyan, '\n🌐 Тест: Получение VPN аккаунта пользователя');
  log(colors.blue, `   Endpoint: GET /bot/user/${telegramId}/vpn`);

  try {
    const result = await makeRequest(`/bot/user/${telegramId}/vpn`);
    
    if (result.status === 200) {
      if (result.data.hasAccount && result.data.vpnAccount) {
        log(colors.green, '   ✅ Успешно! VPN аккаунт найден');
        console.log('\n   📊 VPN Аккаунт:');
        console.log('   ├─ ID:', result.data.vpnAccount.id);
        console.log('   ├─ Email:', result.data.vpnAccount.email);
        console.log('   ├─ UUID:', result.data.vpnAccount.uuid);
        console.log('   ├─ Активен:', result.data.vpnAccount.isActive ? 'Да' : 'Нет');
        console.log('   ├─ Создан:', new Date(result.data.vpnAccount.createdAt).toLocaleString('ru-RU'));
        console.log('   ├─ Истекает:', new Date(result.data.vpnAccount.expiresAt).toLocaleString('ru-RU'));
        console.log('   └─ Ссылка:', result.data.vpnAccount.link.substring(0, 60) + '...');
        return true;
      } else {
        log(colors.yellow, '   ⚠️ VPN аккаунт не найден');
        return true;
      }
    } else if (result.status === 404) {
      log(colors.yellow, '   ⚠️ VPN аккаунт не найден (404)');
      return true;
    } else {
      log(colors.red, `   ❌ Ошибка: ${result.status}`);
      console.log('   Ответ:', result.data);
      return false;
    }
  } catch (error) {
    log(colors.red, '   ❌ Ошибка запроса:', error.message);
    return false;
  }
}

/**
 * Проверяет доступность бэкенда
 */
async function testBackendHealth() {
  log(colors.cyan, '\n🏥 Тест: Проверка здоровья бэкенда');
  log(colors.blue, `   Endpoint: GET /health`);

  try {
    const result = await makeRequest('/health');
    
    if (result.status === 200) {
      log(colors.green, '   ✅ Бэкенд работает!');
      console.log('   Ответ:', result.data);
      return true;
    } else {
      log(colors.red, `   ❌ Ошибка: ${result.status}`);
      return false;
    }
  } catch (error) {
    log(colors.red, '   ❌ Бэкенд недоступен:', error.message);
    return false;
  }
}

/**
 * Главная функция
 */
async function main() {
  const telegramId = process.argv[2];

  log(colors.magenta, '\n╔════════════════════════════════════════╗');
  log(colors.magenta, '║   Bot API Endpoints - Тестирование    ║');
  log(colors.magenta, '╚════════════════════════════════════════╝');

  console.log('\n⚙️  Настройки:');
  console.log('   ├─ Backend URL:', BACKEND_API_URL);
  console.log('   ├─ Bot Secret:', BOT_SECRET.substring(0, 10) + '...');
  console.log('   └─ Telegram ID:', telegramId || 'не указан');

  if (!telegramId) {
    log(colors.red, '\n❌ Ошибка: Telegram ID не указан');
    log(colors.yellow, '\nИспользование:');
    console.log('   node test-bot-api.js <telegramId>');
    console.log('\nПример:');
    console.log('   node test-bot-api.js 123456789');
    process.exit(1);
  }

  // Проверяем здоровье бэкенда
  const healthOk = await testBackendHealth();
  if (!healthOk) {
    log(colors.red, '\n❌ Бэкенд недоступен. Проверьте настройки.');
    process.exit(1);
  }

  // Выполняем тесты
  const results = [];
  
  results.push(await testGetUserFullData(telegramId));
  results.push(await testGetUserSubscription(telegramId));
  results.push(await testGetUserVpnAccount(telegramId));

  // Итоги
  log(colors.magenta, '\n╔════════════════════════════════════════╗');
  log(colors.magenta, '║            Итоги тестов                ║');
  log(colors.magenta, '╚════════════════════════════════════════╝');

  const passed = results.filter(r => r).length;
  const total = results.length;

  console.log(`\n   Пройдено: ${passed}/${total}`);
  
  if (passed === total) {
    log(colors.green, '\n   ✅ Все тесты пройдены успешно!');
  } else {
    log(colors.red, `\n   ❌ Провалено тестов: ${total - passed}`);
  }

  log(colors.magenta, '\n════════════════════════════════════════\n');
}

// Запускаем тесты
main().catch(error => {
  log(colors.red, '\n❌ Критическая ошибка:', error);
  process.exit(1);
});

