## QA contra producción
- API: https://canchaya-api-7eani7e7ha-uc.a.run.app/api
- Sitio: https://canchaya-cun1890.web.app
- Newman: success
- Playwright: success

```
  DELETE https://canchaya-api-7eani7e7ha-uc.a.run.app/api/canchas/6b31a91c5956ccf6572f5a83 [204 No Content, 946B, 84ms]
  ✓  [global] Responde en menos de 10 s
  ✓  Responde 204 No Content

┌─────────────────────────┬────────────────────┬───────────────────┐
│                         │           executed │            failed │
├─────────────────────────┼────────────────────┼───────────────────┤
│              iterations │                  1 │                 0 │
├─────────────────────────┼────────────────────┼───────────────────┤
│                requests │                 35 │                 0 │
├─────────────────────────┼────────────────────┼───────────────────┤
│            test-scripts │                 68 │                 0 │
├─────────────────────────┼────────────────────┼───────────────────┤
│      prerequest-scripts │                  4 │                 0 │
├─────────────────────────┼────────────────────┼───────────────────┤
│              assertions │                113 │                 0 │
├─────────────────────────┴────────────────────┴───────────────────┤
│ total run duration: 4.1s                                         │
├──────────────────────────────────────────────────────────────────┤
│ total data received: 10.21kB (approx)                            │
├──────────────────────────────────────────────────────────────────┤
│ average response time: 102ms [min: 62ms, max: 260ms, s.d.: 57ms] │
└──────────────────────────────────────────────────────────────────┘

Todas las aserciones pasaron.
  ✓  29 [escritorio] › e2e/interfaz.spec.js:113:5 › Diseño responsivo › E2E-07 catalogo: sin desborde horizontal y con el menú adecuado (1.2s)

  30 passed (18.5s)
```
