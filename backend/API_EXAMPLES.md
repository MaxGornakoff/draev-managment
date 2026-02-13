# API примеры — Draev Management CRM

## Базовый URL
```
http://localhost:3000/api
```

---

## 🔐 Auth endpoints

### Регистрация
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "admin@draev.com",
  "password": "password123",
  "firstName": "Иван",
  "lastName": "Петров",
  "role": "ADMIN"
}
```

### Вход
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@draev.com",
  "password": "password123"
}
```

**Ответ:**
```json
{
  "user": {
    "id": 1,
    "email": "admin@draev.com",
    "firstName": "Иван",
    "lastName": "Петров",
    "role": "ADMIN"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Получить текущего пользователя
```http
GET /api/auth/me
Authorization: Bearer <token>
```

---

## 👥 Users endpoints (требуют JWT)

### Создать пользователя (только ADMIN)
```http
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "worker@draev.com",
  "password": "password123",
  "firstName": "Мария",
  "lastName": "Иванова",
  "role": "WORKER"
}
```

### Список всех пользователей (ADMIN, MANAGER)
```http
GET /api/users
Authorization: Bearer <token>
```

### Получить пользователя по ID (ADMIN, MANAGER)
```http
GET /api/users/1
Authorization: Bearer <token>
```

### Обновить пользователя (только ADMIN)
```http
PATCH /api/users/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Иван Обновленный",
  "role": "MANAGER"
}
```

### Удалить пользователя (только ADMIN)
```http
DELETE /api/users/1
Authorization: Bearer <token>
```

---

## 📋 Orders endpoints (требуют JWT)

### Создать заявку (все роли)
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Установка оборудования",
  "description": "Необходимо установить новое оборудование в офисе",
  "status": "NEW"
}
```

### Список заявок (с учетом роли)
```http
GET /api/orders
Authorization: Bearer <token>
```

**Логика доступа:**
- **WORKER** — видит только свои заявки
- **MANAGER** — видит все заявки
- **ADMIN** — видит все заявки

### Статистика по заявкам
```http
GET /api/orders/stats
Authorization: Bearer <token>
```

**Ответ:**
```json
{
  "total": 15,
  "byStatus": {
    "new": 5,
    "inProgress": 7,
    "completed": 2,
    "cancelled": 1
  }
}
```

### Получить заявку по ID
```http
GET /api/orders/1
Authorization: Bearer <token>
```

**Ограничения:**
- WORKER может смотреть только свои заявки

### Обновить заявку
```http
PATCH /api/orders/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "description": "Обновленное описание"
}
```

**Ограничения:**
- WORKER может редактировать только свои заявки
- MANAGER и ADMIN могут редактировать любые

### Удалить заявку (только ADMIN)
```http
DELETE /api/orders/1
Authorization: Bearer <token>
```

---

## 🧪 Тестирование с curl

### Регистрация
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@draev.com","password":"password123","role":"ADMIN"}'
```

### Вход и сохранение токена
```bash
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@draev.com","password":"password123"}' \
  | jq -r '.token')
```

### Создание заявки
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Тестовая заявка","description":"Описание"}'
```

### Получение списка заявок
```bash
curl http://localhost:3000/api/orders \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📊 Роли и доступ

| Эндпоинт | WORKER | MANAGER | ADMIN |
|----------|--------|---------|-------|
| POST /auth/register | ✅ | ✅ | ✅ |
| POST /auth/login | ✅ | ✅ | ✅ |
| GET /auth/me | ✅ | ✅ | ✅ |
| POST /users | ❌ | ❌ | ✅ |
| GET /users | ❌ | ✅ | ✅ |
| GET /users/:id | ❌ | ✅ | ✅ |
| PATCH /users/:id | ❌ | ❌ | ✅ |
| DELETE /users/:id | ❌ | ❌ | ✅ |
| POST /orders | ✅ | ✅ | ✅ |
| GET /orders | ✅ (свои) | ✅ (все) | ✅ (все) |
| GET /orders/stats | ✅ (свои) | ✅ (все) | ✅ (все) |
| GET /orders/:id | ✅ (свои) | ✅ | ✅ |
| PATCH /orders/:id | ✅ (свои) | ✅ | ✅ |
| DELETE /orders/:id | ❌ | ❌ | ✅ |

---

## ⚠️ Коды ошибок

- **400** — Bad Request (неверная валидация)
- **401** — Unauthorized (нет токена или истек)
- **403** — Forbidden (нет прав доступа)
- **404** — Not Found (ресурс не найден)
- **409** — Conflict (пользователь уже существует)

---

## 🔧 Postman / Thunder Client

Импортируйте коллекцию или создайте запросы вручную:

1. Создайте environment переменную `baseUrl = http://localhost:3000/api`
2. После логина сохраните токен в переменную `token`
3. Используйте `{{token}}` в заголовке Authorization
