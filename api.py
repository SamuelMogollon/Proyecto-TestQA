from flask import Flask, jsonify, request, abort
from flask_cors import CORS
import uuid
from datetime import datetime

# Reutilizamos las funciones de persistencia de main.py
import main as core

app = Flask(__name__, static_folder='static', static_url_path='')
# Allow cross-origin requests (useful if the frontend is served from a different origin)
CORS(app)

# Helpers
def find_item(items, item_id):
    return next((i for i in items if i.get('id') == item_id), None)

# --- Usuarios ---
@app.route('/api/usuarios', methods=['GET'])
def get_usuarios():
    return jsonify(core.read_json('usuarios'))

@app.route('/api/usuarios/<item_id>', methods=['GET'])
def get_usuario(item_id):
    usuarios = core.read_json('usuarios')
    u = find_item(usuarios, item_id)
    if not u:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    return jsonify(u)

@app.route('/api/usuarios', methods=['POST'])
def create_usuario():
    payload = request.get_json() or {}
    nombre = payload.get('nombre')
    documento = payload.get('documento')
    email = payload.get('email')
    rol = (payload.get('rol') or 'CAMPER').upper()
    if not nombre or not documento:
        return jsonify({'error': 'nombre y documento son obligatorios'}), 400

    usuarios = core.read_json('usuarios')
    nuevo = {
        'id': str(uuid.uuid4()),
        'documento': documento,
        'nombre': nombre,
        'email': email,
        'rol': rol,
        'estado': True
    }
    usuarios.append(nuevo)
    core.write_json('usuarios', usuarios)
    return jsonify(nuevo), 201

@app.route('/api/usuarios/<item_id>', methods=['PUT'])
def update_usuario(item_id):
    payload = request.get_json() or {}
    usuarios = core.read_json('usuarios')
    u = find_item(usuarios, item_id)
    if not u:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    # actualizar campos si vienen
    for k in ['nombre', 'documento', 'email']:
        if k in payload:
            u[k] = payload[k]
    if 'rol' in payload:
        u['rol'] = payload['rol'].upper()
    if 'estado' in payload:
        u['estado'] = bool(payload['estado'])
    core.write_json('usuarios', usuarios)
    return jsonify(u)

@app.route('/api/usuarios/<item_id>', methods=['DELETE'])
def delete_usuario(item_id):
    usuarios = core.read_json('usuarios')
    u = find_item(usuarios, item_id)
    if not u:
        return jsonify({'error': 'Usuario no encontrado'}), 404
    usuarios = [x for x in usuarios if x.get('id') != item_id]
    core.write_json('usuarios', usuarios)
    return jsonify({'ok': True})

# --- Computadores ---
@app.route('/api/computadores', methods=['GET'])
def get_computadores():
    return jsonify(core.read_json('computadores'))

@app.route('/api/computadores/<item_id>', methods=['GET'])
def get_computador(item_id):
    equipos = core.read_json('computadores')
    e = find_item(equipos, item_id)
    if not e:
        return jsonify({'error': 'Computador no encontrado'}), 404
    return jsonify(e)

@app.route('/api/computadores', methods=['POST'])
def create_computador_api():
    payload = request.get_json() or {}
    serial = payload.get('serial')
    marca = payload.get('marca')
    modelo = payload.get('modelo')
    if not serial:
        return jsonify({'error': 'serial es obligatorio'}), 400
    equipos = core.read_json('computadores')
    nuevo = {
        'id': str(uuid.uuid4()),
        'serial': serial,
        'marca': marca,
        'modelo': modelo,
        'estado_actual': 'DISPONIBLE'
    }
    equipos.append(nuevo)
    core.write_json('computadores', equipos)
    return jsonify(nuevo), 201

@app.route('/api/computadores/<item_id>', methods=['PUT'])
def update_computador(item_id):
    payload = request.get_json() or {}
    equipos = core.read_json('computadores')
    e = find_item(equipos, item_id)
    if not e:
        return jsonify({'error': 'Computador no encontrado'}), 404
    for k in ['serial', 'marca', 'modelo', 'estado_actual']:
        if k in payload:
            e[k] = payload[k]
    core.write_json('computadores', equipos)
    return jsonify(e)

@app.route('/api/computadores/<item_id>', methods=['DELETE'])
def delete_computador(item_id):
    equipos = core.read_json('computadores')
    e = find_item(equipos, item_id)
    if not e:
        return jsonify({'error': 'Computador no encontrado'}), 404
    equipos = [x for x in equipos if x.get('id') != item_id]
    core.write_json('computadores', equipos)
    return jsonify({'ok': True})

# --- Registros (préstamos) ---
@app.route('/api/registros', methods=['GET'])
def get_registros():
    return jsonify(core.read_json('registros'))

@app.route('/api/registros/<item_id>', methods=['GET'])
def get_registro(item_id):
    registros = core.read_json('registros')
    r = find_item(registros, item_id)
    if not r:
        return jsonify({'error': 'Registro no encontrado'}), 404
    return jsonify(r)

