
from decimal import Decimal

from django.db import connection

from rest_framework.test import APITestCase
from rest_framework import status

from .models import Customer, Recipient, Transfer


class TransferAPITests(APITestCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()

        # Create tables in Django's test database.
        # Our models use managed=False because the tables
        # were originally created using schema.sql.
        with connection.schema_editor() as schema_editor:
            schema_editor.create_model(Customer)
            schema_editor.create_model(Recipient)
            schema_editor.create_model(Transfer)

    @classmethod
    def tearDownClass(cls):
        # Remove test tables in reverse dependency order.
        with connection.schema_editor() as schema_editor:
            schema_editor.delete_model(Transfer)
            schema_editor.delete_model(Recipient)
            schema_editor.delete_model(Customer)

        super().tearDownClass()

    def setUp(self):
        self.customer = Customer.objects.create(
            first_name="Test",
            last_name="Customer",
            email="test@example.com",
            created_at="2026-12-09T10:00:00Z",
        )

        self.recipient = Recipient.objects.create(
            customer=self.customer,
            first_name="Test",
            last_name="Recipient",
            account_number="TEST001",
            bank_name="Test Bank",
            created_at="2026-12-09T10:00:00Z",
        )

    # TEST 1:
    # Valid transfer creation

    def test_create_transfer_success(self):
        response = self.client.post(
            "/transfers",
            {
                "customerId": self.customer.id,
                "recipientId": self.recipient.id,
                "amount": "100.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(response.data["amount"], "100.00")
        self.assertEqual(response.data["fee"], "3.00")
        self.assertEqual(response.data["total"], "103.00")
        self.assertEqual(response.data["status"], "PENDING")

        self.assertEqual(Transfer.objects.count(), 1)

    # TEST 2:
    # Invalid amount rejected

    def test_create_transfer_invalid_amount(self):
        response = self.client.post(
            "/transfers",
            {
                "customerId": self.customer.id,
                "recipientId": self.recipient.id,
                "amount": "5.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.assertEqual(Transfer.objects.count(), 0)

    # TEST 3:
    # Pending transfer cancellation

    def test_cancel_pending_transfer(self):
        transfer = Transfer.objects.create(
            customer=self.customer,
            recipient=self.recipient,
            amount=Decimal("100.00"),
            fee=Decimal("3.00"),
            total=Decimal("103.00"),
            status="PENDING",
            created_at="2026-12-09T10:00:00Z",
        )

        response = self.client.patch(
            f"/transfers/{transfer.id}/cancel",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        transfer.refresh_from_db()

        self.assertEqual(
            transfer.status,
            "CANCELLED",
        )
