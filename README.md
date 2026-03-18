# VPF Dashboard React V2

## Run

```bash
npm install
npm run build:react
ruby server.rb
```

После старта откройте:

- `http://127.0.0.1:9292/reactv2`

Маршруты `/` и `/react` перенаправляются на `/reactv2`.

## Notes

- В проекте оставлен только новый React dashboard `reactv2`.
- Локальный `server.rb` раздает собранный фронт и статические ассеты.
- Данные для локального запуска берутся из статического mock-слоя внутри `react-app/src/features/reactv2`.
- Локальный endpoint `/dashboard.json` и старый ERB demo-экран удалены.
