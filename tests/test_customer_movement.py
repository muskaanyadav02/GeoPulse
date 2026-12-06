import unittest
import pandas as pd

from scripts.customer_movement_analysis import analyze_customer_movement
from scripts.data_quality_check import validate_gps_data


class TestCustomerMovement(unittest.TestCase):

    def setUp(self):
        self.df = pd.DataFrame({
            "customer_id": ["C001", "C001", "C001"],
            "timestamp": [
                "2026-11-01 09:00:00",
                "2026-11-01 09:15:00",
                "2026-11-01 09:30:00"
            ],
            "latitude": [26.85, 26.84, 26.83],
            "longitude": [80.95, 80.96, 80.97],
            "store_id": ["STORE_01", None, "STORE_02"],
            "location_type": ["Store", "Movement", "Store"],
            "distance_km": [0, 1.5, 1.2],
            "speed_kmh": [0, 6.0, 4.8]
        })

    def test_customer_count(self):
        result = analyze_customer_movement(self.df)
        self.assertEqual(len(result), 1)

    def test_movement_and_store_records(self):
        result = analyze_customer_movement(self.df)
        self.assertEqual(result.iloc[0]["movement_records"], 1)
        self.assertEqual(result.iloc[0]["store_records"], 2)

    def test_total_movement_distance(self):
        result = analyze_customer_movement(self.df)
        self.assertEqual(result.iloc[0]["total_movement_distance_km"], 1.5)

    def test_average_speed(self):
        result = analyze_customer_movement(self.df)
        self.assertEqual(result.iloc[0]["average_speed_kmh"], 6.0)

    def test_data_quality_validation(self):
        result = validate_gps_data(self.df)
        self.assertEqual(result["total_records"], 3)
        self.assertEqual(result["duplicate_records"], 0)
        self.assertEqual(result["invalid_coordinates"], 0)

    def test_missing_coordinates_are_detected(self):
        df = self.df.copy()
        df.loc[0, "latitude"] = None
        result = validate_gps_data(df)
        self.assertEqual(result["missing_coordinates"], 1)

    def test_non_numeric_coordinates_are_detected(self):
        df = self.df.copy()
        df["latitude"] = df["latitude"].astype(object)
        df.loc[0, "latitude"] = "invalid"
        result = validate_gps_data(df)
        self.assertEqual(result["non_numeric_coordinates"], 1)

    def test_out_of_range_coordinates_are_detected(self):
        df = self.df.copy()
        df.loc[0, "latitude"] = 95
        result = validate_gps_data(df)
        self.assertEqual(result["out_of_range_coordinates"], 1)

    def test_missing_required_columns_are_rejected(self):
        df = self.df.drop(columns=["latitude"])
        with self.assertRaisesRegex(ValueError, "Missing required columns"):
            validate_gps_data(df)

    def test_invalid_timestamps_are_detected(self):
        df = self.df.copy()
        df.loc[0, "timestamp"] = "invalid-date"
        result = validate_gps_data(df)
        self.assertEqual(result["invalid_timestamps"], 1)

    def test_mixed_timestamp_formats_are_validated(self):
        df = self.df.copy()
        df["timestamp"] = [
            "2026-11-01 09:00:00",
            "2026/11/01 09:15:00",
            "01-11-2026 09:30:00"
        ]

        result = validate_gps_data(df)

        self.assertEqual(result["invalid_timestamps"], 0)

    def test_invalid_location_types_are_detected(self):
        df = self.df.copy()
        df.loc[0, "location_type"] = "Unknown"
        result = validate_gps_data(df)
        self.assertEqual(result["invalid_location_types"], 1)

    def test_duplicate_gps_records_are_detected(self):
        df = pd.concat([self.df, self.df.iloc[[0]]], ignore_index=True)
        result = validate_gps_data(df)
        self.assertEqual(result["duplicate_records"], 1)

    def test_store_records_without_id_are_detected(self):
        df = self.df.copy()
        df.loc[0, "store_id"] = None
        result = validate_gps_data(df)
        self.assertEqual(result["store_records_without_id"], 1)

    def test_movement_records_with_store_id_are_detected(self):
        df = self.df.copy()
        df.loc[1, "store_id"] = "STORE_03"
        result = validate_gps_data(df)
        self.assertEqual(result["movement_records_with_store_id"], 1)

    def test_empty_customer_ids_are_detected(self):
        df = self.df.copy()
        df.loc[0, "customer_id"] = " "
        result = validate_gps_data(df)
        self.assertEqual(result["empty_customer_ids"], 1)


if __name__ == "__main__":
    unittest.main()
