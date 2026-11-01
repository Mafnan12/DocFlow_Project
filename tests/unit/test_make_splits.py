"""Tests for T06: deterministic and leakage-safe evaluation splits."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))

from make_splits import SplitError, build_splits

REPO_ROOT = Path(__file__).resolve().parents[2]


def _test_root() -> Path:
    root = REPO_ROOT / "data" / "_t06_test_artifacts"
    root.mkdir(parents=True, exist_ok=True)
    return root


def _record(source: str, split: str, index: int) -> dict:
    return {
        "doc_id": f"{source}_{split}_{index:04d}",
        "source": source,
        "file": f"data/{source}/{split}/{index:04d}.png",
        "doc_type": "receipt",
        "labeled_fields": ["total"],
        "ground_truth": {"total": str(index)},
    }


def _write_records(path: Path, records: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        "".join(json.dumps(record, sort_keys=True) + "\n" for record in records),
        encoding="utf-8",
    )


def _make_inputs(root: Path, synthetic_count: int = 180) -> Path:
    ground_truth = root / "ground_truth"
    _write_records(
        ground_truth / "sroie_train.jsonl",
        [_record("sroie", "train", index) for index in range(70)],
    )
    _write_records(
        ground_truth / "sroie_test.jsonl",
        [_record("sroie", "test", index) for index in range(130)],
    )
    _write_records(
        ground_truth / "cord_validation.jsonl",
        [_record("cord", "validation", index) for index in range(70)],
    )
    _write_records(
        ground_truth / "cord_test.jsonl",
        [_record("cord", "test", index) for index in range(110)],
    )
    _write_records(
        ground_truth / "synthetic.jsonl",
        [_record("synthetic", "all", index) for index in range(synthetic_count)],
    )
    return ground_truth


def _read_ids(path: Path) -> list[str]:
    return [json.loads(line)["doc_id"] for line in path.read_text(encoding="utf-8").splitlines()]


def test_build_splits_writes_required_sizes_and_source_boundaries() -> None:
    root = _test_root() / "sized"
    ground_truth = _make_inputs(root)
    output = root / "evals" / "datasets"

    splits = build_splits(ground_truth, output, seed=42)

    assert len(splits["dev"]) == 180
    assert len(splits["test"]) == 340
    assert len(splits["smoke"]) == 15
    metadata = json.loads((output / "metadata.json").read_text(encoding="utf-8"))
    assert metadata["seed"] == 42
    assert metadata["counts"] == {"dev": 180, "smoke": 15, "test": 340}
    assert set(_read_ids(output / "smoke.jsonl")) <= set(_read_ids(output / "dev.jsonl"))
    assert set(_read_ids(output / "dev.jsonl")).isdisjoint(_read_ids(output / "test.jsonl"))

    assert len(_read_ids(output / "dev_sroie.jsonl")) == 60
    assert len(_read_ids(output / "test_sroie.jsonl")) == 120
    assert all("_train_" in doc_id for doc_id in _read_ids(output / "dev_sroie.jsonl"))
    assert all("_test_" in doc_id for doc_id in _read_ids(output / "test_sroie.jsonl"))
    assert all("_validation_" in doc_id for doc_id in _read_ids(output / "dev_cord.jsonl"))


def test_build_splits_is_reproducible_for_same_seed() -> None:
    root = _test_root() / "reproducible"
    ground_truth = _make_inputs(root)

    first = build_splits(ground_truth, root / "first", seed=42)
    second = build_splits(ground_truth, root / "second", seed=42)

    for split_name in ("dev", "test", "smoke"):
        assert [record["doc_id"] for record in first[split_name]] == [
            record["doc_id"] for record in second[split_name]
        ]


def test_different_seed_changes_selection() -> None:
    root = _test_root() / "different-seed"
    ground_truth = _make_inputs(root)

    first = build_splits(ground_truth, root / "first", seed=42)
    second = build_splits(ground_truth, root / "second", seed=7)

    assert [record["doc_id"] for record in first["dev"]] != [
        record["doc_id"] for record in second["dev"]
    ]


def test_shared_synthetic_pool_requires_disjoint_capacity() -> None:
    root = _test_root() / "too-small-synthetic"
    ground_truth = _make_inputs(root, synthetic_count=179)

    with pytest.raises(SplitError, match="without leakage"):
        build_splits(ground_truth, root / "evals", seed=42)


def test_missing_ground_truth_file_has_actionable_error() -> None:
    root = _test_root() / "missing"
    ground_truth = _make_inputs(root)
    (ground_truth / "cord_test.jsonl").unlink()

    with pytest.raises(FileNotFoundError, match="Run the dataset conversion"):
        build_splits(ground_truth, root / "evals", seed=42)
