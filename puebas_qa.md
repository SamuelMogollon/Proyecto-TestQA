# Pruebas QA - Sistema de Control de Computadores

## Crear usuario válido
**Precondición:** El sistema está en ejecución y el archivo `data/usuarios.json` contiene una lista válida.

**Pasos:**
1. Enviar una solicitud POST a `/api/usuarios` con un JSON que incluya `id`, `nombre`, `email` y `rol`.
2. Validar el código de respuesta.
3. Consultar los usuarios con GET a `/api/usuarios`.

**Resultado esperado:**  
El POST responde con código 201 y el mensaje `Usuario registrado`.  
El GET incluye el nuevo usuario con los datos enviados.

---

## Consultar usuarios existentes
**Precondición:** Existe al menos un usuario en `data/usuarios.json`.

**Pasos:**
1. Enviar una solicitud GET a `/api/usuarios`.
2. Revisar la respuesta.

**Resultado esperado:**  
Código 200 y una lista JSON con usuarios que contienen `id`, `nombre`, `email` y `rol`.

---

## Crear computador válido
**Precondición:** El sistema está activo y `data/computadores.json` contiene datos válidos.

**Pasos:**
1. Enviar POST a `/api/computadores` con `serial`, `marca` y `modelo`.
2. Validar la respuesta.
3. Consultar la lista con GET a `/api/computadores`.

**Resultado esperado:**  
El POST devuelve 201 con `Equipo registrado`.  
El GET muestra el nuevo equipo con estado `disponible`.

---

## Consultar computadores existentes
**Precondición:** Existe al menos un computador registrado.

**Pasos:**
1. Enviar GET a `/api/computadores`.
2. Revisar la respuesta.

**Resultado esperado:**  
Código 200 y lista JSON con `serial`, `marca`, `modelo` y `estado`.

---

## Asignar computador disponible
**Precondición:** Existe un usuario válido y un computador con estado `disponible`.

**Pasos:**
1. Enviar POST a `/api/asignar` con `usuario_id` y `serial`.
2. Validar respuesta.
3. Consultar historial (`/api/historial`).
4. Consultar computadores (`/api/computadores`).

**Resultado esperado:**  
Respuesta 200 con `Asignación exitosa`.  
El historial registra la asignación con estado `activo`.  
El computador cambia a estado `asignado`.

---

## Ver historial de uso
**Precondición:** Se ha realizado al menos una asignación.

**Pasos:**
1. Enviar GET a `/api/historial`.
2. Revisar los datos.

**Resultado esperado:**  
Código 200 y registros con `id`, `serial`, `usuario_id`, `fecha_salida` y `estado`.

---

## Validar creación de usuario incompleto
**Precondición:** Sistema activo.

**Pasos:**
1. Enviar POST a `/api/usuarios` sin `email` o `rol`.
2. Validar respuesta.

**Resultado esperado:**  
Código 400 o error de validación.  
El usuario no se registra.

---

## Validar serial duplicado
**Precondición:** Ya existe un computador con un `serial` específico.

**Pasos:**
1. Enviar POST a `/api/computadores` con el mismo `serial`.

**Resultado esperado:**  
Código 400 con mensaje `Serial ya existe`.  
No se crea un duplicado.

---

## Validar asignación de equipo no disponible
**Precondición:** Existe un computador en estado `asignado` o `mantenimiento`.

**Pasos:**
1. Enviar POST a `/api/asignar` con ese `serial`.

**Resultado esperado:**  
Código 400 con `Equipo no disponible`.  
No se registra asignación.

---

## Validar usuario inexistente en asignación
**Precondición:** Existe un computador disponible.

**Pasos:**
1. Enviar POST a `/api/asignar` con un `usuario_id` que no existe.

**Resultado esperado:**  
Idealmente código 400 con error.  
Si no se valida, se documenta como fallo.

---

## Validar creación de computador incompleto
**Precondición:** Endpoint activo.

**Pasos:**
1. Enviar POST a `/api/computadores` sin `serial`, `marca` o `modelo`.

**Resultado esperado:**  
Código 400 o error de validación.  
No se registra el equipo.

---

## Validar integridad de archivos JSON
**Precondición:** Se han realizado operaciones en el sistema.

**Pasos:**
1. Revisar `data/usuarios.json`, `data/computadores.json` y `data/registros.json`.
2. Validar formato y contenido.

**Resultado esperado:**  
Archivos JSON válidos, sin corrupción ni duplicados indebidos, y consistentes con las operaciones realizadas.