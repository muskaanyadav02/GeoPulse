
import logging

from src.utils import logger as logger_module


def test_logger_creation(tmp_path, monkeypatch):
    log_file = tmp_path / "gps_pipeline.log"

    monkeypatch.setattr(logger_module, "LOGS_DIR", tmp_path)
    monkeypatch.setattr(logger_module, "PIPELINE_LOG", log_file)

    logger_name = f"test_logger_{tmp_path.name}"
    logger = logger_module.setup_logger(logger_name)

    try:
        assert logger.level == logging.INFO
        assert len(logger.handlers) == 2
        assert log_file.exists()

        logger.info("GeoPulse test message")

        for handler in logger.handlers:
            handler.flush()

        assert "GeoPulse test message" in log_file.read_text(
            encoding="utf-8"
        )
    finally:
        for handler in logger.handlers[:]:
            logger.removeHandler(handler)
            handler.close()


def test_logger_does_not_add_duplicate_handlers(tmp_path, monkeypatch):
    log_file = tmp_path / "gps_pipeline.log"

    monkeypatch.setattr(logger_module, "LOGS_DIR", tmp_path)
    monkeypatch.setattr(logger_module, "PIPELINE_LOG", log_file)

    logger_name = f"test_duplicate_logger_{tmp_path.name}"

    logger = logger_module.setup_logger(logger_name)
    original_handler_count = len(logger.handlers)

    try:
        logger_module.setup_logger(logger_name)

        assert len(logger.handlers) == original_handler_count
    finally:
        for handler in logger.handlers[:]:
            logger.removeHandler(handler)
            handler.close()
