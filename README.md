# AI Pages

[Русская версия](https://w111.github.io/AI-Pages/?lang=ru) · [English version](https://w111.github.io/AI-Pages/?lang=en)

Личная коллекция браузерных проектов. На [главной](./index.html) можно посмотреть примеры кода и результата, открыть
редактор диаграмм, сравнить страны, извлечь палитру фотографии и попробовать ещё 17 проектов. Фильтры разделяют 20 работ
на ИИ, данные, инструменты и интерактивные приложения. [Эксперименты](./experiments.html) собраны в отдельный список с
поиском по названию, задаче и технологии. По умолчанию видны демо и проекты в работе. Старые варианты доступны через
фильтр «Архив» и поиск по всему сайту. В экспериментах кнопка ‹ справа открывает навигацию, настройки и ссылку на
исходник. Esc закрывает меню.

У каждой работы свой HTML-файл. Сборка не нужна. Часть работ обращается к внешним сервисам или загружает модели. Для
поиска сразу по обоим разделам запустите локальный HTTP-сервер.

## 🚀 Быстрый старт

1. **Откройте главную страницу:** [index.html](./index.html)
2. **Выберите интересующий инструмент** из каталога
3. **Начните экспериментировать** - всё работает в браузере!

### Локальный запуск

```bash
# Клонируйте репозиторий
git clone https://github.com/w111/AI-Pages.git
cd AI-Pages

# Запустите локальный сервер
python -m http.server 8000
# или
npx serve .

# Откройте в браузере
open http://localhost:8000
```

## 🛠️ Технологии

- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **3D графика:** Three.js
- **Python в браузере:** Pyodide
- **Карты:** OpenLayers
- **ML интерфейсы:** Gradio Lite
- **Тестирование:** Playwright, pytest
- **CI/CD:** GitHub Actions
- **Хостинг:** GitHub Pages
- **Free API** <https://github.com/public-apis/public-apis>

## 📚 Документация

- 📋 [Техническое задание (PRD)](./docs/PRD_AI_PAGES.md)
- 🏗️ [Архитектурная документация](./docs/ARCHITECTURE.md)
- 📖 [Индекс документации](./docs/INDEX.md)

## 🤝 Участие в разработке

Мы приветствуем вклад сообщества! Подробнее в [архитектурной документации](./docs/ARCHITECTURE.md).

### 🚀 Быстрый старт для разработчиков

```bash
# 1. Клонирование и установка
git clone <repo-url> && cd AI-Pages
npm install  # Автоматически настроит pre-commit hooks

# 2. Проверка среды (точная копия CI)
./scripts/ci-local.sh

# 3. Разработка с автопроверкой
git add . && git commit -m "fix: feature"  # ← Автоматическая проверка!
```

### Как добавить новое приложение

1. Создайте самодостаточный HTML файл
2. Добавьте подробные комментарии
3. Добавьте строку в `experiments.html` и адрес в `tests/catalog.json` по [правилам каталога](CODING_STANDARDS.md)
4. Добавьте тесты
5. Создайте Pull Request

## 🧪 Тестирование и качество

```bash
# Полная проверка как в CI/CD
./scripts/ci-local.sh

# Отдельные проверки
npm run lint               # Все линтеры
npm test                   # Python тесты (основные)
npm run test:e2e          # Playwright E2E тесты
npm run lint:js:ci        # JavaScript как в GitHub Actions
```

**🪝 Pre-commit hooks:** Автоматическая проверка качества перед каждым коммитом.

Подробнее в [архитектурной документации](./docs/ARCHITECTURE.md) → раздел CI/CD.

## 📄 Лицензия

Этот проект распространяется под лицензией MIT. См. файл [LICENSE](LICENSE) для подробностей.

## 🤝 Участие в проекте

**Как помочь:**

- 🐛 **Баги:** GitHub Issues с описанием и шагами
- 💡 **Идеи:** Issues с меткой `enhancement`
- 🚀 **Новые приложения:** Самодостаточные HTML с тестами
- 📝 **Документация:** Улучшения и переводы

**Процесс:**

```bash
git clone https://github.com/w111/AI-Pages.git
cd AI-Pages && npm install && pip install -r requirements.txt
git checkout -b feature/your-feature
# Разработка + тесты
# Pull Request с описанием
```

**Quality Gates:** Линтинг → E2E тесты → Security → Performance → Deploy

## 🌟 Поддержка проекта

- ⭐ Поставьте звездочку на GitHub
- 🤝 Внесите свой вклад через Pull Request

## 📞 Контакты

- **GitHub Issues:** [Создать issue](https://github.com/w111/AI-Pages/issues)
- **Документация:** [docs/](./docs/)
- **Demo:** [GitHub Pages](https://w111.github.io/AI-Pages)

---

**AI Pages** - это не просто коллекция примеров, это платформа для изучения и экспериментов с современными
веб-технологиями! 🚀

## Сняты с поддержки (deprecated)

`professions.html` и `multi_compiler.html` исключены из каталога. Прямые адреса оставлены для старых ссылок.
