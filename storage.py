"""Persistence helper: uses MongoDB Atlas when MONGO_URI is set, else local JSON files."""

import json
import os
from pathlib import Path

try:
    from pymongo import MongoClient
except ImportError:
    MongoClient = None

_MONGO_DB = None


def _get_mongo_db():
    global _MONGO_DB
    if _MONGO_DB is not None:
        return _MONGO_DB
    uri = os.getenv("MONGO_URI", "").strip()
    if not uri or MongoClient is None:
        return None
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    _MONGO_DB = client.get_database("ms_arc")
    return _MONGO_DB


def load_state(name: str, fallback_path: Path, default: dict) -> dict:
    """Load state dict by collection/file name."""
    db = _get_mongo_db()
    if db is not None:
        doc = db["bot_state"].find_one({"_id": name})
        if doc and isinstance(doc.get("data"), dict):
            return dict(doc["data"])
        return dict(default)

    if not fallback_path.exists():
        return dict(default)
    try:
        return json.loads(fallback_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return dict(default)


def save_state(name: str, fallback_path: Path, data: dict) -> None:
    """Persist state dict to MongoDB Atlas (if configured) and local JSON."""
    db = _get_mongo_db()
    if db is not None:
        db["bot_state"].update_one(
            {"_id": name},
            {"$set": {"data": data}},
            upsert=True,
        )
        return
    fallback_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
