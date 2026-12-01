
# GeoPulse Pipeline Settings

PIPELINE_NAME = "GeoPulse GPS Pipeline"

LOG_LEVEL = "INFO"

REQUIRED_COLUMNS = [
    "customer_id",
    "timestamp",
    "latitude",
    "longitude",
    "location_type"
]

ENABLE_PARQUET_VALIDATION = True

ENABLE_PIPELINE_REPORT = True
