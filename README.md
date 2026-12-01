# Learning Tracker

Tracker de hábitos personal para Windows, con estilo morado oscuro.

## ⬇️ Descargar

Ve a **[Releases → última versión](../../releases/latest)** y descarga:

- **`Learning Tracker - Instalador X.X.X.exe`**: se instala como un programa normal, con ícono en el escritorio y en el menú Inicio.
- **`Learning Tracker - Portable X.X.X.exe`**: no se instala; doble clic y se abre.

> La primera vez Windows puede mostrar **"Windows protegió su PC"** porque la app no está firmada por una empresa.
> Pulsa **Más información → Ejecutar de todas formas**.

Después pulsa **Crear cuenta**. Cada persona tiene su propia cuenta y sus datos se guardan solo en su ordenador.

## 📱 En el móvil (Android / iPhone)

Abre **https://leninlp.github.io/learning-tracker/** en el móvil:

- **Android (Chrome / Brave):** menú ⋮ → **Instalar app** (o "Añadir a pantalla de inicio").
- **iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.

Queda como una app con su ícono y funciona sin internet.

## ☁️ Sincronización con Google Drive (PC + móvil)

En **Ajustes → Sincronización con Google Drive → Conectar con Google Drive**:
- Cada cambio se sube solo a una **carpeta privada de la app** dentro de tu Drive. La app no puede ver tus otros archivos.
- Al abrir la app en la laptop o en el teléfono, se carga lo más reciente.
- En el móvil, Google pide **un toque para reconectar** si pasó más de 1 hora. En el PC se queda conectada.
- Usa la app en un dispositivo a la vez para que un cambio no pise a otro.

Política de privacidad: [privacidad.html](https://leninlp.github.io/learning-tracker/privacidad.html)

## ✨ Qué tiene

- ✅ Hábitos con emoji y categoría; puedes crearlos, editarlos y borrarlos
- 📅 Tabla semanal y calendario mensual (en cuadrícula o en tabla)
- 📝 Notas por hábito y por día, y reflexiones semanales y mensuales
- 🔥 Rachas, % de cumplimiento semanal y mensual, y gráficas de progreso
- 🎯 Metas con fecha límite, por pasos o vinculadas a un hábito
- 📚 Plantillas de rutinas (mañana, noche, deporte, estudio…)
- 📖 Versículo del día: 366 versículos de la Reina-Valera 1909 (dominio público)
- ☁️ Sincronización opcional con una carpeta de Google Drive para usarlo en varias laptops
- 💾 Respaldo e importación en un archivo `.json`

## 🛠️ Para desarrolladores

Requiere [Node.js](https://nodejs.org).

```powershell
npm install
npm start          # abre la app
npm run build      # genera el instalador y el portable en dist/
```

También se puede usar en el navegador abriendo `index.html`.
