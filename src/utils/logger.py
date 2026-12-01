
import logging

from config.paths import LOGS_DIR, PIPELINE_LOG
from config.settings import LOG_LEVEL


def setup_logger(name="GeoPulse"):
    LOGS_DIR.mkdir(parents=True, exist_ok=True)

    logger = logging.getLogger(name)

    # Read logging level from configuration
    log_level = getattr(logging, LOG_LEVEL.upper(), logging.INFO)
    logger.setLevel(log_level)

    # Avoid adding duplicate handlers
    if not logger.handlers:
        file_handler = logging.FileHandler(
            PIPELINE_LOG,
            encoding="utf-8"
        )

        console_handler = logging.StreamHandler()

        file_handler.setLevel(log_level)
        console_handler.setLevel(log_level)

        formatter = logging.Formatter(
            "%(asctime)s | %(levelname)s | %(name)s | %(message)s"
        )

        file_handler.setFormatter(formatter)
        console_handler.setFormatter(formatter)

        logger.addHandler(file_handler)
        logger.addHandler(console_handler)

    return logger
