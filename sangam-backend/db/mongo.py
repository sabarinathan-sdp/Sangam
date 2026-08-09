import os

from pymongo import MongoClient
from pymongo.errors import PyMongoError

from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017")
DB_NAME = os.getenv("DB_NAME", "sangam")

_client = None
_db = None


def get_client():
    global _client
    if _client is None:
        _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
    return _client


def get_db():
    global _db
    if _db is None:
        _db = get_client()[DB_NAME]
    return _db


def ping():
    try:
        get_client().admin.command("ping")
        return True
    except PyMongoError:
        return False


def complaints_collection():
    return get_db()["complaints"]


def incidents_collection():
    return get_db()["incidents"]
