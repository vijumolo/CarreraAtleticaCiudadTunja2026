# Resultados y Diplomas - Carrera Atlética Ciudad de Tunja 2026

Aplicación web responsiva e interactiva de resultados y diplomas virtuales oficiales para la **XXXIX Carrera Atlética Ciudad de Tunja 2026** (Boyacá, Colombia).

## 🚀 Características de la aplicación
* **Dashboard de Estadísticas**: Resumen en tiempo real del evento (total de participantes, récord de la carrera y ganadores).
* **Filtros Avanzados**:
  * Búsqueda instantánea por Nombre de atleta o Número de Dorsal.
  * Filtro interactivo de Categorías oficiales (Mayores, Sub 18, Máster A, B, C y Recreativa).
  * Filtro por Género (Hombres / Damas).
* **Clasificación Relativa (1°, 2°, 3°...)**: Muestra la posición oficial del corredor dentro de su género y categoría en lugar del puesto general, incluyendo el estilo de podio para medallas de Oro, Plata y Bronce.
* **Visor Interactivo de Diplomas**: Renderiza el diploma individual oficial del deportista en un `<canvas>` HTML5 de alta definición (optimizado para pantallas Retina) utilizando la librería **PDF.js**.
* **Descarga Individual Directa**: Cada diploma está dividido en un PDF de una sola página, permitiendo a los participantes descargar únicamente su certificado personal de forma rápida y ligera.
* **Soporte Offline Completo**: Librerías PDF.js integradas de forma local en la carpeta `lib/` para evitar problemas de red o bloqueos de Web Workers (CORS).

---

## 📂 Estructura del Proyecto
* **`index.html`**: Estructura de la aplicación responsiva.
* **`index.css`**: Estilos del diseño deportivo "premium" (tema oscuro, colores neón, transiciones y rejilla adaptativa).
* **`app.js`**: Lógica de filtrado en tiempo real, actualización de estadísticas y renderizado Canvas del PDF.
* **`data.json`**: Base de datos compilada de los 129 corredores con sus tiempos, posiciones generales, posiciones de categoría y páginas del diploma.
* **`Diplomas_Individual/`**: Carpeta que contiene los 129 archivos PDF individuales para descarga directa.
* **`lib/`**: Librerías locales de PDF.js (`pdf.min.js` y `pdf.worker.min.js`).
* **`servidor.py`**: Servidor de desarrollo local en Python que corrige los tipos MIME en Windows para evitar bloqueos del navegador.
* **`iniciar_app.bat`**: Script de Windows para levantar el servidor local y abrir el navegador en un clic.

---

## 🌐 Cómo Desplegar en Netlify (Gratis y en 1 minuto)

Dado que este proyecto es una aplicación estática (HTML, CSS y JS puro con PDFs), su despliegue en Netlify es sumamente sencillo:

1. Inicie sesión en [Netlify](https://www.netlify.com/).
2. Haga clic en el botón **Add new site** y elija **Import from Git**.
3. Seleccione **GitHub** y autorice el acceso (si es la primera vez).
4. Busque y seleccione el repositorio: `CarreraAtleticaCiudadTunja2026`.
5. En la configuración de despliegue (**Build settings**):
   * **Build command** (Comando de construcción): Déjelo **vacío**.
   * **Publish directory** (Directorio de publicación): Déjelo como está (`.` o raíz).
6. Haga clic en **Deploy CarreraAtleticaCiudadTunja2026** (Desplegar).
7. ¡Listo! Netlify creará un enlace público (ejemplo: `nombre-sitio.netlify.app`) y la aplicación estará en línea al instante. Cada cambio que suba a este repositorio de GitHub se actualizará automáticamente en la web.
