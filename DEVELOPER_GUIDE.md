# Руководство разработчика — Draev Management CRM

**Версия документа:** 1.0  
**Дата обновления:** 13 февраля 2026

---

## 1. Общая информация

### Описание проекта

**Draev Management CRM** — мини-CRM сервис для управления заявками внутри одной организации. Позволяет:

- **Работникам** — создавать и просматривать свои заявки
- **Менеджерам** — просматривать заявки команды, создавать новые заявки, получать базовую аналитику
- **Руководителям** — полный доступ ко всем заявкам, расширенная аналитика и управление пользователями

**Основные функции:**
- Создание заявок через динамические формы
- Просмотр списка заявок с фильтрацией и сортировкой (таблица)
- Аналитика по заявкам (статистика, метрики)
- Ролевая модель доступа (RBAC)
- JWT-аутентификация

---

### Технологический стек

| Компонент       | Технология         | Версия     |
|-----------------|--------------------|------------|
| **Node.js**     | Node.js            | 23.0.0     |
| **npm**         | npm                | 10.9.0     |
| **Frontend**    | Vue.js             | ^3.5.18    |
|                 | TypeScript         | ~5.9.3     |
|                 | Vite               | ^7.3.1     |
| **Backend**     | NestJS             | ^11.0.1    |
|                 | TypeScript         | ^5.7.3     |
|                 | Prisma ORM         | ^6.19.2    |
| **Database**    | SQLite (dev)       | 3+         |
|                 | PostgreSQL (prod)  | 16+ (рекомендуется) |
| **Auth**        | JWT                | (будет интегрирована) |

---

### Архитектурная схема

```
┌──────────────────────────────────────────────────────────────┐
│                       Client Browser                          │
│                   (Vue.js + TypeScript)                       │
└────────────────────┬─────────────────────────────────────────┘
                     │ HTTP / REST
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  Backend API Server                           │
│                   (NestJS + Prisma)                           │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Auth Module  │  │ Users Module │  │Orders Module │       │
│  │ (JWT + RBAC) │  │              │  │              │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                               │
└────────────────────┬─────────────────────────────────────────┘
                     │ Prisma ORM
                     │
┌────────────────────▼─────────────────────────────────────────┐
│                  PostgreSQL Database                          │
│                                                               │
│  Users  │  Orders  │  Roles  │  Analytics                    │
└───────────────────────────────────────────────────────────────┘
```

**Принципы взаимодействия:**

1. **Frontend** отправляет HTTP-запросы к Backend API.
2. **Backend** валидирует запросы, проверяет JWT-токены и роли пользователя.
3. **Prisma ORM** преобразует TypeScript-запросы в SQL и взаимодействует с PostgreSQL.
4. **PostgreSQL** хранит всю бизнес-логику: пользователей, роли, заявки, историю изменений.

---

## 2. Фронтенд (Vue.js)

### Структура проекта

```
frontend/
├── public/                 # Статические файлы (favicon, иконки)
├── src/
│   ├── assets/            # Изображения, шрифты
│   ├── components/        # Переиспользуемые компоненты
│   ├── views/             # Страницы/роуты
│   ├── composables/       # Vue Composition API логика
│   ├── services/          # API клиент (axios/fetch)
│   ├── utils/             # Утилиты, хелперы
│   ├── App.vue            # Корневой компонент
│   ├── main.ts            # Точка входа
│   ├── style.css          # Глобальные стили
│   └── vite-env.d.ts      # Типы для Vite
├── index.html             # HTML-шаблон
├── vite.config.ts         # Конфигурация Vite
├── tsconfig.json          # Базовый TypeScript конфиг
├── tsconfig.app.json      # TypeScript для приложения
├── tsconfig.node.json     # TypeScript для Node-окружения (Vite)
├── eslint.config.js       # ESLint конфигурация
├── package.json
└── README.md
```

---

### Установка и запуск

```bash
# Установка зависимостей
cd frontend
npm install

# Запуск dev-сервера (http://localhost:5173)
npm run dev

# Проверка линтера
npm run lint

# Сборка для продакшена
npm run build

# Предпросмотр сборки
npm run preview
```

**Порт по умолчанию:** `5173`  
**Hot Module Replacement (HMR):** включен автоматически в dev-режиме.

---

### Конфигурация

#### Переменные окружения

Создайте файл `.env` в корне `frontend/`:

