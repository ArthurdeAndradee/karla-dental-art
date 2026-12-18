"""Convert the single-column row_to_json Supabase CSV for phpMyAdmin import."""

import argparse
import base64
import csv
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import sys
import uuid


def read_forms(source):
    csv.field_size_limit(10_000_000)
    forms = []
    identifiers = set()
    with Path(source).open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames != ["ficha"]:
            raise ValueError("O CSV deve conter apenas a coluna ficha, exportada pela consulta row_to_json.")
        for index, row in enumerate(reader, start=1):
            try:
                if set(row) != {"ficha"} or not row["ficha"]:
                    raise ValueError()
                form = json.loads(row["ficha"])
                if not isinstance(form, dict):
                    raise ValueError()
                identifier = str(uuid.UUID(form["id"]))
                if identifier != form["id"].lower() or identifier in identifiers:
                    raise ValueError()
                if not isinstance(form["nome"], str) or not form["nome"].strip():
                    raise ValueError()
                created = datetime.fromisoformat(form["created_at"].replace("Z", "+00:00"))
                if created.tzinfo is None:
                    raise ValueError()
                for field in ("condicoes", "dores"):
                    expected = list if field == "condicoes" else dict
                    if form.get(field) is not None and not isinstance(form[field], expected):
                        raise ValueError()
                json.dumps(form, allow_nan=False)
            except (ValueError, TypeError, KeyError, AttributeError):
                raise ValueError(f"Registro {index} invalido ou ID duplicado. Nenhum arquivo foi gerado.") from None
            identifiers.add(identifier)
            forms.append((identifier, created.astimezone(timezone.utc), form))
    return forms


def make_sql(forms):
    lines = [
        "-- Importacao privada de fichas. Selecionar o banco drakar76_fichas.",
        f"-- Registros no arquivo: {len(forms)}. IDs existentes nao serao sobrescritos.",
        "SET NAMES utf8mb4;",
        "START TRANSACTION;",
    ]
    for identifier, created, form in forms:
        # Base64 prevents SQL quoting issues and preserves accents and line breaks.
        encoded = base64.b64encode(json.dumps(form, ensure_ascii=False, allow_nan=False).encode("utf-8")).decode("ascii")
        timestamp = created.strftime("%Y-%m-%d %H:%M:%S")
        lines.append(
            "INSERT INTO patient_forms (id, created_at, payload, email_status) "
            f"VALUES ('{identifier}', '{timestamp}', CONVERT(FROM_BASE64('{encoded}') USING utf8mb4), 'imported') "
            "ON DUPLICATE KEY UPDATE id = patient_forms.id;"
        )
    lines.extend(["COMMIT;", "SELECT COUNT(*) AS total_fichas FROM patient_forms;", ""])
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    forms = read_forms(args.source)
    directory = Path(__file__).resolve().parent / "migration-data"
    output = args.output or directory / ("fichas-importar-" + datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S") + ".sql")
    output.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    descriptor = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as handle:
        handle.write(make_sql(forms))
    print(f"Conversao concluida. Fichas: {len(forms)}. Arquivo: {output}")
    print("Importar somente pelo phpMyAdmin. Nunca colocar este arquivo em public_html.")


if __name__ == "__main__":
    try:
        main()
    except ValueError as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
    except (OSError, csv.Error):
        print("Nao foi possivel ler o CSV ou criar a saida. Verifique o caminho e as permissoes.", file=sys.stderr)
        sys.exit(1)
