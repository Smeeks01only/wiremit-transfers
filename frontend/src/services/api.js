
const API_BASE_URL = "/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data === "object"
        ? Object.entries(data)
            .map(([key, value]) => {
              const detail = Array.isArray(value)
                ? value.join(", ")
                : value;
              return `${key}: ${detail}`;
            })
            .join(" | ")
        : "Something went wrong.";

    throw new Error(message || "Request failed.");
  }

  return data;
}

export function getCustomerTransfers(customerId) {
  return request(`/customers/${customerId}/transfers`);
}

export function createTransfer(transfer) {
  return request("/transfers", {
    method: "POST",
    body: JSON.stringify(transfer),
  });
}

export function getTransfer(transferId) {
  return request(`/transfers/${transferId}`);
}

export function cancelTransfer(transferId) {
  return request(`/transfers/${transferId}/cancel`, {
    method: "PATCH",
  });
}
