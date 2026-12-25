# cloudflare-hello-world

Простая статическая страница **Hello, World!** для публикации на **Cloudflare Workers**.

## Структура
- `public/index.html` — статическая HTML-страница
- `wrangler.jsonc` — конфигурация Cloudflare Workers (static assets + observability/traces)

## Деплой через Cloudflare Workers Builds
1. В Cloudflare Dashboard откройте **Workers & Pages → Create application → GitHub**.
2. Авторизуйте приложение **Cloudflare Workers and Pages** для GitHub (если делаете это впервые).
3. Выберите репозиторий `angryopossum/cloudflare-hello-world`.
4. Убедитесь, что имя Worker совпадает с `name` в `wrangler.jsonc`: `cloudflare-hello-world`.
5. Нажмите **Save and Deploy** — после этого каждый push в `main` будет автоматически деплоить новую версию.
