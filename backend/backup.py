import gzip
import hashlib
import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from config import BACKUP_DIR, DATABASE_URL


def _sqlite_db_path() -> Path:
    raw = DATABASE_URL.replace("sqlite:///", "")
    return Path(raw).resolve()


def run_sqlite_backup() -> dict:
    backup_dir = Path(BACKUP_DIR)
    backup_dir.mkdir(parents=True, exist_ok=True)

    src_path = _sqlite_db_path()
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    tmp_db = backup_dir / f"tikka_house_{ts}.db"
    gz_path = backup_dir / f"tikka_house_{ts}.db.gz"
    sha_path = backup_dir / f"tikka_house_{ts}.db.gz.sha256"

    src_conn = sqlite3.connect(str(src_path), timeout=15)
    dst_conn = sqlite3.connect(str(tmp_db))
    try:
        src_conn.backup(dst_conn)
    finally:
        dst_conn.close()
        src_conn.close()

    with open(tmp_db, "rb") as f_in, gzip.open(gz_path, "wb") as f_out:
        f_out.writelines(f_in)
    tmp_db.unlink(missing_ok=True)

    digest = hashlib.sha256(gz_path.read_bytes()).hexdigest()
    sha_path.write_text(f"{digest}  {gz_path.name}\n", encoding="utf-8")

    # Retention pruning: keep latest 14 backups
    all_gz = sorted(backup_dir.glob("tikka_house_*.db.gz"), key=lambda p: p.stat().st_mtime, reverse=True)
    for old_file in all_gz[14:]:
        old_file.unlink(missing_ok=True)
        Path(f"{old_file}.sha256").unlink(missing_ok=True)

    return {
        "filename": gz_path.name,
        "size_bytes": gz_path.stat().st_size,
        "sha256": digest,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }


def list_backups() -> list[dict]:
    backup_dir = Path(BACKUP_DIR)
    if not backup_dir.exists():
        return []
    files = sorted(backup_dir.glob("tikka_house_*.db.gz"), key=lambda p: p.stat().st_mtime, reverse=True)
    items = []
    for f in files:
        sha_file = Path(f"{f}.sha256")
        sha = sha_file.read_text(encoding="utf-8").split()[0] if sha_file.exists() else None
        items.append(
            {
                "filename": f.name,
                "size_bytes": f.stat().st_size,
                "sha256": sha,
                "created_at": datetime.fromtimestamp(f.stat().st_mtime, tz=timezone.utc).isoformat(),
            }
        )
    return items
