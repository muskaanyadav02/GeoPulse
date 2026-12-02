import unittest
import pandas as pd

from scripts.store_transition_analysis import analyze_store_transitions


class TestStoreTransitions(unittest.TestCase):

    def setUp(self):
        self.df = pd.DataFrame({
            "customer_id": ["C1", "C1", "C1", "C2", "C2", "C2"],
            "timestamp": [
                "2026-11-01 09:00",
                "2026-11-01 10:00",
                "2026-11-01 11:00",
                "2026-11-01 09:00",
                "2026-11-01 10:00",
                "2026-11-01 11:00"
            ],
            "store_id": ["S1", "S2", "S1", "S2", "S3", "S1"],
            "location_type": ["Store"] * 6
        })

    def test_empty_transitions(self):
        df = self.df.iloc[:1]
        result = analyze_store_transitions(df)
        self.assertTrue(result.empty)

    def test_transition_count(self):
        result = analyze_store_transitions(self.df)
        self.assertEqual(result["transition_count"].sum(), 4)

    def test_transition_percentages(self):
        result = analyze_store_transitions(self.df)
        totals = result.groupby("from_store")[
            "transition_percentage"
        ].sum()

        for percentage in totals:
            self.assertAlmostEqual(percentage, 100)

    def test_unique_customer_count(self):
        result = analyze_store_transitions(self.df)
        row = result[
            (result["from_store"] == "S1")
            & (result["to_store"] == "S2")
        ]
        self.assertEqual(row.iloc[0]["unique_customers"], 1)

    def test_average_time_between_visits(self):
        result = analyze_store_transitions(self.df)
        row = result[
            (result["from_store"] == "S1")
            & (result["to_store"] == "S2")
        ]
        self.assertEqual(
            row.iloc[0]["average_time_between_visits_hours"], 1.0
        )

    def test_blank_identifiers_are_ignored(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "C1", " "],
            "timestamp": [
                "2026-11-01 09:00",
                "2026-11-01 10:00",
                "2026-11-01 11:00"
            ],
            "store_id": ["S1", "S2", "S3"],
            "location_type": ["Store"] * 3
        })

        result = analyze_store_transitions(df)
        self.assertEqual(result["transition_count"].sum(), 1)

    def test_invalid_timestamps_are_removed(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "C1", "C1"],
            "timestamp": [
                "2026-11-01 09:00",
                "invalid-date",
                "2026-11-01 10:00"
            ],
            "store_id": ["S1", "S2", "S3"],
            "location_type": ["Store"] * 3
        })

        result = analyze_store_transitions(df)

        self.assertEqual(result["transition_count"].sum(), 1)
        self.assertEqual(result.iloc[0]["from_store"], "S1")
        self.assertEqual(result.iloc[0]["to_store"], "S3")

    def test_transitions_are_isolated_between_customers(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "C2", "C1", "C2"],
            "timestamp": [
                "2026-11-01 09:00",
                "2026-11-01 09:00",
                "2026-11-01 10:00",
                "2026-11-01 10:00"
            ],
            "store_id": ["S1", "S3", "S2", "S4"],
            "location_type": ["Store"] * 4
        })

        result = analyze_store_transitions(df)

        self.assertEqual(result["transition_count"].sum(), 2)
        self.assertEqual(
            set(zip(result["from_store"], result["to_store"])),
            {("S1", "S2"), ("S3", "S4")}
        )

    def test_movement_records_are_ignored(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "C1", "C1"],
            "timestamp": [
                "2026-11-01 09:00",
                "2026-11-01 09:30",
                "2026-11-01 10:00"
            ],
            "store_id": ["S1", None, "S2"],
            "location_type": ["Store", "Movement", "Store"]
        })

        result = analyze_store_transitions(df)

        self.assertEqual(result["transition_count"].sum(), 1)
        self.assertEqual(result.iloc[0]["from_store"], "S1")
        self.assertEqual(result.iloc[0]["to_store"], "S2")


if __name__ == "__main__":
    unittest.main()