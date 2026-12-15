# Практическая работа №14 — подготовка релиза

## Состав проекта

Релизный сервер использует Node.js 24, Express 5 и PostgreSQL. API предоставляет CRUD задач, а `/health/live` и `/health/ready` разделяют доступность процесса и базы.

## Конфигурация

Копируйте `.env.example` в `.env` и задавайте секреты только в локальном `.env` или менеджере секретов CI. Поддерживаются `DATABASE_URL`, `API_HOST`, `API_PORT`, `NODE_ENV`, `ENABLE_DEBUG_RESET`, `LOG_LEVEL` и `RELEASE_VERSION`. Reset запрещён в production.

## Запуск и проверка

```powershell
npm.cmd ci
npm.cmd run quality
npm.cmd run release:files
npm.cmd run db:prepare
npm.cmd run test:db
npm.cmd run smoke
```

Для контейнерного запуска настройте `.env`, затем выполните `docker compose config`, `docker compose up --build -d`, `docker compose ps`, `npm.cmd run smoke` и `docker compose down`.

## Health и логи

`GET /health/live` не обращается к базе. `GET /health/ready` проверяет доступность хранилища и возвращает 503 с безопасным сообщением при сбое. HTTP-логи JSON включают request id, метод, путь, статус и длительность; чувствительные поля маскируются.

## Проверки и фактические данные

Unit-тесты и HTTP-тесты запускаются через `npm.cmd test`; база данных проверяется отдельно через `npm.cmd run test:db`. Контейнерные и DB-проверки зависят от локального Docker и PostgreSQL. Записывайте в этот раздел фактический вывод запуска на используемой машине; сборка здесь не запускалась.

## Индивидуальный вариант

Вариант 6: middleware считает активные HTTP-запросы, а graceful shutdown ждёт нулевого счётчика перед закрытием пула. Ожидание ограничено общим таймаутом shutdown; сценарии проверяются в tests/unit/lifecycle.test.js.

## Ограничения

Хранилище одноузловое, регистрация пользователей не входит в проект. Публичный доступ требует отдельной настройки TLS, сети и секретов. Номер варианта и результаты демонстрации фиксируются студентом после локального запуска.





