# Sergios Magic Wand

**Профессиональный просмотрщик Android-логов с нулевой настройкой**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey.svg)

## Возможности

✅ **Встроенный ADB** — работает сразу после установки  
✅ **Множественные устройства** — выбор из списка подключенных девайсов  
✅ **Высокая производительность** — виртуализация для 100,000+ строк  
✅ **Мощные фильтры** — поиск, уровни, теги, PID  
✅ **Экспорт логов** — сохранение в файл  
✅ **Авто-прокрутка** — следование за новыми логами  
✅ **Сохранение настроек** — автоматическое восстановление фильтров

## Установка

### Скачать готовую сборку

Перейдите в [Releases](../../releases) и скачайте версию для вашей платформы:
- **macOS**: `.dmg` файл
- **Windows**: `.msi` или `.exe` установщик
- **Linux**: `.deb` или `.AppImage`

### Сборка из исходников

```bash
# Клонировать репозиторий
git clone https://github.com/YOUR_USERNAME/sergios-magic-wand.git
cd sergios-magic-wand

# Установить зависимости
npm install

# Запустить в режиме разработки
npm run tauri dev

# Собрать production версию
npm run tauri build
```

## Требования для сборки

- Node.js 18+
- Rust 1.70+
- Tauri CLI

## Технологии

- **Frontend**: React + Vite
- **Backend**: Rust + Tauri
- **UI**: react-virtuoso для высокой производительности
- **Bundled**: ADB sidecar (без внешних зависимостей)

## Лицензия

MIT License - смотрите [LICENSE](LICENSE) для деталей.

## Автор

Создано для упрощения работы с Android-логами.
