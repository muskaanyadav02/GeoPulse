
import pandas as pd
import pytest

from src.utils import gps_pipeline


def sample_data():
    return pd.DataFrame({
        "customer_id": ["CUST_001", "CUST_002"],
        "location_type": ["Store", "Movement"],
        "distance_km": [2.5, 3.5],
        "speed_kmh": [10.0, 15.0]
    })


def test_pipeline_runs_all_steps(monkeypatch):
    execution_order = []

    def mock_preprocessing():
        execution_order.append("preprocessing")

    def mock_movement_metrics():
        execution_order.append("movement_metrics")
        return sample_data()

    def mock_export(input_path, output_path):
        execution_order.append(f"export:{input_path}")

    def mock_validation(input_path, parquet_path):
        execution_order.append(f"validate:{input_path}")
        return {"validation_passed": True}

    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", mock_preprocessing
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", mock_movement_metrics
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", mock_export
    )
    monkeypatch.setattr(
        gps_pipeline, "validate_parquet_data", mock_validation
    )

    gps_pipeline.run_gps_pipeline()

    assert execution_order == [
        "preprocessing",
        "movement_metrics",
        f"export:{gps_pipeline.CLEANED_GPS_CSV}",
        f"export:{gps_pipeline.MOVEMENT_METRICS_CSV}",
        f"validate:{gps_pipeline.CLEANED_GPS_CSV}",
        f"validate:{gps_pipeline.MOVEMENT_METRICS_CSV}"
    ]


def test_pipeline_returns_processed_data(monkeypatch):
    expected_data = sample_data()

    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", lambda: None
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", lambda: expected_data
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", lambda *args: None
    )
    monkeypatch.setattr(
        gps_pipeline,
        "validate_parquet_data",
        lambda *args: {"validation_passed": True}
    )

    result = gps_pipeline.run_gps_pipeline()

    assert len(result) == 2
    assert result["customer_id"].iloc[0] == "CUST_001"


def test_pipeline_stops_when_validation_fails(monkeypatch):
    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", lambda: None
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", sample_data
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", lambda *args: None
    )
    monkeypatch.setattr(
        gps_pipeline,
        "validate_parquet_data",
        lambda *args: {"validation_passed": False}
    )

    with pytest.raises(
        ValueError,
        match="GPS pipeline failed data quality validation"
    ):
        gps_pipeline.run_gps_pipeline()


def test_pipeline_logs_execution_time_on_success(monkeypatch, caplog):
    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", lambda: None
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", sample_data
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", lambda *args: None
    )
    monkeypatch.setattr(
        gps_pipeline,
        "validate_parquet_data",
        lambda *args: {"validation_passed": True}
    )

    with caplog.at_level("INFO", logger="GeoPulse.GPS"):
        gps_pipeline.run_gps_pipeline()

    assert "Total execution time:" in caplog.text


def test_pipeline_logs_execution_time_on_failure(monkeypatch, caplog):
    def mock_preprocessing():
        raise RuntimeError("Test pipeline failure")

    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", mock_preprocessing
    )

    with pytest.raises(RuntimeError, match="Test pipeline failure"):
        with caplog.at_level("ERROR", logger="GeoPulse.GPS"):
            gps_pipeline.run_gps_pipeline()

    assert "Pipeline failed after" in caplog.text
    assert "GPS pipeline execution FAILED" in caplog.text


def test_pipeline_skips_validation_when_disabled(monkeypatch):
    monkeypatch.setattr(
        gps_pipeline, "ENABLE_PARQUET_VALIDATION", False
    )
    monkeypatch.setattr(
        gps_pipeline, "ENABLE_PIPELINE_REPORT", False
    )
    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", lambda: None
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", sample_data
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", lambda *args: None
    )

    def unexpected_validation(*args):
        raise AssertionError("Validation should have been skipped")

    monkeypatch.setattr(
        gps_pipeline, "validate_parquet_data", unexpected_validation
    )

    result = gps_pipeline.run_gps_pipeline()

    assert len(result) == 2


def test_pipeline_skips_report_when_disabled(monkeypatch):
    monkeypatch.setattr(
        gps_pipeline, "ENABLE_PARQUET_VALIDATION", True
    )
    monkeypatch.setattr(
        gps_pipeline, "ENABLE_PIPELINE_REPORT", False
    )
    monkeypatch.setattr(
        gps_pipeline, "preprocess_gps_data", lambda: None
    )
    monkeypatch.setattr(
        gps_pipeline, "calculate_movement_metrics", sample_data
    )
    monkeypatch.setattr(
        gps_pipeline, "export_csv_to_parquet", lambda *args: None
    )
    monkeypatch.setattr(
        gps_pipeline,
        "validate_parquet_data",
        lambda *args: {"validation_passed": True}
    )

    def unexpected_report(*args):
        raise AssertionError("Pipeline report should have been skipped")

    monkeypatch.setattr(
        gps_pipeline, "generate_pipeline_report", unexpected_report
    )

    result = gps_pipeline.run_gps_pipeline()

    assert len(result) == 2
