# Task 2

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

FEE_RATE = Decimal("0.03")
MIN_FEE = Decimal("2.00")
CENT = Decimal("0.01")


def calculate_fee(amount) -> Decimal:
    # Wiremit's transfer fee: 3% of amount, minimum USD 2.00.
    # # The transfer range ($10.00–$1,000.00) is validated by the API.
    # Raises ValueError for non-numeric, non-finite, zero, or negative amounts.
    
    try:
        amount = Decimal(str(amount))
    except (InvalidOperation, ValueError, TypeError) as exc:
        raise ValueError(f"invalid amount: {amount!r}") from exc

    if not amount.is_finite():
        raise ValueError(f"amount must be a finite number, got {amount!r}")

    amount = amount.quantize(CENT, rounding=ROUND_HALF_UP)
    if amount <= 0:
        raise ValueError("amount must be positive")

    fee = amount * FEE_RATE
    if fee < MIN_FEE:
        fee = MIN_FEE
    return fee.quantize(CENT, rounding=ROUND_HALF_UP)