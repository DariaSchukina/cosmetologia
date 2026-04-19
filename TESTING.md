# Testing Guide

В проекте реализованы 3 этапа тестирования:

1. Автоматическое
2. Нагрузочное
3. Пользовательское

Все материалы лежат в папке `tests`.

## 1. Автоматическое тестирование

Сценарий:

- стартует локальный сервер
- проверяются основные страницы
- проверяется API `GET /api/appointments`
- проверяется безопасный `PUT` round-trip для JSON-базы

Команда:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1
```

Если сервер уже запущен отдельно:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1 -UseExistingServer
```

## 2. Нагрузочное тестирование

Сценарий:

- выполняется серия параллельных запросов
- считается общее число ошибок
- измеряется среднее время ответа
- измеряется примерная пропускная способность

Базовая команда:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1
```

Пример более жёсткого прогона:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -Requests 500 -Workers 20
```

Если сервер уже запущен:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -UseExistingServer
```

## 3. Пользовательское тестирование

Для ручной проверки используй чек-лист:

- [tests/user/UAT_CHECKLIST.md](./tests/user/UAT_CHECKLIST.md)

Что в нём проверяется:

- открытие сайта
- запись клиента
- отображение записи в админке
- защита от повторного занятия того же слота
- сохранение правок администратора
- корректность JSON-файла после нескольких действий

## Рекомендуемый порядок для защиты проекта

1. Запустить сайт:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

2. Прогнать автоматический тест:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\automated\run-smoke.ps1 -UseExistingServer
```

3. Прогнать нагрузочный тест:

```powershell
powershell -ExecutionPolicy Bypass -File .\tests\load\run-load.ps1 -UseExistingServer -Requests 200 -Workers 10
```

4. Показать ручной пользовательский сценарий по чек-листу.
