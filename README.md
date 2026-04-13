## PROMPTS PARA DESARROLLAR UN SISTEMA DE CONTROL INTERNO DE COMPUTADORES.

Este documento contiene la secuencia de prompts utilizados para transformar un prototipo visual en un sistema Fullstack funcional con arquitectura profesional.

1. Diseño Técnico e Ingeniería

Prompt: Actúa como un ingeniero de software. Convierte los requerimientos del código HTML proporcionado en un diseño técnico para una aplicación web. Incluye arquitectura, stack propuesto y modelo de datos.

2. Diseño de Persistencia (JSON)

Prompt: Actúa como un backend developer experto en manejo de datos con JSON. Diseña la estructura de persistencia para el sistema usando archivos JSON. Incluye la estructura de usuarios.json, computadores.json, registros.json e incidencias.json, ejemplos reales, manejo de IDs y simulación de relaciones entre entidades.

3. Migración a Base de Datos NoSQL

Prompt: ¿Es muy loco si lo hago con MongoDB? Diseña la estructura de colecciones y documentos para MongoDB que reemplace la persistencia en archivos JSON, manteniendo la trazabilidad farmacéutica.

4. Construcción del Backend (Flask)

Prompt: Actúa como un desarrollador backend experto en Flask. Construye el backend del sistema usando Python + Flask y MongoDB. Implementa el CRUD de usuarios, productos, registro de PQRS y filtrado por tipos. Incluye lectura/escritura en la base de datos y rutas organizadas (GET, POST).

5. Desarrollo del Frontend (Administrativo)

Prompt: Actúa como un desarrollador frontend. Crea las vistas del sistema (Dashboard, Registro de usuarios, Registro de productos, Listar PQRS e Historial). Incluye HTML estructurado, formularios funcionales, CSS limpio con Tailwind y la integración necesaria con los endpoints de Flask.

6. Arquitectura de Software y Organización

Prompt: Actúa como un arquitecto de software. Organiza el proyecto completo. Define la estructura de carpetas (/app.py, /templates, /static, /data), explica cada archivo y define las buenas prácticas de desarrollo para el equipo.

7. Integración Fullstack Senior

Prompt: Actúa como un desarrollador fullstack senior. Integra todo el sistema: Backend Flask, base de datos MongoDB y Frontend HTML/CSS. Entrega el código final funcional, explica cómo conectar ambos extremos y proporciona instrucciones paso a paso para ejecutar el proyecto.

# PRUEBAS DE CALIDAD (QA)

##  Caso 1: Asignación de computador disponible

**Precondiciones:**  
Debe existir un usuario con un `id` válido en `data/usuarios.json` y al menos un computador con estado `disponible` en `data/computadores.json`.

**Pasos a ejecutar:**  
1. Realizar una solicitud POST al endpoint `/api/asignar` enviando `usuario_id` y `serial`.  
2. Validar el código de respuesta obtenido.  
3. Consultar el historial mediante una petición GET a `/api/historial`.  
4. Consultar la lista de computadores con una petición GET a `/api/computadores`.  

**Resultado esperado:**  
- La petición POST responde con código **200** y el mensaje `Asignación exitosa`.  
- El historial refleja un nuevo registro con estado `activo`.  
- El computador asignado cambia su estado a `asignado`.  

---

##  Caso 2: Registro de uso en el historial

**Precondiciones:**  
El sistema debe haber registrado al menos una asignación previamente mediante el endpoint `/api/asignar`.

**Pasos a ejecutar:**  
1. Enviar una solicitud GET a `/api/historial`.  
2. Analizar la información retornada.  

**Resultado esperado:**  
- La respuesta es **200**.  
- Se obtiene una lista de registros con los campos:  
  `id`, `serial`, `usuario_id`, `fecha_salida` y `estado`.  

---

##  Caso 3: Validación de creación de usuario con datos incompletos

**Precondiciones:**  
El sistema debe estar en ejecución.

**Pasos a ejecutar:**  
1. Enviar una solicitud POST a `/api/usuarios` con un JSON que omita campos obligatorios como `email` o `rol`.  
2. Verificar la respuesta del servidor.  

**Resultado esperado:**  
- El sistema responde con código **400**.  
- Mensaje: `Campos incompletos`.  

---

##  Caso 4: Validación de creación de computador con datos incompletos

**Precondiciones:**  
El sistema debe estar en ejecución.

**Pasos a ejecutar:**  
1. Realizar una petición POST a `/api/computadores` con un JSON que no incluya `marca` o `modelo`.  
2. Validar el código de respuesta.  

**Resultado esperado:**  
- El sistema retorna código **400**.  
- Mensaje: `Campos incompletos`.  