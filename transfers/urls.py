
from django.urls import path

from .views import (
    HealthView,
    TransferCreateView,
    TransferDetailView,
    TransferCancelView,
    CustomerTransfersView,
)


urlpatterns = [
    path(
        "health",
        HealthView.as_view(),
        name="health",
    ),

    path(
        "transfers",
        TransferCreateView.as_view(),
        name="transfer-create",
    ),

    path(
        "transfers/<int:transfer_id>",
        TransferDetailView.as_view(),
        name="transfer-detail",
    ),

    path(
        "transfers/<int:transfer_id>/cancel",
        TransferCancelView.as_view(),
        name="transfer-cancel",
    ),

    path(
        "customers/<int:customer_id>/transfers",
        CustomerTransfersView.as_view(),
        name="customer-transfers",
    ),
]
