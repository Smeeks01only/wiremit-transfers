
from decimal import Decimal

from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db import connection, DatabaseError
from django.shortcuts import get_object_or_404
from django.db import transaction
from .models import Customer, Recipient, Transfer
from .serializers import (
    TransferCreateSerializer,
    TransferSerializer,
)
from .services import calculate_fee




class TransferCreateView(APIView):

    def post(self, request):
        serializer = TransferCreateSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data

        customer = Customer.objects.get(
            id=data["customerId"]
        )

        recipient = Recipient.objects.get(
            id=data["recipientId"]
        )

        amount = data["amount"]

        fee = calculate_fee(amount)

        total = amount + fee

        transfer = Transfer.objects.create(
            customer=customer,
            recipient=recipient,
            amount=amount,
            fee=fee,
            total=total,
            status="PENDING",
            created_at=timezone.now(),
        )

        response_serializer = TransferSerializer(transfer)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

# Get Health
class HealthView(APIView):

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")

            return Response(
                {"status": "ok"},
                status=status.HTTP_200_OK,
            )

        except DatabaseError:
            return Response(
                {"status": "error", "message": "Database unavailable"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

# Retrieve transaction
class TransferDetailView(APIView):

    def get(self, request, transfer_id):
        transfer = get_object_or_404(
            Transfer,
            id=transfer_id,
        )

        serializer = TransferSerializer(transfer)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

# Cancel pending transfer
class TransferCancelView(APIView):

    def patch(self, request, transfer_id):

        with transaction.atomic():
            transfer = get_object_or_404(
                Transfer.objects.select_for_update(),
                id=transfer_id,
            )

            if transfer.status != "PENDING":
                return Response(
                    {
                        "message": (
                            "Only PENDING transfers can be cancelled."
                        )
                    },
                    status=status.HTTP_409_CONFLICT,
                )

            transfer.status = "CANCELLED"

            transfer.save(update_fields=["status"])

        serializer = TransferSerializer(transfer)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

# List a customers transfers
class CustomerTransfersView(APIView):

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        transfers = Transfer.objects.filter(
            customer=customer,
        ).order_by("-created_at", "-id")

        transfer_status = request.query_params.get("status")

        if transfer_status:
            transfer_status = transfer_status.upper()

            allowed_statuses = {
                "PENDING",
                "PAID",
                "FAILED",
                "CANCELLED",
            }

            if transfer_status not in allowed_statuses:
                return Response(
                    {
                        "message": (
                            "Invalid status. Allowed values are "
                            "PENDING, PAID, FAILED, CANCELLED."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            transfers = transfers.filter(
                status=transfer_status,
            )

        serializer = TransferSerializer(
            transfers,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )