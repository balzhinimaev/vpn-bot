# Настройка Nginx для VPN Bot

## Структура конфигурации

Для удобства управления конфигурация разделена на отдельные файлы:

```
/etc/nginx/
├── sites-available/
│   └── anoname.ru              # Основной файл конфигурации
└── snippets/
    └── vpn-bot.conf            # Конфигурация VPN бота
```

## Установка

### 1. Создайте файл конфигурации VPN бота

```bash
sudo nano /etc/nginx/snippets/vpn-bot.conf
```

Скопируйте содержимое из `nginx-vpn-bot.conf` в этот файл.

### 2. Обновите основной файл конфигурации

В файле `/etc/nginx/sites-available/anoname.ru` добавьте после блока `/telegraf/`:

```nginx
# ===== VPN Bot Configuration =====
include /etc/nginx/snippets/vpn-bot.conf;
```

### 3. Проверьте и перезагрузите nginx

```bash
# Проверка синтаксиса
sudo nginx -t

# Если всё OK, перезагрузите nginx
sudo systemctl reload nginx
```

## Преимущества разделения

1. **Удобство управления** - конфигурация VPN бота в отдельном файле
2. **Переиспользование** - можно подключить в нескольких server блоках
3. **Читаемость** - основной файл не перегружен
4. **Версионирование** - легче отслеживать изменения

## Дополнительные файлы (опционально)

Можно также разделить другие части:

- `/etc/nginx/snippets/vite-dev.conf` - конфигурация Vite dev server
- `/etc/nginx/snippets/api-proxy.conf` - конфигурация API проксирования
- `/etc/nginx/snippets/ssl-common.conf` - общие SSL настройки

Пример подключения:

```nginx
include /etc/nginx/snippets/vpn-bot.conf;
include /etc/nginx/snippets/vite-dev.conf;
include /etc/nginx/snippets/api-proxy.conf;
```

