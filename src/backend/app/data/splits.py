"""Deterministic chronological train / validation-calibration / test splits."""
from __future__ import annotations

import pandas as pd

from app.core.config import TRAIN_END_DATE, VAL_END_DATE


def chronological_split(
    df: pd.DataFrame,
    train_end: str = TRAIN_END_DATE,
    val_end: str = VAL_END_DATE,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    dt = pd.to_datetime(df["upload_dt"])
    train_cutoff = pd.Timestamp(train_end)
    val_cutoff = pd.Timestamp(val_end)

    train_df = df[dt < train_cutoff].copy()
    val_df = df[(dt >= train_cutoff) & (dt < val_cutoff)].copy()
    test_df = df[dt >= val_cutoff].copy()
    return train_df, val_df, test_df
