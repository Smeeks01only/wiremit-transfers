
from decimal import Decimal

from rest_framework import serializers

from .models import Customer, Recipient, Transfer


class TransferCreateSerializer(serializers.Serializer):
    customerId = serializers.IntegerField(min_value=1)
    recipientId = serializers.IntegerField(min_value=1)

    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=Decimal("10.00"),
        max_value=Decimal("1000.00"),
    )

    def validate_customerId(self, value):
        if not Customer.objects.filter(id=value).exists():
            raise serializers.ValidationError(
                "Customer does not exist."
            )
        return value

    def validate_recipientId(self, value):
        if not Recipient.objects.filter(id=value).exists():
            raise serializers.ValidationError(
                "Recipient does not exist."
            )
        return value

    def validate(self, attrs):
        customer_id = attrs["customerId"]
        recipient_id = attrs["recipientId"]

        recipient = Recipient.objects.filter(
            id=recipient_id,
            customer_id=customer_id,
        ).first()

        if recipient is None:
            raise serializers.ValidationError({
                "recipientId": (
                    "Recipient does not belong to this customer."
                )
            })

        return attrs


class TransferSerializer(serializers.ModelSerializer):
    customerId = serializers.IntegerField(
        source="customer_id",
        read_only=True,
    )

    recipientId = serializers.IntegerField(
        source="recipient_id",
        read_only=True,
    )

    class Meta:
        model = Transfer
        fields = [
            "id",
            "customerId",
            "recipientId",
            "amount",
            "fee",
            "total",
            "status",
            "created_at",
        ]
