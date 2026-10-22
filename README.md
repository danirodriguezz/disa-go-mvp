# DISA GO · MVP

Prototipo interactivo de **DISA GO** dentro de la app Mi Energía DISA, para el Hackathon Talento Canario (reto DISA 2035). Se usa desde el móvil: el jurado lo abre con un QR.

No tiene backend: todo es estado simulado en el navegador (Zustand + localStorage).

## Arrancar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # comprobación antes de desplegar
```

## Cómo se usa

- `/` → bienvenida: **Empezar la historia** (el año de Lucía en 16 pasos) o **Explorar la app por mi cuenta**.
- Botón de claqueta (abajo a la izquierda) → panel de demo: saltar a un momento, cambiar de persona (Lucía, Álex, Nayra) o reiniciar.

## Enlaces directos (para el vídeo y la presentación)

`/demo/<momento>` carga ese momento y abre su pantalla. Con `?clean=1` se oculta el panel de demo; con `?ir=/ruta` se abre otra pantalla en ese mismo momento.

| Momento | Pantalla por defecto |
|---|---|
| `inicio` | WhatsApp de Marta |
| `dia-0` | Inicio |
| `dia-2` | Estación detectada |
| `semana-2` | Crew (solo falta Lucía) |
| `semana-4` | Racha de 4 semanas |
| `semana-5` | Pago + combo tienda (batería al 80 %) |
| `ano-1` | Mi año |
| `nayra` | DISA Rookie |
| `alex` | Estación detectada, eléctrico |

Ejemplo: `/demo/semana-5?ir=/go/recompensas&clean=1`.

## Dónde está cada cosa

- `src/lib/rules.ts`: reglas de la batería (una vez por tipo y semana, tope del 100 %, combo cesta +10 %), hitos y puntos.
- `src/lib/store.ts`: estado y momentos de la demo.
- `src/lib/story.ts`: pasos de la historia guiada.
- `src/lib/data.ts`: personas, estaciones, recompensas y misiones personalizadas.
