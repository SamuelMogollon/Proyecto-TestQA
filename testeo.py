import json
import os
import unittest
from api import app
import main as core

# Configuración de datos de prueba ajustados a tu modelo (documento, nombre, etc.)
TEST_USER = {
    "documento": "1001",
    "nombre": "Usuario Prueba",
    "email": "usuario.prueba@campuslands.com",
    "rol": "camper"
}

TEST_USER_INCOMPLETE = {
    "nombre": "Usuario Incompleto"
    # Falta 'documento', que es obligatorio en tu api.py
}

TEST_COMPUTER = {
    "serial": "TEST-12345",
    "marca": "Acer",
    "modelo": "Aspire"
}

TEST_ASSIGNMENT = {
    "usuario_id": "1001", # Debe coincidir con el documento del usuario creado
    "computador_id": "TEST-12345" # Tu api usa 'computador_id' para el serial en asignación
}

class TesteoQA(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = app.test_client()
        cls.FILES = core.FILES
        cls.backups = {}
        # Crear carpeta data si no existe
        if not os.path.exists(core.DATA_DIR):
            os.makedirs(core.DATA_DIR)
        cls._backup_data_files()

    @classmethod
    def tearDownClass(cls):
        cls._restore_data_files()

    def setUp(self):
        """Limpia los archivos antes de cada test para tener un entorno limpio."""
        for key in self.FILES:
            core.write_json(key, [])

    @classmethod
    def _backup_data_files(cls):
        for key, path in cls.FILES.items():
            if os.path.exists(path):
                cls.backups[key] = core.read_json(key)
            else:
                cls.backups[key] = []

    @classmethod
    def _restore_data_files(cls):
        for key, path in cls.FILES.items():
            core.write_json(key, cls.backups.get(key, []))

    # --- Helpers de Peticiones ---
    def _post(self, url, data):
        return self.client.post(url, json=data)

    def _get(self, url):
        return self.client.get(url)

    # --- TESTS ---

    def test_01_crear_usuario_valido(self):
        response = self._post('/api/usuarios', TEST_USER)
        self.assertEqual(response.status_code, 201)
        data = response.get_json()
        self.assertEqual(data['nombre'], TEST_USER['nombre'])

    def test_02_no_crear_usuario_incompleto(self):
        # En tu api.py: if not nombre or not documento: return 400
        response = self._post('/api/usuarios', TEST_USER_INCOMPLETE)
        self.assertEqual(response.status_code, 400)

    def test_03_crear_computador_valido(self):
        response = self._post('/api/computadores', TEST_COMPUTER)
        self.assertEqual(response.status_code, 201)
        data = response.get_json()
        self.assertEqual(data['serial'], TEST_COMPUTER['serial'])
        self.assertEqual(data['estado_actual'], 'DISPONIBLE')

    def test_04_asignar_computador(self):
        # Primero creamos dependencias
        self._post('/api/usuarios', TEST_USER)
        self._post('/api/computadores', TEST_COMPUTER)
        
        # Intentamos asignar
        response = self._post('/api/asignar', TEST_ASSIGNMENT)
        self.assertEqual(response.status_code, 201)
        
        # Verificar que el estado cambió a EN_USO
        comp_resp = self._get('/api/computadores')
        equipos = comp_resp.get_json()
        equipo = next(e for e in equipos if e['serial'] == TEST_COMPUTER['serial'])
        self.assertEqual(equipo['estado_actual'], 'EN_USO')

    def test_05_listar_historial(self):
        self._post('/api/usuarios', TEST_USER)
        self._post('/api/computadores', TEST_COMPUTER)
        self._post('/api/asignar', TEST_ASSIGNMENT)
        
        response = self._get('/api/historial')
        self.assertEqual(response.status_code, 200)
        historial = response.get_json()
        self.assertGreater(len(historial), 0)
        self.assertEqual(historial[0]['usuario_id'], TEST_USER['documento'])

if __name__ == '__main__':
    unittest.main(verbosity=2)