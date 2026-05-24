# 🔗 Habit & Task Management - REST API Endpoints

This document lists all active REST API endpoints in the backend system.

> 🔐 **Authentication Note:** All endpoints (except `/auth/register` and `/auth/login`) are protected and require a valid JWT Access Token passed in the `Authorization: Bearer <token>` header.

---

## 🔐 1. Authentication (`/auth`)

| Method | Endpoint | Description | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Register a new user account. | `RegisterDto` (name, email, password, timezone?) |
| **POST** | `/auth/login` | Log in and receive access & refresh tokens. | `LoginDto` (email, password) |
| **POST** | `/auth/refresh` | Obtain a new access token using a valid refresh token. | `RefreshTokenDto` (refreshToken) |
| **POST** | `/auth/logout` | Invalidate current refresh token and log out. | *(Requires Bearer Token)* |

---

## 👤 2. Users (`/users`)

| Method | Endpoint | Description | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/users/me` | Retrieve the authenticated user's profile and timezone details. | *(Requires Bearer Token)* |
| **POST** | `/users/push-subscription` | Register Web Push credentials for background reminders. | `PushSubscriptionDto` (endpoint, keys: { p256dh, auth }) |
| **POST** | `/users/push-subscription/remove`| Unregister a Web Push subscription. | `{ endpoint: string }` |

---

## 🔁 3. Habits (`/habits`)

| Method | Endpoint | Description | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| **POST** | `/habits` | Create a new habit. | `CreateHabitDto` (title, frequency?) |
| **GET** | `/habits` | List all habits (paginated). | Query Params: `page?`, `limit?` |
| **GET** | `/habits/:id` | Get details of a specific habit by its ID. | Path Param: `:id` (Habit ObjectId) |
| **PATCH** | `/habits/:id` | Update an existing habit. | Path Param: `:id`, `UpdateHabitDto` (title?, frequency?) |
| **DELETE**| `/habits/:id` | Delete a habit permanently. | Path Param: `:id` |
| **POST** | `/habits/:id/toggle` | Toggle completion status for a date (updates streaks in user's timezone). | Path Param: `:id`, Body: `{ date?: string }` (YYYY-MM-DD) |

---

## ✅ 4. Tasks (`/tasks`)

| Method | Endpoint | Description | Request Parameters / Filters |
| :--- | :--- | :--- | :--- |
| **POST** | `/tasks` | Create a new task. | `CreateTaskDto` (title, description?, priority?, dueDate) |
| **GET** | `/tasks` | List tasks with filters. | Query Params: `page?`, `limit?`, `status?`, `priority?`, `startDate?`, `endDate?` |
| **GET** | `/tasks/:id` | Get details of a specific task. | Path Param: `:id` (Task ObjectId) |
| **PATCH** | `/tasks/:id` | Update a task (e.g. mark complete). | Path Param: `:id`, `UpdateTaskDto` (title?, description?, priority?, status?, dueDate?) |
| **DELETE**| `/tasks/:id` | Delete a task. | Path Param: `:id` |

---

## ⏰ 5. Reminders (`/reminders`)

*Reminders run on a background worker process that triggers Web Push notifications when scheduled times occur.*

| Method | Endpoint | Description | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| **POST** | `/reminders` | Schedule a new reminder. | `CreateReminderDto` (type: 'habit' \| 'task', referenceId, scheduledTime) |
| **GET** | `/reminders` | List all scheduled reminders. | Query Params: `page?`, `limit?` |
| **GET** | `/reminders/:id` | Get details of a reminder. | Path Param: `:id` |
| **DELETE**| `/reminders/:id` | Cancel/delete scheduled reminder. | Path Param: `:id` |

---

## 📊 6. Analytics (`/analytics`)

| Method | Endpoint | Description | Request Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/analytics/overview` | Fetch user dashboard completion metrics, streak data, and task distribution. | *(Requires Bearer Token)* |

---

## 🌐 7. System Health

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Basic API health check / root greeting. |

---

## 📖 Swagger Interactive Docs
For complete request/response schemas, DTO validations, and live execution, launch the backend development server and visit:
👉 **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**
