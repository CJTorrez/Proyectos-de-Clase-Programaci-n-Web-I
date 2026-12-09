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
- El listado muestra esos datos con el stock actual.
- Se puede editar la información del producto y confirmar su eliminación. Los cambios se conservan al recargar.

## 3. Saberes previos

React permite organizar la interfaz en componentes y actualizarla a partir del estado. TypeScript define los tipos de los productos. Tailwind CSS aplica los estilos de la interfaz. LocalStorage conserva los datos entre recargas.

## 4. Análisis y verificación

| Historia | Caso de prueba | Resultado esperado |
| --- | --- | --- |
| HU-01 | Crea un producto, cambia su descripción, recarga y elimínalo. | La edición persiste tras recargar. Al confirmar la eliminación, el registro desaparece. |
