# SEO Product Description Generator

Fullstack-инструмент: форма принимает название товара, категорию и ключевые слова, вызывает Flowise чатфлоу через Next.js API route, стримит JSON-результат в UI.

## Запуск

```bash
cp .env.local.example .env.local   # заполнить FLOWISE_API_URL
pnpm install
pnpm dev                           # http://localhost:3000
```

## Настройка Flowise чатфлоу

Создать Chatflow в Flowise UI, добавить три ноды и соединить последовательно:

```
Chat Prompt Template → LLM → LLM Chain ← Structured Output Parser
```

### Нода 1 — Chat Prompt Template

**System Message:**

```
You are an expert e-commerce SEO copywriter. You always write in Russian. Always respond with valid JSON only. Never include markdown, code fences, or any explanation outside the JSON object.
```

**Human Message:**

```
Сгенерируй SEO-контент для следующего товара. Весь текст должен быть на русском языке.

{question}

Верни ТОЛЬКО валидный JSON-объект с такой структурой:
{
  "title": "...",
  "meta_description": "...",
  "h1": "...",
  "description": "...",
  "bullets": ["...", "...", "...", "..."]
}

Правила:
- title: SEO-заголовок, максимум 60 символов, включить основное ключевое слово
- meta_description: 120-160 символов, привлекательно, с призывом к действию
- h1: Заголовок страницы, естественный и читаемый
- description: 150-300 слов, насыщен ключевыми словами но естественно, формат абзаца
- bullets: массив из 4-6 строк, каждая — ключевое преимущество товара, каждая начинается с глагола
```

### Нода 2 — LLM (ChatOpenAI или ChatAnthropic)

| Параметр | Значение | Почему |
|---|---|---|
| Model | `gpt-4o-mini` или `claude-haiku` | Дешёвые, быстрые, достаточно умные для structured output |
| Temperature | `0.3` | Компромисс: стабильный JSON, но текст не шаблонный. При `0` — вырожденные повторы в длинных description |
| Max Tokens | `1200` | description ~300 слов = ~400 токенов + остальные поля ~200 + запас ~600 |

### Нода 3 — Structured Output Parser

| Поле | Тип | Описание |
|---|---|---|
| `title` | string | SEO title |
| `meta_description` | string | Meta description |
| `h1` | string | Page heading |
| `description` | string | Product description |
| `bullets` | string | Key benefits (comma separated) |

**Auto-fix:** включить — Flowise попытается починить невалидный JSON при первой ошибке.

### Получение URL

Сохранить чатфлоу → скопировать полный prediction URL из API-секции Flowise (формат: `https://<host>/api/v1/prediction/<chatflow-id>`) → вставить в `FLOWISE_API_URL`.

## Переменные окружения

| Переменная | Описание | Обязательно |
|---|---|---|
| `FLOWISE_API_URL` | Полный URL prediction endpoint (с chatflow ID) | да |
| `FLOWISE_API_KEY` | API-ключ, если Flowise защищён | нет |
| `FLOWISE_TIMEOUT_MS` | Таймаут запроса в мс (по умолчанию `30000`) | нет |

## Тестирование API

```bash
curl -X POST http://localhost:3000/api/generate-seo \
  -H "Content-Type: application/json" \
  -d '{"product_name":"iPhone 15 Pro","category":"Электроника / Смартфоны","keywords":"OLED, 5G, камера 48МП"}'
```

Ответ — SSE-стрим с чанками `{"type":"token","value":"..."}` и финальным `{"type":"done","result":{...}}`.