@app.route('/api/registros', methods=['POST'])
def create_registro():
    payload = request.get_json() or {}
    usuario_id = payload.get('usuario_id')
    computador_id = payload.get('computador_id')
    if not usuario_id or not computador_id:
        return jsonify({'error': 'usuario_id y computador_id son obligatorios'}), 400
    usuarios = core.read_json('usuarios')
    equipos = core.read_json('computadores')
    user = find_item(usuarios, usuario_id)
    equipo = find_item(equipos, computador_id)
    if not user or not equipo:
        return jsonify({'error': 'Usuario o computador no encontrados'}), 404
    if equipo.get('estado_actual') != 'DISPONIBLE':
        return jsonify({'error': 'Computador no disponible'}), 400
    registros = core.read_json('registros')
    nuevo = {
        'id': str(uuid.uuid4()),
        'usuario_id': usuario_id,
        'computador_id': computador_id,
        'fecha_salida': datetime.now().isoformat(),
        'fecha_entrada': None
    }
    registros.append(nuevo)
    # actualizar estado del equipo
    for e in equipos:
        if e.get('id') == computador_id:
            e['estado_actual'] = 'EN_USO'
            break
    core.write_json('registros', registros)
    core.write_json('computadores', equipos)
    return jsonify(nuevo), 201

@app.route('/api/registros/<item_id>/entrada', methods=['PUT'])
def registro_entrada(item_id):
    registros = core.read_json('registros')
    equipos = core.read_json('computadores')
    r = find_item(registros, item_id)
    if not r:
        return jsonify({'error': 'Registro no encontrado'}), 404
    if r.get('fecha_entrada') is not None:
        return jsonify({'error': 'Registro ya cerrado'}), 400
    r['fecha_entrada'] = datetime.now().isoformat()
    # liberar equipo
    for e in equipos:
        if e.get('id') == r.get('computador_id'):
            e['estado_actual'] = 'DISPONIBLE'
            break
    core.write_json('registros', registros)
    core.write_json('computadores', equipos)
    return jsonify(r)

@app.route('/api/registros/<item_id>', methods=['DELETE'])
def delete_registro(item_id):
    registros = core.read_json('registros')
    r = find_item(registros, item_id)
    if not r:
        return jsonify({'error': 'Registro no encontrado'}), 404
    registros = [x for x in registros if x.get('id') != item_id]
    core.write_json('registros', registros)
    return jsonify({'ok': True})

# --- Incidencias ---
@app.route('/api/incidencias', methods=['GET'])
def get_incidencias():
    return jsonify(core.read_json('incidencias'))

@app.route('/api/incidencias/<item_id>', methods=['GET'])
def get_incidencia(item_id):
    incid = core.read_json('incidencias')
    i = find_item(incid, item_id)
    if not i:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    return jsonify(i)

@app.route('/api/incidencias', methods=['POST'])
def create_incidencia():
    payload = request.get_json() or {}
    computador_id = payload.get('computador_id')
    tipo = (payload.get('tipo') or 'SOFTWARE').upper()
    descripcion = payload.get('descripcion')
    es_critico = bool(payload.get('es_critico', False))
    equipos = core.read_json('computadores')
    equipo = find_item(equipos, computador_id)
    if not equipo:
        return jsonify({'error': 'Computador no encontrado'}), 404
    incid = core.read_json('incidencias')
    nuevo = {
        'id': str(uuid.uuid4()),
        'computador_id': computador_id,
        'tipo': tipo,
        'descripcion': descripcion,
        'fecha_reporte': datetime.now().isoformat(),
        'resuelto': False
    }
    if es_critico:
        for e in equipos:
            if e.get('id') == computador_id:
                e['estado_actual'] = 'MANTENIMIENTO'
                break
        core.write_json('computadores', equipos)
    incid.append(nuevo)
    core.write_json('incidencias', incid)
    return jsonify(nuevo), 201

@app.route('/api/incidencias/<item_id>/resolver', methods=['PUT'])
def resolver_incidencia_api(item_id):
    incidencias = core.read_json('incidencias')
    equipos = core.read_json('computadores')
    inc = find_item(incidencias, item_id)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    inc['resuelto'] = True
    for e in equipos:
        if e.get('id') == inc.get('computador_id') and e.get('estado_actual') == 'MANTENIMIENTO':
            e['estado_actual'] = 'DISPONIBLE'
            break
    core.write_json('incidencias', incidencias)
    core.write_json('computadores', equipos)
    return jsonify(inc)

@app.route('/api/incidencias/<item_id>', methods=['DELETE'])
def delete_incidencia(item_id):
    incidencias = core.read_json('incidencias')
    inc = find_item(incidencias, item_id)
    if not inc:
        return jsonify({'error': 'Incidencia no encontrada'}), 404
    incidencias = [x for x in incidencias if x.get('id') != item_id]
    core.write_json('incidencias', incidencias)
    return jsonify({'ok': True})

# Serve index
@app.route('/')
def index():
    return app.send_static_file('index.html')

if __name__ == '__main__':
    core.init_db()
    app.run(debug=True)
