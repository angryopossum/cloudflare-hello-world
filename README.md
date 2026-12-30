# cloudflare-hello-world

Простая статическая страница **Hello, World!** для публикации на **Cloudflare Workers**.

## Структура
- `public/index.html`, `public/hero.png` — статическая страница на `/`
- `src/index.js` — минимальный Worker, отдающий курс ETH/USD из Coinbase API на `/eth` (HTML в браузере, JSON через `/eth?format=json` или заголовок `Accept: application/json`)
- `wrangler.jsonc` — конфигурация Cloudflare Workers (static assets + `main` + observability/traces)

## Деплой через Cloudflare Workers Builds
1. В Cloudflare Dashboard откройте **Workers & Pages → Create application → GitHub**.
2. Авторизуйте приложение **Cloudflare Workers and Pages** для GitHub (если делаете это впервые).
3. Выберите репозиторий `angryopossum/cloudflare-hello-world`.
4. Убедитесь, что имя Worker совпадает с `name` в `wrangler.jsonc`: `cloudflare-hello-world`.
5. Нажмите **Save and Deploy** — после этого каждый push в `main` будет автоматически деплоить новую версию.
