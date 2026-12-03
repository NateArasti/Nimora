# Сайт Nimora

[EN](README.md)

## Запуск

Нужен Node.js 24. Выполните команды из корня репозитория.

```sh
cd web
npm ci
npm run dev
```

[Открыть сайт локально](http://127.0.0.1:4321/Nimora/). После правок Markdown перезапустите dev-сервер.

## Исходники

- Правила и примеры лежат в `ru/` и `en/`. Источники разделов заданы в [book.yaml](../tools/pdf/book.yaml).
- Палитра и шрифты берутся из NimoraTheme, стили и схема карточек — из Nimora Cards.
- Графика лежит в `assets/nimora/`, иконки сайта — в `assets/web/`.

Коллекции и набор печати хранятся в браузере. Для переноса коллекции экспортируйте `.nimora.json`. PDF печатайте в масштабе 100%.

## Сборка и публикация

```sh
npm run build
npm run preview
```

Сборка лежит в `web/dist/`. В настройках GitHub Pages выберите **GitHub Actions**. Если окружение `github-pages` ограничивает ветки для публикации, разрешите `web`. Сайт собирается и публикуется при каждом пуше в `web`. [Workflow](../.github/workflows/site.yml)

`NIMORA_BASE` меняет префикс `/Nimora`. Версия под логотипом берётся из [version.txt](../version.txt).
