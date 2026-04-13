import json
import os
import uuid
from datetime import datetime

# --- CONFIGURACIÓN DE PERSISTENCIA ---
DATA_DIR = "data"
FILES = {
    "usuarios": os.path.join(DATA_DIR, "usuarios.json"),
    "computadores": os.path.join(DATA_DIR, "computadores.json"),
    "registros": os.path.join(DATA_DIR, "registros.json"),
    "incidencias": os.path.join(DATA_DIR, "incidencias.json")
}

def init_db():
    """Crea la carpeta de datos y los archivos JSON si no existen."""
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
    for file_path in FILES.values():
        if not os.path.exists(file_path):
            with open(file_path, 'w', encoding='utf-8') as f:
                json.dump([], f)

def read_json(key):
    """Lee datos de un archivo JSON específico."""
    try:
        with open(FILES[key], 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []

def write_json(key, data):
    """Escribe datos en un archivo JSON específico."""
    with open(FILES[key], 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=4)

# --- LÓGICA DE NEGOCIO ---

def crear_usuario():
    nombre = input("Nombre del usuario: ")
    documento = input("Documento: ")
    email = input("Email: ")
    rol = input("Rol (CAMPER/STAFF/ADMIN): ").upper() or "CAMPER"
    
    usuarios = read_json('usuarios')
    nuevo = {
        "id": str(uuid.uuid4()),
        "documento": documento,
        "nombre": nombre,
        "email": email,
        "rol": rol,
        "estado": True
    }
    usuarios.append(nuevo)
    write_json('usuarios', usuarios)
    print(f"\n✅ Usuario {nombre} creado con éxito.")

def crear_computador():
    serial = input("Serial del equipo: ")
    marca = input("Marca: ")
    modelo = input("Modelo: ")
    
    equipos = read_json('computadores')
    nuevo = {
        "id": str(uuid.uuid4()),
        "serial": serial,
        "marca": marca,
        "modelo": modelo,
        "estado_actual": "DISPONIBLE"
    }
    equipos.append(nuevo)
    write_json('computadores', equipos)
    print(f"\n✅ Equipo {serial} registrado.")

def registrar_salida():
    usuarios = read_json('usuarios')
    equipos = read_json('computadores')
    
    print("\n--- Equipos Disponibles ---")
    disponibles = [e for e in equipos if e['estado_actual'] == "DISPONIBLE"]
    for i, e in enumerate(disponibles):
        print(f"{i}. {e['serial']} ({e['marca']})")
    
    if not disponibles:
        print("No hay equipos disponibles.")
        return

    try:
        idx_pc = int(input("Seleccione el índice del equipo: "))
        pc_seleccionado = disponibles[idx_pc]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    doc_user = input("Documento del Camper: ")
    user = next((u for u in usuarios if u['documento'] == doc_user), None)
    
    if not user:
        print("❌ Usuario no encontrado.")
        return

    # Actualizar estado del PC
    for e in equipos:
        if e['id'] == pc_seleccionado['id']:
            e['estado_actual'] = "EN_USO"
            break
    
    registros = read_json('registros')
    nuevo_reg = {
        "id": str(uuid.uuid4()),
        "usuario_id": user['id'],
        "computador_id": pc_seleccionado['id'],
        "fecha_salida": datetime.now().isoformat(),
        "fecha_entrada": None
    }
    
    registros.append(nuevo_reg)
    write_json('computadores', equipos)
    write_json('registros', registros)
    print(f"\n✅ Salida registrada para {user['nombre']}.")

def registrar_entrada():
    registros = read_json('registros')
    equipos = read_json('computadores')
    usuarios = read_json('usuarios')
    
    pendientes = [r for r in registros if r['fecha_entrada'] is None]
    if not pendientes:
        print("No hay préstamos activos.")
        return

    print("\n--- Préstamos Activos ---")
    for i, r in enumerate(pendientes):
        u = next((u for u in usuarios if u['id'] == r['usuario_id']), {"nombre": "Desconocido"})
        e = next((e for e in equipos if e['id'] == r['computador_id']), {"serial": "Desconocido"})
        print(f"{i}. Usuario: {u['nombre']} | Equipo: {e['serial']}")

    try:
        idx = int(input("Seleccione el índice del registro a cerrar: "))
        reg_cerrar = pendientes[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return
    
    # Actualizar registro
    for r in registros:
        if r['id'] == reg_cerrar['id']:
            r['fecha_entrada'] = datetime.now().isoformat()
            break
            
    # Liberar PC
    for e in equipos:
        if e['id'] == reg_cerrar['computador_id']:
            e['estado_actual'] = "DISPONIBLE"
            break
            
    write_json('registros', registros)
    write_json('computadores', equipos)
    print("\n✅ Equipo devuelto con éxito.")

def registrar_incidencia():
    equipos = read_json('computadores')
    incidencias = read_json('incidencias')
    
    serial = input("Ingrese el serial del equipo con falla: ")
    pc = next((e for e in equipos if e['serial'] == serial), None)
    
    if not pc:
        print("❌ Equipo no encontrado.")
        return
        
    tipo = input("Tipo de falla (HARDWARE/SOFTWARE/FISICO): ").upper()
    descripcion = input("Descripción detallada: ")
    es_critico = input("¿El equipo queda inoperable? (s/n): ").lower() == 's'
    
    nueva_incidencia = {
        "id": str(uuid.uuid4()),
        "computador_id": pc['id'],
        "tipo": tipo,
        "descripcion": descripcion,
        "fecha_reporte": datetime.now().isoformat(),
        "resuelto": False
    }
    
    if es_critico:
        for e in equipos:
            if e['id'] == pc['id']:
                e['estado_actual'] = "MANTENIMIENTO"
                break
        write_json('computadores', equipos)
        
    incidencias.append(nueva_incidencia)
    write_json('incidencias', incidencias)
    print("\n✅ Incidencia reportada.")


def listar_usuarios():
    usuarios = read_json('usuarios')
    if not usuarios:
        print("No hay usuarios registrados.")
        return
    print("\n--- Usuarios Registrados ---")
    for i, u in enumerate(usuarios):
        estado = 'Activo' if u.get('estado', True) else 'Inactivo'
        print(f"{i}. {u.get('nombre')} | Documento: {u.get('documento')} | Email: {u.get('email')} | Rol: {u.get('rol')} | {estado}")


def actualizar_usuario():
    usuarios = read_json('usuarios')
    if not usuarios:
        print("No hay usuarios para actualizar.")
        return
    listar_usuarios()
    try:
        idx = int(input("Seleccione el índice del usuario a actualizar: "))
        usuario = usuarios[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    print("Deje el campo vacío para mantener el valor actual.")
    nombre = input(f"Nombre ({usuario.get('nombre')}): ") or usuario.get('nombre')
    documento = input(f"Documento ({usuario.get('documento')}): ") or usuario.get('documento')
    email = input(f"Email ({usuario.get('email')}): ") or usuario.get('email')
    rol = input(f"Rol ({usuario.get('rol')}): ") or usuario.get('rol')
    estado_in = input(f"Estado (s/n) ({'s' if usuario.get('estado', True) else 'n'}): ")
    estado = usuario.get('estado', True)
    if estado_in.lower() in ['s', 'n']:
        estado = estado_in.lower() == 's'

    usuario.update({
        'nombre': nombre,
        'documento': documento,
        'email': email,
        'rol': rol.upper(),
        'estado': estado
    })
    write_json('usuarios', usuarios)
    print(f"\n✅ Usuario {nombre} actualizado.")


def eliminar_usuario():
    usuarios = read_json('usuarios')
    if not usuarios:
        print("No hay usuarios para eliminar.")
        return
    listar_usuarios()
    try:
        idx = int(input("Seleccione el índice del usuario a eliminar: "))
        usuario = usuarios[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    confirm = input(f"¿Seguro que desea eliminar a {usuario.get('nombre')}? (s/n): ")
    if confirm.lower() != 's':
        print("Operación cancelada.")
        return

    usuarios.pop(idx)
    write_json('usuarios', usuarios)
    print("\n✅ Usuario eliminado.")


def listar_computadores():
    equipos = read_json('computadores')
    if not equipos:
        print("No hay computadores registrados.")
        return
    print("\n--- Computadores Registrados ---")
    for i, e in enumerate(equipos):
        print(f"{i}. {e.get('serial')} | {e.get('marca')} {e.get('modelo')} | Estado: {e.get('estado_actual')}")


def actualizar_computador():
    equipos = read_json('computadores')
    if not equipos:
        print("No hay computadores para actualizar.")
        return
    listar_computadores()
    try:
        idx = int(input("Seleccione el índice del computador a actualizar: "))
        equipo = equipos[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    print("Deje el campo vacío para mantener el valor actual.")
    serial = input(f"Serial ({equipo.get('serial')}): ") or equipo.get('serial')
    marca = input(f"Marca ({equipo.get('marca')}): ") or equipo.get('marca')
    modelo = input(f"Modelo ({equipo.get('modelo')}): ") or equipo.get('modelo')
    estado = input(f"Estado ({equipo.get('estado_actual')}): ") or equipo.get('estado_actual')

    equipo.update({
        'serial': serial,
        'marca': marca,
        'modelo': modelo,
        'estado_actual': estado
    })
    write_json('computadores', equipos)
    print(f"\n✅ Computador {serial} actualizado.")


def eliminar_computador():
    equipos = read_json('computadores')
    if not equipos:
        print("No hay computadores para eliminar.")
        return
    listar_computadores()
    try:
        idx = int(input("Seleccione el índice del computador a eliminar: "))
        equipo = equipos[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    confirm = input(f"¿Seguro que desea eliminar el equipo {equipo.get('serial')}? (s/n): ")
    if confirm.lower() != 's':
        print("Operación cancelada.")
        return

    equipos.pop(idx)
    write_json('computadores', equipos)
    print("\n✅ Computador eliminado.")


def listar_registros():
    registros = read_json('registros')
    usuarios = read_json('usuarios')
    equipos = read_json('computadores')
    if not registros:
        print("No hay registros.")
        return
    print("\n--- Registros ---")
    for i, r in enumerate(registros):
        u = next((u for u in usuarios if u['id'] == r.get('usuario_id')), {'nombre': 'Desconocido'})
        e = next((e for e in equipos if e['id'] == r.get('computador_id')), {'serial': 'Desconocido'})
        estado = 'Abierto' if r.get('fecha_entrada') is None else 'Cerrado'
        print(f"{i}. Usuario: {u.get('nombre')} | Equipo: {e.get('serial')} | Salida: {r.get('fecha_salida')} | Entrada: {r.get('fecha_entrada')} | {estado}")


def listar_incidencias():
    incidencias = read_json('incidencias')
    equipos = read_json('computadores')
    if not incidencias:
        print("No hay incidencias registradas.")
        return
    print("\n--- Incidencias ---")
    for i, inc in enumerate(incidencias):
        e = next((e for e in equipos if e['id'] == inc.get('computador_id')), {'serial': 'Desconocido'})
        estado = 'Resuelto' if inc.get('resuelto') else 'Pendiente'
        print(f"{i}. Equipo: {e.get('serial')} | Tipo: {inc.get('tipo')} | Fecha: {inc.get('fecha_reporte')} | {estado} | {inc.get('descripcion')}")


def resolver_incidencia():
    incidencias = read_json('incidencias')
    equipos = read_json('computadores')
    pendientes = [inc for inc in incidencias if not inc.get('resuelto')]
    if not pendientes:
        print("No hay incidencias pendientes.")
        return
    for i, inc in enumerate(pendientes):
        e = next((e for e in equipos if e['id'] == inc.get('computador_id')), {'serial': 'Desconocido'})
        print(f"{i}. Equipo: {e.get('serial')} | Tipo: {inc.get('tipo')} | Fecha: {inc.get('fecha_reporte')}")

    try:
        idx = int(input("Seleccione el índice de la incidencia a marcar como resuelta: "))
        incidencia = pendientes[idx]
    except (ValueError, IndexError):
        print("❌ Selección inválida.")
        return

    # Marcar como resuelta
    for inc in incidencias:
        if inc['id'] == incidencia['id']:
            inc['resuelto'] = True
            break

    # Liberar equipo (si estaba en mantenimiento)
    for e in equipos:
        if e['id'] == incidencia.get('computador_id'):
            if e.get('estado_actual') == 'MANTENIMIENTO':
                e['estado_actual'] = 'DISPONIBLE'
            break

    write_json('incidencias', incidencias)
    write_json('computadores', equipos)
    print("\n✅ Incidencia marcada como resuelta.")

def menu():
    init_db()
    while True:
        print("\n=== SISTEMA DE GESTIÓN CAMPUSLANDS (CLI) ===")
        print("1. Registrar Usuario")
        print("2. Registrar Computador")
        print("3. Salida de Equipo (Check-out)")
        print("4. Entrada de Equipo (Check-in)")
        print("5. Reportar Incidencia")
        print("6. Listar Usuarios")
        print("7. Actualizar Usuario")
        print("8. Eliminar Usuario")
        print("9. Listar Computadores")
        print("10. Actualizar Computador")
        print("11. Eliminar Computador")
        print("12. Listar Registros")
        print("13. Listar Incidencias")
        print("14. Resolver Incidencia")
        print("15. Salir")

        opcion = input("\nSeleccione una opción: ")

        if opcion == "1":
            crear_usuario()
        elif opcion == "2":
            crear_computador()
        elif opcion == "3":
            registrar_salida()
        elif opcion == "4":
            registrar_entrada()
        elif opcion == "5":
            registrar_incidencia()
        elif opcion == "6":
            listar_usuarios()
        elif opcion == "7":
            actualizar_usuario()
        elif opcion == "8":
            eliminar_usuario()
        elif opcion == "9":
            listar_computadores()
        elif opcion == "10":
            actualizar_computador()
        elif opcion == "11":
            eliminar_computador()
        elif opcion == "12":
            listar_registros()
        elif opcion == "13":
            listar_incidencias()
        elif opcion == "14":
            resolver_incidencia()
        elif opcion == "15":
            break
        else:
            print("Opción no válida.")

if __name__ == "__main__":
    menu()