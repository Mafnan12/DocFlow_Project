"""Create reproducible, leakage-safe evaluation manifests.

The public datasets already provide an evaluation boundary, so SROIE and CORD
are sampled from separate source splits:

* SROIE train -> dev, SROIE test -> test
* CORD validation -> dev, CORD test -> test

Synthetic invoices are generated as one pool, so this script samples one
disjoint pool and assigns records to dev and test with the same fixed seed.
The smoke manifest is always a subset of dev.

Usage:
    uv run python scripts/make_splits.py
    uv run python scripts/make_splits.py --seed 123 --output-dir evals/datasets
"""

from __future__ import annotations

import argparse
import json
import logging
import random
from dataclasses import dataclass
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_GROUND_TRUTH_DIR = REPO_ROOT / "data" / "ground_truth"
DEFAULT_OUTPUT_DIR = REPO_ROOT / "evals" / "datasets"
DEFAULT_SEED = 42
DEFAULT_SMOKE_COUNT = 15

log = logging.getLogger(__name__)


class SplitError(ValueError):
    """Raised when input data cannot produce a safe evaluation split."""


@dataclass(frozen=True)
class SourceSpec:
    """Input files and requested counts for one dataset source."""

    name: str
    dev_file: str
    test_file: str
    dev_count: int
    test_count: int
    shared_pool: bool = False


SOURCE_SPECS = (
    SourceSpec("sroie", "sroie_train.jsonl", "sroie_test.jsonl", 60, 120),
    SourceSpec("cord", "cord_validation.jsonl", "cord_test.jsonl", 60, 100),
    SourceSpec("synthetic", "synthetic.jsonl", "synthetic.jsonl", 60, 120, True),
)


def read_jsonl(path: Path) -> list[dict[str, Any]]:
    """Read JSON objects from a UTF-8 JSONL file with useful errors."""

    path = Path(path)
    if not path.is_file():
        raise FileNotFoundError(
            f"Ground-truth manifest not found: {path}. "
            "Run the dataset conversion or synthetic generator first."
        )

    records: list[dict[str, Any]] = []
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            record = json.loads(line)
        except json.JSONDecodeError as exc:
            raise SplitError(f"Invalid JSON in {path} line {line_number}: {exc}") from exc
        if not isinstance(record, dict):
            raise SplitError(f"Expected an object in {path} line {line_number}")
        records.append(record)
    return records


def _validate_records(records: list[dict[str, Any]], expected_source: str, path: Path) -> None:
    """Validate identity fields before records can enter a split."""

    seen_ids: set[str] = set()
    for index, record in enumerate(records, 1):
        doc_id = record.get("doc_id")
        source = record.get("source")
        file_path = record.get("file")
        if not isinstance(doc_id, str) or not doc_id:
            raise SplitError(f"{path} record {index} has no non-empty doc_id")
        if doc_id in seen_ids:
            raise SplitError(f"Duplicate doc_id {doc_id!r} in {path}")
        seen_ids.add(doc_id)
        if source != expected_source:
            raise SplitError(
                f"{path} record {doc_id!r} has source {source!r}; expected {expected_source!r}"
            )
        if not isinstance(file_path, str) or not file_path:
            raise SplitError(f"{path} record {doc_id!r} has no file path")
        if not isinstance(record.get("ground_truth"), dict):
            raise SplitError(f"{path} record {doc_id!r} has no ground_truth object")


def _sample_records(
    records: list[dict[str, Any]], count: int, rng: random.Random, label: str
) -> list[dict[str, Any]]:
    """Sample records without replacement and return them in stable order."""

    if len(records) < count:
        raise SplitError(f"{label} has {len(records)} records; {count} are required")
    selected = rng.sample(records, count)
    return sorted(selected, key=lambda record: str(record["doc_id"]))


def _read_and_validate(path: Path, expected_source: str) -> list[dict[str, Any]]:
    records = read_jsonl(path)
    _validate_records(records, expected_source, path)
    return records


