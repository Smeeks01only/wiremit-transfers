
import { useCallback, useEffect, useState } from "react";
import {
  getCustomerTransfers,
  createTransfer,
  getTransfer,
  cancelTransfer,
} from "./services/api";
import "./App.css";

function App() {
  const [theme, setTheme] = useState("light");

  // Customer ID used when creating a new transfer
  const [customerId, setCustomerId] = useState("1");

  // Customer ID currently being displayed in transaction history
  const [historyCustomerId, setHistoryCustomerId] = useState("1");

  // Customer ID entered into the history filter
  const [historyInput, setHistoryInput] = useState("1");

  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    recipientId: "",
    amount: "",
  });

  // Load transactions for the selected customer
  const loadTransfers = useCallback(async () => {
    if (
      !historyCustomerId ||
      !Number.isInteger(Number(historyCustomerId)) ||
      Number(historyCustomerId) < 1
    ) {
      setError("Please enter a valid customer ID.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getCustomerTransfers(historyCustomerId);

      const records = Array.isArray(data)
        ? data
        : data.results || data.value || [];

      setTransfers(records);
    } catch (err) {
      setError(err.message || "Could not load transfers.");
      setTransfers([]);
    } finally {
      setLoading(false);
    }
  }, [historyCustomerId]);

  // Load history when the selected customer changes
  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  // Handle customer history filtering
  const handleHistorySearch = (event) => {
    event.preventDefault();

    const id = historyInput.trim();

    if (
      !id ||
      !Number.isInteger(Number(id)) ||
      Number(id) < 1
    ) {
      setError("Please enter a valid customer ID.");
      return;
    }

    setError("");
    setSuccess("");
    setSelectedTransfer(null);
    setHistoryCustomerId(id);
  };

  // Create a new transfer
  const handleCreateTransfer = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const amount = Number(form.amount);
    const recipientId = Number(form.recipientId);
    const newCustomerId = customerId.trim();

    if (
      !newCustomerId ||
      !Number.isInteger(Number(newCustomerId)) ||
      Number(newCustomerId) < 1
    ) {
      setError("Enter a valid customer ID.");
      return;
    }

    if (
      !Number.isInteger(recipientId) ||
      recipientId < 1
    ) {
      setError("Enter a valid recipient ID.");
      return;
    }

    if (!amount || amount < 10 || amount > 1000) {
      setError("Amount must be between $10 and $1,000.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await createTransfer({
        customerId: Number(newCustomerId),
        recipientId,
        amount: amount.toFixed(2),
      });

      setSuccess(
        `Transfer #${result.id} created successfully.`
      );

      setForm({
        recipientId: "",
        amount: "",
      });

      setShowForm(false);

      // Display the history of the customer who made the transfer
      setHistoryInput(newCustomerId);

      if (historyCustomerId === newCustomerId) {
        await loadTransfers();
      } else {
        setHistoryCustomerId(newCustomerId);
      }
    } catch (err) {
      setError(err.message || "Could not create transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  // View individual transfer details
  const handleViewTransfer = async (id) => {
    setError("");

    try {
      const data = await getTransfer(id);
      setSelectedTransfer(data);
    } catch (err) {
      setError(err.message || "Could not load transfer details.");
    }
  };

  // Cancel a pending transfer
  const handleCancelTransfer = async (id) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel transfer #${id}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await cancelTransfer(id);

      setSuccess(
        `Transfer #${id} cancelled successfully.`
      );

      setSelectedTransfer(null);
      await loadTransfers();
    } catch (err) {
      setError(err.message || "Could not cancel transfer.");
    }
  };

  // Dashboard statistics
  const totalTransfers = transfers.length;

  const pendingTransfers = transfers.filter(
    (item) => item.status === "PENDING"
  ).length;

  const completedTransfers = transfers.filter(
    (item) => item.status === "PAID"
  ).length;

  // Currency formatting
  const money = (value) =>
    Number(value).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

  return (
    <div className={`app ${theme}`}>
      {/* Navigation bar */}
      <header className="navbar">
        <div className="brand">
          <div className="brand-logo">W</div>
          <span>Wiremit</span>
        </div>

        <button
          className="theme-toggle"
          onClick={() =>
            setTheme(theme === "light" ? "dark" : "light")
          }
          aria-label={
            theme === "light"
              ? "Switch to dark mode"
              : "Switch to light mode"
          }
        >
          {theme === "light" ? (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              <span>Light Mode</span>
            </>
          )}
        </button>
      </header>

      <main className="main-content">
        {/* Page heading */}
        <section className="welcome-section">
          <div>
            <p className="eyebrow">TRANSFER MANAGEMENT</p>
            <h1>Money Transfers</h1>
            <p className="subtitle">
              Create and manage your transfers with ease.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? "Close Form" : "+ New Transfer"}
          </button>
        </section>

        {/* Notifications */}
        {error && (
          <div className="alert error-alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert success-alert">
            {success}
          </div>
        )}

        {/* Create transfer form */}
        {showForm && (
          <section className="form-section">
            <h2>Create a New Transfer</h2>
            <p className="form-description">
              Enter the customer, recipient and amount.
            </p>

            <form onSubmit={handleCreateTransfer}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Customer ID</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={customerId}
                    onChange={(e) =>
                      setCustomerId(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Recipient ID</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.recipientId}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        recipientId: e.target.value,
                      })
                    }
                    placeholder="e.g. 1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Amount (USD)</label>
                  <input
                    type="number"
                    min="10"
                    max="1000"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        amount: e.target.value,
                      })
                    }
                    placeholder="e.g. 100.00"
                    required
                  />
                  <small>
                    Minimum $10 · Maximum $1,000
                  </small>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Creating..."
                    : "Create Transfer"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Dashboard statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Transfers</p>
            <h2>{totalTransfers}</h2>
          </div>

          <div className="stat-card">
            <p>Pending Transfers</p>
            <h2>{pendingTransfers}</h2>
          </div>

          <div className="stat-card">
            <p>Paid Transfers</p>
            <h2>{completedTransfers}</h2>
          </div>
        </section>

        {/* Transaction history */}
        <section className="transfers-section">
          <div className="section-heading">
            <div>
              <h2>Transaction History</h2>
              <p>
                Showing transactions for customer #
                {historyCustomerId}
              </p>
            </div>

            <button
              className="secondary-button"
              onClick={loadTransfers}
              disabled={loading}
            >
              {loading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {/* Customer history filter */}
          <form
            className="history-filter"
            onSubmit={handleHistorySearch}
          >
            <div className="form-group">
              <label htmlFor="historyCustomerId">
                Filter by Customer ID
              </label>

              <input
                id="historyCustomerId"
                type="number"
                min="1"
                step="1"
                value={historyInput}
                onChange={(e) =>
                  setHistoryInput(e.target.value)
                }
                placeholder="Enter customer ID"
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              View History
            </button>
          </form>

          {/* Transfer table */}
          {loading ? (
            <div className="empty-state">
              <p>Loading transfers...</p>
            </div>
          ) : transfers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">↗</div>
              <h3>No transfers to display</h3>
              <p>
                No transaction history was found for this customer.
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="transfer-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Recipient ID</th>
                    <th>Amount</th>
                    <th>Fee</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {transfers.map((transfer) => (
                    <tr key={transfer.id}>
                      <td>#{transfer.id}</td>
                      <td>{transfer.recipientId}</td>
                      <td>{money(transfer.amount)}</td>
                      <td>{money(transfer.fee)}</td>
                      <td>{money(transfer.total)}</td>

                      <td>
                        <span
                          className={`status-badge ${transfer.status.toLowerCase()}`}
                        >
                          {transfer.status}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            className="text-button"
                            onClick={() =>
                              handleViewTransfer(transfer.id)
                            }
                          >
                            View
                          </button>

                          {transfer.status === "PENDING" && (
                            <button
                              className="cancel-button"
                              onClick={() =>
                                handleCancelTransfer(transfer.id)
                              }
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Individual transfer details */}
        {selectedTransfer && (
          <section className="details-section">
            <div className="section-heading">
              <div>
                <h2>Transfer Details</h2>
                <p>
                  Transfer #{selectedTransfer.id}
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setSelectedTransfer(null)}
              >
                Close
              </button>
            </div>

            <div className="details-grid">
              <div>
                <span>Customer ID</span>
                <strong>
                  {selectedTransfer.customerId}
                </strong>
              </div>

              <div>
                <span>Recipient ID</span>
                <strong>
                  {selectedTransfer.recipientId}
                </strong>
              </div>

              <div>
                <span>Amount</span>
                <strong>
                  {money(selectedTransfer.amount)}
                </strong>
              </div>

              <div>
                <span>Fee</span>
                <strong>
                  {money(selectedTransfer.fee)}
                </strong>
              </div>

              <div>
                <span>Total</span>
                <strong>
                  {money(selectedTransfer.total)}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  {selectedTransfer.status}
                </strong>
              </div>

              <div>
                <span>Created</span>
                <strong>
                  {new Date(
                    selectedTransfer.created_at
                  ).toLocaleString()}
                </strong>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        Wiremit Transfers · Graduate Trainee Practical
      </footer>
    </div>
  );
}

export default App;
