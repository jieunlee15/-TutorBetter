import os
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))


def get_connection():
    return psycopg.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "tutorbetter"),
        user=os.getenv("DB_USER"),
        password=os.environ["DB_PASSWORD"],
        row_factory=dict_row,
        connect_timeout=5
    )
