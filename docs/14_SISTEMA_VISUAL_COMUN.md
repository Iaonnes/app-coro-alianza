# AppCorus — Sistema visual común

**Base analizada:** frontend V3.8.7.0  
**Estado:** especificación de referencia; todavía no aplicada globalmente.  
**Alcance:** UI/UX y estilos. No modifica procesos funcionales, backend ni datos.

## 1. Objetivo

Definir un lenguaje visual único para que Inicio, Esquemas, Biblioteca, Calendario, Afinador y Administración se perciban como partes de la misma aplicación. La normalización debe hacerse por componentes y pantallas, no mediante una reescritura masiva de CSS.

## 2. Identidad que debe permanecer

La identidad permanente de AppCorus se compone de rojo institucional, blanco aperlado/marfil y dorado. Los colores del tiempo litúrgico son acentos contextuales y no sustituyen la marca.

| Token lógico | Valor de referencia | Uso |
|---|---|---|
| Marca principal | `#D70000` | Acciones primarias, marca y selección institucional. |
| Marca oscura | `#A90000` | Estados activos, énfasis y gradientes de marca. |
| Rojo secundario | `#BF0000` | Variación de marca, no un color de estado independiente. |
| Perla / superficie | `#FFFFFF` | Tarjetas, formularios y superficies elevadas. |
| Marfil / fondo | `#FFFDF8` | Fondo principal cálido. |
| Oro | `#D8B44A` | Filetes, detalles, iconografía decorativa y bordes selectivos. |
| Oro claro | `#F0D77C` | Fondos festivos o detalles decorativos. |
| Texto principal | `#33292A` | Texto de lectura. |
| Texto secundario | `#756969` | Ayudas, metadatos y etiquetas secundarias. |
| Borde cálido | `#EADADA` | Separadores y contornos discretos. |

Estos valores proceden principalmente de `css/theme-reina.css`, `css/polish-3834.css` y las variables actuales del sistema UIUX. La tabla es una normalización semántica, no una orden para reemplazar todos los colores literales en un solo cambio.

## 3. Colores semánticos

Los estados deben conservar significado constante en todos los módulos:

- Éxito: verde oscuro legible sobre superficie clara.
- Advertencia: ámbar oscuro sobre fondo marfil/amarillo suave.
- Error/destructivo: rojo de error diferenciado del rojo de marca cuando se trate de una operación irreversible.
- Información: azul solo cuando sea imprescindible para distinguir información neutral; evitar que vuelva a dominar fondos, bordes o componentes generales.

El oro `#D8B44A` tiene un contraste aproximado de 1.99:1 sobre blanco; no utilizarlo como texto pequeño ni como único indicador de estado. Puede conservarse para decoración, líneas, iconos grandes y fondos con contraste suficiente.

## 4. Tema litúrgico

El tema litúrgico debe seguir aislado en estas variables:

- `--appcorus-liturgical-accent`
- `--appcorus-liturgical-soft`
- `--appcorus-liturgical-border`

No debe sobrescribir `--reina-rojo`, `--app-primary`, el color de marca ni el estilo de Administración. Los botones primarios y la marca permanecen rojos; los acentos litúrgicos se reservan para navegación, indicadores y acciones secundarias seleccionadas. Navidad (25 de diciembre) y Domingo de Resurrección pueden aumentar el uso de perla y oro, sin cambiar la identidad principal.

## 5. Tipografía

### Estado observado

- `css/style.css` declara Poppins para `body` en sus primeras reglas.
- `css/uiux-3828.css`, cargado después, declara Inter con `!important` para `body`.
- El login `.appcorus-v38-login-overlay` vuelve a declarar Poppins.
- Los controles heredan la fuente del documento en la capa UIUX.

Por la cascada actual, la tipografía global efectiva está orientada a Inter y el login conserva una excepción Poppins. La inconsistencia debe resolverse en una tarea aislada, no reemplazando fuentes a ciegas.

### Recomendación de sistema

Adoptar una sola familia funcional para contenido, formularios, botones y navegación. Inter es la candidata natural porque ya es la que impone la capa UIUX posterior. Si se decide conservar Poppins por identidad, debe utilizarse con una regla explícita y consistente, no por excepciones accidentales. La decisión final debe validarse visualmente en móvil y escritorio antes de eliminar reglas antiguas.

Escala sugerida para nuevos componentes (no representa todavía todos los tamaños existentes):

