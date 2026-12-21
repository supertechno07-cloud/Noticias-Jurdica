# LEXIUM v2.0

## Qué cambió
- Se conserva el diseño original: paleta oscura/dorada, tipografías, tarjetas, filtros, panel de tendencias y buscador.
- En cada noticia se agregan herramientas funcionales: análisis jurídico, búsqueda de jurisprudencia, consulta de legislación y preguntas de estudio.
- Biblioteca personal local: permite guardar noticias, abrir su fuente y eliminarlas. Los datos quedan en el navegador mediante localStorage.
- Pie de página con versión visible: **LEXIUM v2.0**.
- Los resultados IA incluyen enlaces devueltos por Google Search grounding cuando Gemini los proporciona; si no hay fuentes, se advierte.
- Mensaje de seguridad actualizado para explicar que la clave Gemini se expone en el navegador.

## Publicación en GitHub Pages
1. Descarga y descomprime el ZIP.
2. En el repositorio, reemplaza los archivos anteriores por los cinco archivos de esta carpeta: `index.html`, `style.css`, `script.js`, `noticias.js` y `README.md`.
3. Confirma los cambios en la rama publicada por GitHub Pages.
4. Recarga la web con Ctrl+F5.
5. Configura Gemini desde el icono ☆ para activar las herramientas IA.

## Importante sobre las claves
La clave de Gemini se guarda en localStorage y las peticiones se realizan desde el navegador. Por tanto, cualquier visitante con acceso al sitio puede inspeccionar y extraer una clave que se configure en ese navegador o que se incluya en el cliente. Para una web pública con usuarios independientes, lo correcto es implementar un backend/serverless y proteger la clave en variables de entorno. No publiques una clave privada en el repositorio.

## Límites conocidos
- Análisis, jurisprudencia, legislación y preguntas requieren una clave válida de Gemini y están sujetos a cuota, disponibilidad y permisos del modelo.
- Los enlaces y fuentes que devuelve Gemini deben comprobarse en los sitios oficiales antes de utilizarlos en trabajos o actuaciones jurídicas. La IA puede equivocarse.
- La biblioteca es local al navegador/dispositivo; no sincroniza entre equipos.
- El feed RSS depende de los proveedores externos y de RSS2JSON; si fallan, se conserva el feed de respaldo original.
- El contenido del feed de respaldo heredado del HTML original no se ha certificado como actualidad vigente.
