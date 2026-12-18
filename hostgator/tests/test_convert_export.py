import base64
import csv
import importlib.util
import json
from pathlib import Path
import re
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("convert_export", Path(__file__).resolve().parents[1] / "convert-export.py")
converter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(converter)


class ExportTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.path = Path(self.directory.name) / "export.csv"
        self.form = {
            "id": "11111111-1111-4111-8111-111111111111",
            "created_at": "2026-11-10T09:30:45-03:00",
            "nome": "Paciente Fictício",
            "endereco": "Rua D'Exemplo, 123\nComplemento: \"A\"",
            "historia": "Texto de teste'); DROP TABLE patient_forms; --",
            "condicoes": ["Artrose"], "dores": {"Dor?": "Não"},
            "consentimento_lgpd": True, "campo_historico": None,
        }

    def write_csv(self, forms, header="ficha"):
        with self.path.open("w", encoding="utf-8-sig", newline="") as handle:
            writer = csv.writer(handle)
            writer.writerow([header])
            for form in forms:
                writer.writerow([json.dumps(form, ensure_ascii=False)])

    def test_roundtrip_all_fields_and_sql_safety(self):
        self.write_csv([self.form])
        sql = converter.make_sql(converter.read_forms(self.path))
        encoded = re.search(r"FROM_BASE64\('([^']+)'\)", sql).group(1)
        self.assertEqual(json.loads(base64.b64decode(encoded)), self.form)
        self.assertIn("2026-11-10 12:30:45", sql)
        self.assertNotIn("DROP TABLE", sql)
        self.assertIn("ON DUPLICATE KEY UPDATE id = patient_forms.id", sql)
        self.assertIn("'imported'", sql)

    def test_wrong_export_is_rejected(self):
        self.write_csv([self.form], "nome")
        with self.assertRaises(ValueError): converter.read_forms(self.path)

    def test_duplicate_ids_rejected(self):
        self.write_csv([self.form, self.form])
        with self.assertRaises(ValueError): converter.read_forms(self.path)

    def test_malformed_json_rejected(self):
        self.path.write_text('ficha\n"invalid json"\n', encoding="utf-8")
        with self.assertRaises(ValueError): converter.read_forms(self.path)

    def test_invalid_id_rejected(self):
        self.write_csv([{**self.form, "id": "malformed"}])
        with self.assertRaises(ValueError): converter.read_forms(self.path)

    def test_ambiguous_timezone_rejected(self):
        self.write_csv([{**self.form, "created_at": "2026-11-10T09:30:45"}])
        with self.assertRaises(ValueError): converter.read_forms(self.path)

    def test_empty_table_export(self):
        self.write_csv([])
        self.assertEqual(converter.read_forms(self.path), [])


if __name__ == "__main__":
    unittest.main()
