# Diagramas de arquitectura

Los diagramas se escriben como código en [Mermaid](https://mermaid.js.org/) (`.mmd`) y se exportan a PNG para el informe.

| Archivo | Diagrama |
|---|---|
| `c4-contexto` | C4 nivel 1: contexto del sistema |
| `c4-contenedores` | C4 nivel 2: contenedores (SPA, API, BD) |
| `c4-componentes-backend` | C4 nivel 3: componentes de la API Express |
| `despliegue-gcp` | Despliegue en Google Cloud Free Tier |
| `mer` | Modelo entidad-relación |

## Regenerar los PNG

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagramas/mer.mmd -o docs/diagramas/mer.png -s 2 -b white
```

También se pueden editar en línea en <https://mermaid.live>.