```env
# Базовый URL API бэкенда
VITE_API_BASE_URL=http://localhost:3000/api
```

В коде используйте:

```ts
const apiUrl = import.meta.env.VITE_API_BASE_URL
```

#### Плагины Vite

- **@vitejs/plugin-vue** — компиляция Vue SFC (.vue файлов)

---

### Компонентная архитектура

**Планируемая структура компонентов:**

```
components/
├── layout/
│   ├── AppHeader.vue       # Шапка с навигацией, роль пользователя
│   ├── AppSidebar.vue      # Боковое меню (опционально)
│   └── AppLayout.vue       # Общий layout-обертка
├── orders/
│   ├── OrdersTable.vue     # Таблица заявок (TanStack Table / AG Grid)
│   ├── OrderForm.vue       # Форма создания/редактирования заявки
│   └── OrderCard.vue       # Карточка заявки (мобильная версия)
├── analytics/
│   ├── StatsPanel.vue      # Панель статистики
│   └── Chart.vue           # Графики (опционально)
└── ui/
    ├── Button.vue          # Кнопка
    ├── Input.vue           # Поле ввода
    └── Modal.vue           # Модальное окно
```

**Принцип:** один компонент = одна ответственность.

---

### Роутинг

**Планируется использовать Vue Router.**

Основные маршруты:

| Путь              | Компонент         | Роль доступа       |
|-------------------|-------------------|--------------------|
| `/login`          | LoginView.vue     | Публичный          |
| `/`               | DashboardView.vue | Авторизованный     |
| `/orders`         | OrdersView.vue    | Все                |
| `/orders/new`     | OrderFormView.vue | Работник+          |
| `/analytics`      | AnalyticsView.vue | Менеджер+          |
| `/users`          | UsersView.vue     | Руководитель       |

**Guard для ролей:**

```ts
router.beforeEach((to, from, next) => {
  const userRole = getUserRole() // из store или localStorage
  if (to.meta.requiredRole && !hasRole(userRole, to.meta.requiredRole)) {
    next('/unauthorized')
  } else {
    next()
  }
})
```

---

### API интеграция

**Планируемая структура API-сервиса:**

```ts
// src/services/api.ts
import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor для JWT
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
```

**Примеры методов:**

```ts
// src/services/orders.ts
import apiClient from './api'

export const getOrders = () => apiClient.get('/orders')
export const createOrder = (data) => apiClient.post('/orders', data)
export const updateOrder = (id, data) => apiClient.put(`/orders/${id}`, data)
export const deleteOrder = (id) => apiClient.delete(`/orders/${id}`)
```

---

### Сборка и деплой

```bash
# Сборка для продакшена
npm run build
# Результат в папке dist/

# Деплой на статический хостинг (Vercel, Netlify, Cloudflare Pages)
# Загрузите содержимое dist/ или подключите CI/CD
```

**Рекомендации:**

- Настройте переменную окружения `VITE_API_BASE_URL` на прод-сервер.
- Убедитесь, что все запросы к API идут через HTTPS.
- Используйте `vue-tsc` для проверки типов перед сборкой.

---

## 3. Бэкенд (NestJS + Prisma + PostgreSQL)

### Структура проекта

```
backend/
├── prisma/
│   ├── schema.prisma      # Prisma схема БД
│   ├── migrations/        # SQL-миграции
│   └── dev.db            # SQLite база данных (dev)
├── src/
│   ├── prisma/            # Prisma модуль и сервис
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── auth/              # Модуль аутентификации (JWT, guards)
│   ├── users/             # Модуль пользователей
│   ├── orders/            # Модуль заявок
│   ├── common/            # Общие guards, filters, pipes
│   ├── app.module.ts      # Корневой модуль
│   ├── app.controller.ts  # Базовый контроллер (health check)
│   ├── app.service.ts     # Базовый сервис
│   └── main.ts            # Точка входа
├── test/
│   └── app.e2e-spec.ts    # E2E тесты
├── nest-cli.json
├── tsconfig.json
├── package.json
└── README.md
```

---

### Схема базы данных

**Текущая структура таблиц (SQLite для разработки, легко мигрирует на PostgreSQL):**

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"  // PostgreSQL в продакшене
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String   // bcrypt hash
  firstName String?
  lastName  String?
  role      Role     @default(WORKER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  orders    Order[]
}

