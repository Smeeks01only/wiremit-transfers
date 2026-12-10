
from django.db import models


class Customer(models.Model):
    id = models.BigAutoField(primary_key=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=255, unique=True)
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = "customers"

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Recipient(models.Model):
    id = models.BigAutoField(primary_key=True)
    customer = models.ForeignKey(
        Customer,
        on_delete=models.DO_NOTHING,
        db_column="customer_id",
    )
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=50)
    bank_name = models.CharField(max_length=150)
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = "recipients"

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


class Transfer(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PAID", "Paid"),
        ("FAILED", "Failed"),
        ("CANCELLED", "Cancelled"),
    ]

    id = models.BigAutoField(primary_key=True)

    customer = models.ForeignKey(
        Customer,
        on_delete=models.DO_NOTHING,
        db_column="customer_id",
    )

    recipient = models.ForeignKey(
        Recipient,
        on_delete=models.DO_NOTHING,
        db_column="recipient_id",
    )

    amount = models.DecimalField(max_digits=12, decimal_places=2)
    fee = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES)

    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = "transfers"

    def __str__(self):
        return f"Transfer {self.id} - {self.status}"