def _write_jsonl(path: Path, records: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    content = "".join(
        json.dumps(record, ensure_ascii=False, sort_keys=True) + "\n" for record in records
    )
    path.write_text(content, encoding="utf-8")


def _assert_disjoint(left: list[dict[str, Any]], right: list[dict[str, Any]], label: str) -> None:
    left_ids = {record["doc_id"] for record in left}
    right_ids = {record["doc_id"] for record in right}
    overlap = sorted(left_ids & right_ids)
    if overlap:
        raise SplitError(f"{label} contains overlapping doc_ids: {overlap[:5]}")


def _assert_unique(records: list[dict[str, Any]], label: str) -> None:
    """Reject duplicate IDs even when they come from different source files."""

    seen: set[str] = set()
    duplicates: list[str] = []
    for record in records:
        doc_id = record["doc_id"]
        if doc_id in seen:
            duplicates.append(doc_id)
        seen.add(doc_id)
    if duplicates:
        raise SplitError(f"{label} contains duplicate doc_ids: {sorted(set(duplicates))[:5]}")


def _select_source_splits(
    spec: SourceSpec, ground_truth_dir: Path, rng: random.Random
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Build dev/test records for one source while preserving source boundaries."""

    if spec.shared_pool:
        pool_path = ground_truth_dir / spec.dev_file
        pool = _read_and_validate(pool_path, spec.name)
        required = spec.dev_count + spec.test_count
        if len(pool) < required:
            raise SplitError(
                f"{pool_path} has {len(pool)} records; {required} are required "
                f"for {spec.name} dev/test without leakage"
            )
        selected = rng.sample(pool, required)
        dev = sorted(selected[: spec.dev_count], key=lambda record: str(record["doc_id"]))
        test = sorted(selected[spec.dev_count :], key=lambda record: str(record["doc_id"]))
        return dev, test

    dev_path = ground_truth_dir / spec.dev_file
    test_path = ground_truth_dir / spec.test_file
    dev_pool = _read_and_validate(dev_path, spec.name)
    test_pool = _read_and_validate(test_path, spec.name)
    _assert_disjoint(dev_pool, test_pool, f"{spec.name} source manifests")
    dev = _sample_records(dev_pool, spec.dev_count, rng, f"{spec.name} dev source")
    test = _sample_records(test_pool, spec.test_count, rng, f"{spec.name} test source")
    return dev, test


def _aggregate(records_by_source: dict[str, list[dict[str, Any]]]) -> list[dict[str, Any]]:
    """Keep the documented source order in a consolidated manifest."""

    records: list[dict[str, Any]] = []
    for spec in SOURCE_SPECS:
        records.extend(records_by_source[spec.name])
    return records


def build_splits(
    ground_truth_dir: Path = DEFAULT_GROUND_TRUTH_DIR,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
    seed: int = DEFAULT_SEED,
    smoke_count: int = DEFAULT_SMOKE_COUNT,
) -> dict[str, list[dict[str, Any]]]:
    """Create and write dev, test, and smoke manifests.

    Returns the records written to each consolidated manifest. No input record
    is modified; output JSONL lines are the original unified ground-truth
    objects selected by the seeded sampler.
    """

    if smoke_count < 1:
        raise ValueError("smoke_count must be at least 1")

    ground_truth_dir = Path(ground_truth_dir)
    output_dir = Path(output_dir)
    rng = random.Random(seed)
    dev_by_source: dict[str, list[dict[str, Any]]] = {}
    test_by_source: dict[str, list[dict[str, Any]]] = {}

    for spec in SOURCE_SPECS:
        dev, test = _select_source_splits(spec, ground_truth_dir, rng)
        _assert_disjoint(dev, test, f"{spec.name} dev/test selections")
        dev_by_source[spec.name] = dev
        test_by_source[spec.name] = test

    dev_records = _aggregate(dev_by_source)
    test_records = _aggregate(test_by_source)
    _assert_unique(dev_records, "consolidated dev manifest")
    _assert_unique(test_records, "consolidated test manifest")
    _assert_disjoint(dev_records, test_records, "consolidated dev/test manifests")
    if smoke_count > len(dev_records):
        raise SplitError(f"Smoke split requests {smoke_count} records; dev has {len(dev_records)}")

    smoke_rng = random.Random(seed + 1)
    smoke_records = _sample_records(dev_records, smoke_count, smoke_rng, "smoke source")

    consolidated = {"dev": dev_records, "test": test_records, "smoke": smoke_records}
    for split_name, records in consolidated.items():
        _write_jsonl(output_dir / f"{split_name}.jsonl", records)

    for split_name, records_by_source in (("dev", dev_by_source), ("test", test_by_source)):
        for source_name, records in records_by_source.items():
            _write_jsonl(output_dir / f"{split_name}_{source_name}.jsonl", records)

    metadata = {
        "seed": seed,
        "smoke_count": smoke_count,
        "counts": {split_name: len(records) for split_name, records in consolidated.items()},
        "source_boundaries": {
            "sroie": {"dev": "train", "test": "test"},
            "cord": {"dev": "validation", "test": "test"},
            "synthetic": {"dev": "shared_pool", "test": "shared_pool"},
        },
    }
    (output_dir / "metadata.json").write_text(
        json.dumps(metadata, indent=2, sort_keys=True) + "\n", encoding="utf-8"
    )

    log.info(
        "Wrote splits to %s: dev=%d, test=%d, smoke=%d, seed=%d",
        output_dir,
        len(dev_records),
        len(test_records),
        len(smoke_records),
        seed,
    )
    return consolidated


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ground-truth-dir", type=Path, default=DEFAULT_GROUND_TRUTH_DIR)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED)
    parser.add_argument("--smoke-count", type=int, default=DEFAULT_SMOKE_COUNT)
    return parser.parse_args()


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    args = parse_args()
    build_splits(
        ground_truth_dir=args.ground_truth_dir,
        output_dir=args.output_dir,
        seed=args.seed,
        smoke_count=args.smoke_count,
    )


if __name__ == "__main__":
    main()
