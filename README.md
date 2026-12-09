# Control de Inventario · Programación Web I

## Ejecutar el proyecto

Con Node.js 24 y npm, ejecuta estos comandos desde la raíz del repositorio:

```bash
npm ci
npm run dev
```

Abre la dirección que muestra Vite. Ejecuta `npm run build` para comprobar TypeScript y generar la versión de producción. El inventario se guarda en el navegador donde se registra.

## 1. Pregunta de investigación

¿Cómo puede una aplicación web ayudar a un pequeño negocio a registrar entradas y salidas de inventario y detectar a tiempo los productos con pocas existencias?

## 2. Objetivos e historias de usuario

### HU-01 · Administrar productos

Como persona encargada del inventario, quiero crear, consultar, editar y eliminar productos para mantener actualizado el catálogo.

- El alta registra nombre, categoría, stock inicial, stock mínimo, precio unitario y descripción.
- El listado muestra esos datos, con el stock actual y la fecha del último movimiento.
- Se puede editar la información del producto y confirmar su eliminación. Los cambios se conservan al recargar.

### HU-02 · Registrar movimientos y consultar su historial

Como persona encargada del inventario, quiero registrar entradas y salidas y consultar el historial de cada producto para saber cuándo y cuánto cambió su stock.

- Las entradas suman unidades y las salidas restan. Solo se aceptan cantidades enteras positivas.
- Si una salida supera las existencias, se muestra un error y se conservan el stock y el historial anteriores.
- Cada movimiento válido actualiza la fecha del último movimiento y queda en el historial del producto con su tipo, cantidad y fecha.

### HU-03 · Identificar productos con stock bajo

Como persona encargada del inventario, quiero distinguir los productos que alcanzan su stock mínimo para saber cuáles requieren reposición.

- Un producto con stock actual menor o igual al mínimo se resalta y lleva la etiqueta **Stock bajo**.
- Si el stock vuelve a superar el mínimo, el aviso desaparece.

### HU-04 · Filtrar productos por categoría

Como persona encargada del inventario, quiero filtrar los productos por categoría para encontrar los artículos que pertenezcan al mismo grupo.

- Al seleccionar una categoría, la lista muestra solo los productos que pertenecen a ella.
- Al seleccionar **Todas las categorías**, vuelve a mostrarse el catálogo completo.

## 3. Saberes previos

React permite organizar la interfaz en componentes y actualizarla a partir del estado. TypeScript define los tipos de los productos y movimientos. Tailwind CSS aplica los estilos de la interfaz. LocalStorage conserva los datos entre recargas.

## 4. Investigación y decisiones técnicas

Cada producto tiene un identificador independiente de su nombre. El stock inicial se ingresa al crear el producto. Después, las cantidades cambian mediante movimientos para conservar su trazabilidad. La fecha de la tabla se obtiene del movimiento más reciente. Las categorías se obtienen del catálogo, por lo que una categoría registrada está disponible para filtrar y reutilizar. El inventario y los historiales se guardan juntos bajo una clave de LocalStorage.

## 5. Análisis y verificación

| Historia | Caso de prueba | Resultado esperado |
| --- | --- | --- |
| HU-01 | Crea un producto, cambia su descripción, recarga y elimínalo. | La edición persiste tras recargar. Al confirmar la eliminación, el registro desaparece. |
| HU-02 | Registra una salida de 3 en un producto con 8 unidades. Intenta después retirar 6. | El primer movimiento deja 5 unidades y registra tipo, cantidad y fecha. El segundo se rechaza. |
| HU-03 | Usa un producto con mínimo de 5 y stock de 5. Registra una entrada de 1. | La alerta aparece al inicio y desaparece al llegar a 6. |
| HU-04 | Registra productos en dos categorías y alterna entre una categoría y todas. | La tabla muestra los productos correspondientes a cada selección. |

Los cuatro casos se verificaron en Chrome. También se comprobó la compilación de producción.

## 6. Conclusión

El inventario permite seguir los cambios de existencias por producto y detectar cuáles requieren atención. Guardar el stock junto con su historial mantiene disponible esa información después de recargar la página.