enum Role {
  WORKER
  MANAGER
  ADMIN
}

model Order {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  status      OrderStatus @default(NEW)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  authorId    Int
  author      User     @relation(fields: [authorId], references: [id])
}

enum OrderStatus {
  NEW
  IN_PROGRESS
  COMPLETED
  CANCELLED
}
```

**Основные связи:**

- `User` → `Order` (один-ко-многим)
- Роли: `WORKER`, `MANAGER`, `ADMIN` (руководитель)

---

### Prisma схема

**Prisma настроена и готова к использованию:**

```bash
# Prisma уже установлена
# Схема создана в prisma/schema.prisma
# База данных SQLite: prisma/dev.db

# Создание новой миграции после изменения схемы
npx prisma migrate dev --name <migration_name>

# Генерация Prisma Client после изменения схемы
npx prisma generate

# Просмотр данных через Prisma Studio
npx prisma studio
```

**Для переключения на PostgreSQL в продакшене:**

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

```env
# .env (production)
DATABASE_URL="postgresql://user:password@localhost:5432/draev_crm?schema=public"
```

---

### Миграции

**Основные команды:**

```bash
# Создать новую миграцию
npx prisma migrate dev --name <migration_name>

# Применить миграции на продакшене
npx prisma migrate deploy

# Сбросить БД и применить миграции заново (dev only!)
npx prisma migrate reset

# Посмотреть статус миграций
npx prisma migrate status
```

**Схема миграций:**

```
prisma/migrations/
├── 20260213100000_init/
│   └── migration.sql
└── migration_lock.toml
```

---

### API документация

**Основные эндпоинты (будут реализованы):**

#### Auth

| Метод  | Путь              | Описание                 | Тело запроса                      | Ответ                |
|--------|-------------------|--------------------------|-----------------------------------|----------------------|
| POST   | `/auth/register`  | Регистрация              | `{ email, password, firstName }`  | `{ user, token }`    |
| POST   | `/auth/login`     | Вход                     | `{ email, password }`             | `{ user, token }`    |
| GET    | `/auth/me`        | Текущий пользователь     | —                                 | `{ user }`           |

#### Users

| Метод  | Путь              | Описание                 | Роль          | Ответ                |
|--------|-------------------|--------------------------|---------------|----------------------|
| GET    | `/users`          | Список пользователей     | ADMIN         | `User[]`             |
| GET    | `/users/:id`      | Пользователь по ID       | ADMIN         | `User`               |
| PATCH  | `/users/:id`      | Обновить пользователя    | ADMIN         | `User`               |
| DELETE | `/users/:id`      | Удалить пользователя     | ADMIN         | `{ success: true }`  |

#### Orders

| Метод  | Путь              | Описание                 | Роль          | Тело запроса                      | Ответ                |
|--------|-------------------|--------------------------|---------------|-----------------------------------|----------------------|
| GET    | `/orders`         | Список заявок            | Все           | —                                 | `Order[]`            |
| GET    | `/orders/:id`     | Заявка по ID             | Все           | —                                 | `Order`              |
| POST   | `/orders`         | Создать заявку           | Все           | `{ title, description }`          | `Order`              |
| PATCH  | `/orders/:id`     | Обновить заявку          | Автор/Админ   | `{ title?, description?, status?}`| `Order`              |
| DELETE | `/orders/:id`     | Удалить заявку           | Автор/Админ   | —                                 | `{ success: true }`  |

**Примечания:**

- **RBAC:** доступ к эндпоинтам контролируется `@Roles()` декоратором и `RolesGuard`.
- **JWT:** все запросы (кроме `/auth/login` и `/auth/register`) требуют заголовок `Authorization: Bearer <token>`.

---

### Аутентификация и авторизация

**Механизм:**

1. **Регистрация/Вход:** пользователь отправляет email + password, получает JWT-токен.
2. **Хранение токена:** на клиенте в `localStorage` или `sessionStorage`.
3. **Передача токена:** в заголовке `Authorization: Bearer <token>`.
4. **Валидация:** `JwtAuthGuard` проверяет токен, `RolesGuard` проверяет роль.

**Пример защиты эндпоинта:**

```ts
// orders.controller.ts
import { UseGuards } from '@nestjs/common'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { RolesGuard } from '../auth/roles.guard'
import { Roles } from '../auth/roles.decorator'

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  @Get()
  getAllOrders() { /* ... */ }

  @Post()
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  createOrder() { /* ... */ }

  @Delete(':id')
  @Roles('ADMIN')
  deleteOrder(@Param('id') id: string) { /* ... */ }
}
```

---

### Валидация данных

**Используется `class-validator` + `class-transformer`:**

```ts
// create-order.dto.ts
import { IsString, IsNotEmpty, IsOptional } from 'class-validator'

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  title: string

  @IsString()
  @IsOptional()
  description?: string
}
```

**Подключение в `main.ts`:**

```ts
import { ValidationPipe } from '@nestjs/common'

