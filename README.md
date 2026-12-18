# Calibrated Agent

**¿Cuándo debería un agente de IA actuar, preguntar o abstenerse?**

Investigación independiente de [Gustavo Mora](https://orcid.org/0009-0004-5276-3066) sobre decisiones bajo incertidumbre. El modelo compara la utilidad esperada de las tres acciones a partir de la probabilidad de interpretar bien el pedido, el costo de equivocarse y el valor de una aclaración.

[Explorar el sitio](https://gustavomora.github.io/Calibratedagent/) · [Probar el laboratorio](https://gustavomora.github.io/Calibratedagent/laboratorio/) · [English](https://gustavomora.github.io/Calibratedagent/?lang=en) · [Código en main](https://github.com/GustavoMora/Calibratedagent/tree/main)

## Investigación

- [Preprint bilingüe · v4.2.1](https://doi.org/10.5281/zenodo.24096176) con traducción al inglés. Prevalece el original en español.
- [Manuscrito original · v4.2](https://doi.org/10.5281/zenodo.24095743) y [método, evidencia y límites](https://gustavomora.github.io/Calibratedagent/investigacion/).

Trabajo sin revisión por pares. La validación experimental está pendiente. El piloto personal incluye ocho decisiones evaluables. Los escenarios del laboratorio son sintéticos y la probabilidad de comprensión es supuesta. La ejecución correcta es una idealización del modelo.

## Laboratorio

En **Explorar**, elige una acción o revela la regla y modifica los costos. En **Ponerte a prueba**, resuelve cinco situaciones de complejidad creciente. El informe compara autonomía, coincidencia y costo de oportunidad hipotético. La sesión se mantiene en memoria. Los enlaces reproducen situaciones individuales.

## Desarrollo en la rama main

Con Node.js 18+ y npm, desde la raíz del repositorio ejecuta cada comando en orden.

```sh
git switch main
cd SITE_V2_SOURCE
npm ci
npm test
npm run build
npm run preview
```

React, Vite y TypeScript generan tres páginas estáticas. El motor de utilidad está en `src/domain/decisionModel.ts`, los escenarios en `src/simulation/` y la interfaz en `src/components/` y `src/pages/`, dentro de `SITE_V2_SOURCE/`. La visualización 3D se carga bajo demanda. Para publicar en Pages, copia el contenido de `dist/` a la raíz y revisa los cambios antes de hacer commit. El manuscrito y la nota metodológica se mantienen por separado. Los directorios `layer/` y `tools/` contienen recursos históricos.
