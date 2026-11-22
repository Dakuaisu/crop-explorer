import csv
import json
import unittest
from pathlib import Path

from sklearn.model_selection import train_test_split

from train import DATA, FEATURES, SEED

HERE = Path(__file__).parent


class HeldOutSampleTests(unittest.TestCase):
    def test_samples_match_original_rows_and_the_stratified_test_split(self) -> None:
        with DATA.open(encoding="utf-8", newline="") as source:
            rows = list(csv.DictReader(source))
        samples = json.loads((HERE / "held_out_samples.json").read_text(encoding="utf-8"))
        predictions = json.loads((HERE / "sklearn_predictions.json").read_text(encoding="utf-8"))

        self.assertEqual(SEED, 42)
        _, held_out = train_test_split(
            range(len(rows)), test_size=0.2, stratify=[row["label"] for row in rows], random_state=SEED
        )
        expected = (
            ("correct", 0, "90,42,43,20.87974371,82.00274423,6.502985292000001,202.9355362,rice", "rice"),
            ("mistake", 42, "83,60,36,25.59704938,80.14509262,6.903985986,200.834898,rice", "jute"),
        )
        for name, index, raw_row, prediction in expected:
            with self.subTest(sample=name):
                sample = samples[name]
                self.assertEqual(sample["index"], index)
                self.assertIn(index, held_out)
                self.assertEqual(",".join(rows[index][key] for key in [*FEATURES, "label"]), raw_row)
                self.assertEqual(sample["values"], {key: rows[index][key] for key in FEATURES})
                self.assertEqual(sample["recordedCrop"], rows[index]["label"])
                self.assertEqual(predictions[index], prediction)


if __name__ == "__main__":
    unittest.main()
