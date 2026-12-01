
import time

from src.utils.preprocess_gps_data import preprocess_gps_data
from src.geospatial.movement_metrics import calculate_movement_metrics
from src.utils.export_parquet import export_csv_to_parquet
from src.utils.parquet_validation import validate_parquet_data
from src.utils.pipeline_report import generate_pipeline_report
from src.utils.logger import setup_logger

from config.paths import (
    CLEANED_GPS_CSV,
    CLEANED_GPS_PARQUET,
    MOVEMENT_METRICS_CSV,
    MOVEMENT_METRICS_PARQUET
)

from config.settings import (
    PIPELINE_NAME,
    ENABLE_PARQUET_VALIDATION,
    ENABLE_PIPELINE_REPORT
)


logger = setup_logger("GeoPulse.GPS")


def run_gps_pipeline():

    start_time = time.time()

    logger.info("========== %s STARTED ==========", PIPELINE_NAME)

    validation_results = []

    try:
        # Step 1: GPS Data Preprocessing
        logger.info("Step 1: GPS Data Preprocessing started")

        preprocess_gps_data()

        logger.info("GPS preprocessing completed")

        # Step 2: GPS Movement Metrics
        logger.info("Step 2: GPS Movement Metrics started")

        result = calculate_movement_metrics()

        logger.info("GPS movement metrics calculated successfully")

        # Step 3: Parquet Export
        logger.info("Step 3: Parquet Export started")

        export_csv_to_parquet(
            str(CLEANED_GPS_CSV),
            str(CLEANED_GPS_PARQUET)
        )

        export_csv_to_parquet(
            str(MOVEMENT_METRICS_CSV),
            str(MOVEMENT_METRICS_PARQUET)
        )

        logger.info("Parquet export completed")

        # Step 4: Parquet Data Quality Validation
        if ENABLE_PARQUET_VALIDATION:

            logger.info("Step 4: Parquet Data Quality Validation started")

            validation_results.append(
                validate_parquet_data(
                    str(CLEANED_GPS_CSV),
                    str(CLEANED_GPS_PARQUET)
                )
            )

            validation_results.append(
                validate_parquet_data(
                    str(MOVEMENT_METRICS_CSV),
                    str(MOVEMENT_METRICS_PARQUET)
                )
            )

            if not all(
                item["validation_passed"]
                for item in validation_results
            ):
                raise ValueError(
                    "GPS pipeline failed data quality validation!"
                )

            logger.info("Parquet data quality validation PASSED")

        else:
            logger.info("Parquet validation skipped (disabled in settings)")

        # Step 5: Generate GPS Pipeline Report
        if ENABLE_PIPELINE_REPORT:

            logger.info("Step 5: Generating GPS Pipeline Report")

            generate_pipeline_report(
                result,
                validation_results
            )

            logger.info("GPS pipeline report generated successfully")

        else:
            logger.info("Pipeline report skipped (disabled in settings)")

        # Final Pipeline Summary
        execution_time = time.time() - start_time

        logger.info("========== PIPELINE COMPLETED ==========")
        logger.info("Total records: %s", len(result))
        logger.info(
            "Unique customers: %s",
            result["customer_id"].nunique()
        )
        logger.info(
            "Total distance (km): %.3f",
            result["distance_km"].sum()
        )
        logger.info(
            "Average speed (km/h): %.3f",
            result["speed_kmh"].mean()
        )
        logger.info(
            "Parquet validation: %s",
            "PASSED" if ENABLE_PARQUET_VALIDATION else "SKIPPED"
        )
        logger.info(
            "Pipeline report: %s",
            "GENERATED" if ENABLE_PIPELINE_REPORT else "SKIPPED"
        )
        logger.info(
            "Total execution time: %.2f seconds",
            execution_time
        )

        return result

    except Exception:
        execution_time = time.time() - start_time

        logger.error(
            "Pipeline failed after %.2f seconds",
            execution_time
        )

        logger.exception("GPS pipeline execution FAILED")
        raise


if __name__ == "__main__":
    run_gps_pipeline()