app.useGlobalPipes(new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
}))
```

---

## 4. Развертывание

### Требования к серверу

**Минимальные:**

- OS: Linux (Ubuntu 22.04 LTS рекомендуется) / Windows Server
- CPU: 1 vCore
- RAM: 512 MB (минимум), 1 GB (рекомендуется)
- Disk: 10 GB
- Node.js: 18+ (20 LTS рекомендуется)
- PostgreSQL: 14+

**Для продакшена:**

- CPU: 2+ vCores
- RAM: 2+ GB
- Disk: 20+ GB SSD

---

### Инструкции по деплою

#### Backend (NestJS)

```bash
# 1. Клонировать репозиторий
git clone <repo_url>
cd backend

# 2. Установить зависимости
npm install --production

# 3. Настроить .env
cp .env.example .env
nano .env
# Заполнить DATABASE_URL, JWT_SECRET и т.д.

# 4. Применить миграции
npx prisma migrate deploy

# 5. Собрать проект
npm run build

# 6. Запустить сервер
npm run start:prod
```

**Использование PM2 (рекомендуется):**

```bash
npm install -g pm2
pm2 start dist/main.js --name draev-api
pm2 save
pm2 startup
```

#### Frontend (Vue)

```bash
# 1. Клонировать репозиторий
git clone <repo_url>
cd frontend

# 2. Установить зависимости
npm install

# 3. Настроить .env (VITE_API_BASE_URL)
echo "VITE_API_BASE_URL=https://api.yourdomain.com/api" > .env

# 4. Собрать проект
npm run build

# 5. Деплой dist/ на Nginx / Vercel / Netlify
```

**Пример конфигурации Nginx:**

```nginx
server {
  listen 80;
  server_name yourdomain.com;
  root /var/www/draev-frontend/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api {
    proxy_pass http://localhost:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

---

### Настройка окружения

#### Backend `.env`

```env
# Database (SQLite for development)
DATABASE_URL="file:./dev.db"

# JWT
JWT_SECRET="your-super-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV=production

# CORS (если фронтенд на другом домене)
CORS_ORIGIN="https://yourdomain.com"
```

#### Frontend `.env`

```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

---

### База данных

**Для разработки используется SQLite:**

- База данных создается автоматически при первой миграции
- Файл: `backend/prisma/dev.db`
- Просмотр данных: `npx prisma studio` (откроет веб-интерфейс)

**Для продакшена (PostgreSQL):**

```bash
# Установка PostgreSQL (Ubuntu)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Создание базы данных
sudo -u postgres psql
CREATE DATABASE draev_crm;
CREATE USER draev_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE draev_crm TO draev_user;
\q

# Применение миграций (из backend/)
npx prisma migrate deploy
```

---

### Домен и SSL

**Certbot (Let's Encrypt):**

```bash
# Установка Certbot
sudo apt install certbot python3-certbot-nginx

# Получение SSL сертификата
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Автопродление
sudo certbot renew --dry-run
```

**Результат:**

- Фронтенд: `https://yourdomain.com`
- Backend API: `https://api.yourdomain.com` (или `https://yourdomain.com/api`)

---

## Заключение

Этот документ будет обновляться по мере развития проекта. После добавления Prisma, роутинга Vue, JWT-аутентификации и финальной схемы БД — дополним соответствующие разделы.

**Следующие шаги:**

- Настроить Prisma ORM и создать первые миграции.
- Реализовать модули auth/users/orders в NestJS.
- Добавить Vue Router и state management (Pinia).
- Интегрировать таблицу заявок (TanStack Table / AG Grid).
- Добавить аналитику и визуализацию данных.

---

**Автор:** AI + разработчик  
**Дата создания:** 13 февраля 2026  
**Лицензия проекта:** UNLICENSED (частный проект)
