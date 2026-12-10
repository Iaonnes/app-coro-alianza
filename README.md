# AppCorus V3.8.4.9 — Esquemas para consulta rápida

Versión enfocada en el uso real durante misa y ensayo.

## Cambios principales

- **Esquemas permanece como contexto de trabajo:** abrir una letra no navega a Biblioteca.
- **Letra rápida:** usa texto cuando existe. Las 169 páginas del Cantoral interno tienen un índice de texto ligero para abrir casi al instante; el PDF queda como respaldo.
- **Anterior / Esquema / Siguiente:** permite recorrer todos los cantos de la misa sin cerrar el visor.
- **Gestos en móvil:** deslizar a la izquierda/derecha cambia de canto.
- **Precarga inteligente:** al mostrar el esquema se prepara el índice de letras del Cantoral (mucho más ligero que el PDF) y se adelanta un archivo externo cuando la conexión lo permite.
- **Caché en memoria:** los archivos externos abiertos recientemente no se vuelven a solicitar al backend durante la misma sesión.
- **Lista de cantos más táctil:** filas grandes y claras para uso rápido desde teléfono o tablet.
- Se conserva la prioridad de apertura: **letra AppCorus → página del Cantoral → Drive/Google Docs → archivo original como respaldo**.

## Backend

El contrato del backend **no cambia respecto a V3.8.4.8**. Si ya publicaste el backend de la 3.8.4.8, no necesitas volver a desplegarlo. El archivo incluido se entrega únicamente para conservar un paquete completo.

## PWA

- Versión: **V3.8.4.9**
- Caché: `appcorus-shell-v3.8.4.9`
- La aplicación conserva el flujo de actualización manual mediante **Actualizar ahora**.

## Prueba recomendada

1. Abrir **Esquemas** en Android/iPhone/PC.
2. Confirmar que inicia en el esquema más próximo.
3. Tocar un canto y comprobar que abre **Letra rápida**.
4. Usar **Siguiente** varias veces sin volver a la lista.
5. Usar **Anterior** y verificar que conserva el orden de la misa.
6. Cerrar con **Esquema** y comprobar que se conserva el mismo esquema y posición de la página.
