# LEXIUM — actualización conservando el diseño original

Esta versión parte del archivo `index (35).html` que compartiste. Se conservó la identidad visual: fondo oscuro, acentos dorados, tipografías, cabecera, buscador, filtros, tarjetas de noticias, panel lateral y modales.

## Archivos

- `index.html`: estructura de la página.
- `style.css`: estilos originales y pequeños ajustes de accesibilidad.
- `script.js`: filtros, buscador, carga RSS, Gemini y modales.
- `noticias.js`: noticias de respaldo incluidas en tu archivo original.

## Publicación en GitHub Pages

1. Descarga y descomprime el ZIP.
2. Copia los cuatro archivos a la carpeta raíz del repositorio, reemplazando los anteriores después de guardar una copia.
3. Confirma que los nombres sean exactamente `index.html`, `style.css`, `script.js` y `noticias.js`.
4. Haz commit y espera a que GitHub Pages publique los cambios.

## Configuración

- El botón de estrella permite configurar una clave de Gemini y una clave de RSS2JSON.
- Las claves se guardan en `localStorage` del navegador desde el que se configuran.
- No incluyas claves privadas directamente en el código ni compartas capturas que las muestren.
- GitHub Pages es alojamiento estático: no puede ocultar una clave usada desde el navegador. Para una versión pública con una clave centralizada, se necesitaría un backend o función serverless.

## Consideraciones sobre las noticias

- El feed intenta cargar noticias desde los RSS definidos en `script.js` y búsquedas de Google News RSS mediante RSS2JSON.
- La disponibilidad depende de terceros, cuotas, CORS y cambios en las direcciones RSS.
- Si no se pueden cargar noticias en vivo, se muestran las noticias de respaldo que ya estaban en el HTML que compartiste. Son datos heredados del archivo original y deben verificarse antes de usarse como información actual.
- La clasificación por palabras clave es orientativa; revisa la categoría de cada noticia.
- El buscador con Gemini requiere una clave válida y que el modelo/API tenga habilitada la búsqueda fundamentada.

## Nota

No se han inventado nuevas noticias ni se ha cambiado el concepto del sitio. Esta entrega reorganiza el mismo proyecto en archivos separados y añade pequeños ajustes de robustez, accesibilidad y fecha dinámica.
