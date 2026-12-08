import unittest
import pandas as pd

from scripts.store_affinity_analysis import calculate_store_affinity


class TestStoreAffinity(unittest.TestCase):

    def setUp(self):
        self.df = pd.DataFrame({
            "customer_id": ["C1", "C2", "C3", "C1", "C2", "C4"],
            "store_id": [
                "STORE_01", "STORE_01", "STORE_01",
                "STORE_02", "STORE_02", "STORE_02"
            ],
            "location_type": ["Store"] * 6
        })

    def test_shared_customers(self):
        _, overlap, _ = calculate_store_affinity(self.df)
        self.assertEqual(overlap.iloc[0]["shared_customers"], 2)

    def test_jaccard_similarity(self):
        _, overlap, _ = calculate_store_affinity(self.df)
        self.assertAlmostEqual(
            overlap.iloc[0]["jaccard_similarity"], 0.5
        )

    def test_similarity_matrix_symmetry(self):
        _, _, matrix = calculate_store_affinity(self.df)
        self.assertEqual(
            matrix.loc["STORE_01", "STORE_02"],
            matrix.loc["STORE_02", "STORE_01"]
        )

    def test_diagonal_values(self):
        _, _, matrix = calculate_store_affinity(self.df)
        for store in matrix.index:
            self.assertEqual(matrix.loc[store, store], 1.0)

    def test_duplicate_visits_do_not_increase_unique_customers(self):
        df = pd.concat(
            [self.df, self.df.iloc[[0, 0]]],
            ignore_index=True
        )

        store_counts, _, _ = calculate_store_affinity(df)

        store_01 = store_counts[
            store_counts["store_id"] == "STORE_01"
        ]

        self.assertEqual(
            store_01.iloc[0]["unique_customers"], 3
        )

    def test_non_store_locations_are_excluded(self):
        df = self.df.copy()
        df.loc[0, "location_type"] = "Home"

        store_counts, _, _ = calculate_store_affinity(df)

        store_01 = store_counts[
            store_counts["store_id"] == "STORE_01"
        ]

        self.assertEqual(
            store_01.iloc[0]["unique_customers"], 2
        )

    def test_missing_required_column_raises_error(self):
        df = self.df.drop(columns=["customer_id"])

        with self.assertRaisesRegex(
            ValueError, "Missing required columns"
        ):
            calculate_store_affinity(df)

    def test_no_valid_store_records_raises_error(self):
        df = self.df.copy()
        df["location_type"] = "Home"

        with self.assertRaisesRegex(
            ValueError, "No valid store visit records found"
        ):
            calculate_store_affinity(df)

    def test_single_store_has_empty_overlap(self):
        df = self.df[
            self.df["store_id"] == "STORE_01"
        ]

        store_counts, overlap, matrix = calculate_store_affinity(df)

        self.assertEqual(len(store_counts), 1)
        self.assertTrue(overlap.empty)
        self.assertEqual(matrix.shape, (1, 1))
        self.assertEqual(matrix.iloc[0, 0], 1.0)

    def test_blank_and_missing_ids_are_excluded(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "", None, "C2"],
            "store_id": ["STORE_01", "STORE_01", "STORE_01", ""],
            "location_type": ["Store"] * 4
        })

        store_counts, overlap, matrix = calculate_store_affinity(df)

        self.assertEqual(store_counts.iloc[0]["unique_customers"], 1)
        self.assertTrue(overlap.empty)
        self.assertEqual(matrix.shape, (1, 1))

    def test_stores_with_no_shared_customers(self):
        df = pd.DataFrame({
            "customer_id": ["C1", "C2", "C3", "C4"],
            "store_id": [
                "STORE_01", "STORE_01",
                "STORE_02", "STORE_02"
            ],
            "location_type": ["Store"] * 4
        })

        _, overlap, matrix = calculate_store_affinity(df)

        self.assertEqual(overlap.iloc[0]["shared_customers"], 0)
        self.assertEqual(overlap.iloc[0]["jaccard_similarity"], 0.0)
        self.assertEqual(matrix.loc["STORE_01", "STORE_02"], 0.0)


if __name__ == "__main__":
    unittest.main()
