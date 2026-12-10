
from decimal import Decimal
from django.test import SimpleTestCase

from transfers.services import calculate_fee


class FeeCalculationTests(SimpleTestCase):

    def test_expected_fees(self):
        """Verify the expected fee calculations"""

        test_cases = [
            ("10.00", "2.00"),
            ("50.00", "2.00"),
            ("66.67", "2.00"),
            ("100.00", "3.00"),
            ("1000.00", "30.00"),
        ]

        for amount, expected in test_cases:
            with self.subTest(amount=amount):
                self.assertEqual(
                    calculate_fee(amount),
                    Decimal(expected)
                )
