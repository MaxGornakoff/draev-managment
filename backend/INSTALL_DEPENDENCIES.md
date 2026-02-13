# Установка зависимостей — Backend

После восстановления сетевого подключения выполните:

```bash
cd backend
npm install @nestjs/jwt @nestjs/passport @nestjs/config passport passport-jwt bcrypt class-validator class-transformer
npm install --save-dev @types/passport-jwt @types/bcrypt
```

## Что установится:

- **@nestjs/jwt** — JWT модуль для NestJS
- **@nestjs/passport** — Passport интеграция для NestJS  
- **@nestjs/config** — ConfigModule для переменных окружения
- **passport** — Аутентификация middleware
- **passport-jwt** — JWT стратегия для Passport
- **bcrypt** — Хеширование паролей
- **class-validator** — Валидация DTO
- **class-transformer** — Трансформация объектов

---

## После установки:

### 1. Запуск dev-сервера
```bash
npm run start:dev
```

Сервер запустится на `http://localhost:3000`

### 2. Проверка работы API
```bash
# Регистрация администратора
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123","role":"ADMIN"}'

# Вход
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

---

## ✅ Готовые модули:

### Auth Module
- `/api/auth/register` — регистрация пользователя  
- `/api/auth/login` — вход и получение JWT  
- `/api/auth/me` — получение текущего пользователя

### Users Module
- `POST /api/users` — создать пользователя (ADMIN)
- `GET /api/users` — список (ADMIN, MANAGER)
- `GET /api/users/:id` — один пользователь (ADMIN, MANAGER)
- `PATCH /api/users/:id` — обновить (ADMIN)
- `DELETE /api/users/:id` — удалить (ADMIN)

### Orders Module
- `POST /api/orders` — создать заявку (все)
- `GET /api/orders` — список с учетом роли
- `GET /api/orders/stats` — статистика
- `GET /api/orders/:id` — одна заявка
- `PATCH /api/orders/:id` — обновить
- `DELETE /api/orders/:id` — удалить (ADMIN)

---

## 📋 Полная документация

Смотрите [API_EXAMPLES.md](./API_EXAMPLES.md) для детальных примеров всех эндпоинтов с curl, Postman и описанием прав доступа.
