# Task 2 Unit test


from decimal import Decimal

import pytest

from transfers.services import calculate_fee


@pytest.mark.parametrize(
    "amount, expected",
    [
        ("10.00",   "2.00"),
        ("50.00",   "2.00"),
        ("66.67",   "2.00"),
        ("100.00",  "3.00"),
        ("1000.00", "30.00"),
    ],
    ids=["10", "50", "66.67", "100", "1000"],
)
def test_expected_fees(amount, expected):
    """The exact table from the take-home brief."""
    assert calculate_fee(amount) == Decimal(expected)