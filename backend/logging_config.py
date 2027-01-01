import logging
import sys
from config import ENVIRONMENT, LOG_LEVEL


def setup_logging():
    fmt = (
        '{"time":"%(asctime)s","level":"%(levelname)s","logger":"%(name)s","msg":"%(message)s"}'
        if ENVIRONMENT == "production"
        else "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
    )
    logging.basicConfig(
        level=getattr(logging, LOG_LEVEL, logging.INFO),
        format=fmt,
        stream=sys.stdout,
        force=True,
    )