| Nivel | Tamaño sugerido | Uso |
|---|---:|---|
| Micro | 12 px | Metadatos y ayudas breves. |
| Small | 14 px | Etiquetas, descripciones y navegación secundaria. |
| Body | 16 px | Lectura general y controles. |
| Lead | 18 px | Introducciones o datos destacados. |
| Section | 20–24 px | Encabezados de sección. |
| Page | 26–30 px | Título principal de pantalla. |

## 6. Espaciado, contenedores y superficies

Escala propuesta para nuevas reglas: 4, 8, 12, 16, 20, 24 y 32 px. Evitar nuevos valores arbitrarios salvo que exista una razón responsiva o de accesibilidad.

Radios de referencia ya presentes en las variables actuales: 12, 16, 22 y 28 px. Para nuevos componentes, preferir 12–16 px en controles y 16–22 px en tarjetas/paneles. Reservar radios mayores para superficies principales o modales.

Las tarjetas deberían compartir:
- Fondo blanco o aperlado claro.
- Borde cálido fino.
- Sombra suave y discreta, no una sombra fuerte en cada elemento.
- Título, contenido y acciones con jerarquía clara.
- Estados vacíos y de error explícitos.

No se impondrá un ancho único a todas las pantallas. Inicio, lectura de esquemas, formularios y administración tienen necesidades distintas. Se definirán anchos por tipo de pantalla con una escala coherente y sin reglas contradictorias.

## 7. Componentes comunes

### Botones

- Primario: rojo institucional, texto blanco, una acción principal clara por contexto.
- Secundario: superficie perla, texto de marca y borde cálido discreto.
- Terciario: transparente o de texto, reservado para acciones auxiliares.
- Destructivo: estilo de error y confirmación apropiada; no confundirlo con un botón primario normal.
- Deshabilitado: contraste suficiente para entender su estado sin parecer una acción disponible.

### Formularios

- Etiqueta visible y asociada al control.
- Campos con altura táctil de al menos 44–48 px cuando sea posible.
- Ayuda breve debajo del campo cuando aporte contexto.
- Error junto al campo afectado, con texto además del color.
- Obligatorios identificados; opcionales no deben competir visualmente.

### Navegación

La navegación inferior debe mantener altura estable, respetar `safe-area-inset-bottom` y reservar espacio equivalente en el contenido para no tapar el último elemento. Los iconos pueden recibir el acento litúrgico cuando aplique; la marca y los textos principales conservan la jerarquía institucional.

### Accesibilidad

Conservar foco visible de teclado, estados no dependientes exclusivamente del color, texto legible, objetivos táctiles cómodos y respeto a `prefers-reduced-motion`.

## 8. Reglas de implementación segura

1. No borrar selectores duplicados sin identificar qué declaración gana en la cascada y qué componente la utiliza.
2. No eliminar `!important` de forma masiva; primero convertir una regla por componente y validar el resultado.
3. No mover ni renombrar identificadores HTML o clases que puedan ser consultados por JavaScript.
4. No modificar la lógica de `renderizarInicio`, `enhanceHome`, eventos, esquemas, permisos o persistencia durante una tarea de normalización visual.
5. No cambiar el motor litúrgico ni su cálculo de fechas al homologar componentes.
6. Mantener Administración en identidad roja, sin tematización litúrgica pública.
7. Toda modificación CSS debe comprobarse en móvil pequeño, móvil estándar, tablet y escritorio.

## 9. Secuencia de adopción

1. Añadir tokens semánticos sin cambiar apariencia (capa puente aislada y reversible).
2. Migrar un componente común a la vez: tipografía, botones, campos, tarjetas y encabezados.
3. Validar el componente en al menos dos módulos antes de extenderlo.
4. Aplicar el sistema a Inicio como primera pantalla piloto.
5. Documentar desviaciones justificadas por módulo; no crear excepciones sin registrar su motivo.

## 10. Estado de esta especificación

Esta entrega documenta el sistema propuesto y los hallazgos de cascada. No se ha conectado una nueva hoja CSS al frontend ni se han cambiado estilos visuales activos. El siguiente cambio de código será una capa de tokens semánticos no destructiva y una prueba controlada en Inicio.


## Implementación inicial · V3.8.7.1

Se incorporó `css/design-system-3871.css` como capa aditiva. Los tokens semánticos se definieron en `:root`; los estilos de componentes se limitaron a `#inicio`. No se eliminaron ni reescribieron reglas históricas. La hoja se carga después de las capas existentes para que su alcance sea explícito y reversible.

La capa aún no se considera homologación global. Solo Inicio funciona como pantalla piloto. Los demás módulos conservan su cascada previa hasta que se migren de manera individual y se prueben.
