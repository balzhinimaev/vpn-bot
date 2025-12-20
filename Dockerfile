FROM node:20-alpine

WORKDIR /app

# Копируем файлы зависимостей
COPY package*.json ./

# Устанавливаем все зависимости (нужны dev для сборки)
RUN npm ci

# Копируем исходный код
COPY . .

# Собираем TypeScript проект
RUN npm run build

# Удаляем dev зависимости и кеш npm для уменьшения размера
RUN npm prune --production && npm cache clean --force

# Открываем порт
EXPOSE 3001

# Запускаем приложение
CMD ["npm", "start"]

