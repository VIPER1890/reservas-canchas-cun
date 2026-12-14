## QA contra producción
- API: https://canchaya-api-7eani7e7ha-uc.a.run.app/api
- Sitio: https://canchaya-cun1890.web.app
- Newman: success
- Playwright: success

```
  DELETE https://canchaya-api-7eani7e7ha-uc.a.run.app/api/canchas/6b2036e90f9e38ba02a58255 [204 No Content, 946B, 95ms]
  ✓  [global] Responde en menos de 10 s
  ✓  Responde 204 No Content

┌─────────────────────────┬───────────────────┬───────────────────┐
│                         │          executed │            failed │
├─────────────────────────┼───────────────────┼───────────────────┤
│              iterations │                 1 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│                requests │                27 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│            test-scripts │                54 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│      prerequest-scripts │                 2 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│              assertions │                91 │                 0 │
├─────────────────────────┴───────────────────┴───────────────────┤
│ total run duration: 3.1s                                        │
├─────────────────────────────────────────────────────────────────┤
│ total data received: 8.55kB (approx)                            │
├─────────────────────────────────────────────────────────────────┤
│ average response time: 97ms [min: 69ms, max: 197ms, s.d.: 30ms] │
└─────────────────────────────────────────────────────────────────┘

Todas las aserciones pasaron.
  ✓  27 [escritorio] › e2e/interfaz.spec.js:85:5 › Diseño responsivo › E2E-07 reserva: sin desborde horizontal y con el menú adecuado (864ms)

  27 passed (12.0s)
```
