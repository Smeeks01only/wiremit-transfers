# Wiremit Transfers API

A Django REST Framework application for managing money transfers. The system uses PostgreSQL for data storage and Docker Compose for running the application and database.

## Features

- Customer, recipient and transfer database management.
- Transfer creation and retrieval through REST API endpoints.
- Transfer cancellation, subject to status validation.
- Transfer fee calculation using a 3% fee rate with a minimum fee of USD 2.00.
- Amount validation between USD 10.00 and USD 1,000.00.
- Automated tests for API endpoints and fee calculations.
- PostgreSQL database initialization using SQL scripts.

## Technology Stack

- Python 3.12
- Django 6.0.1
- Django REST Framework 3.17.1
- PostgreSQL 16
- Docker and Docker Compose

## Development Focus and Rationale

### Primary Focus: Web Development

I chose to focus primarily on **Web Development**, specifically building a simple React application that integrates with the Django REST Framework API.

My objective was to demonstrate how the backend functionality could be accessed through a practical and user-friendly interface rather than relying solely on API requests.

The web application supports:
- Creating new money transfers.
- Viewing individual transfer details.
- Viewing customer transaction history using a customer ID filter.
- Cancelling pending transfers.
- Displaying transaction statistics, including total, pending and paid transfers.
- Switching between light and dark themes.

I chose this area because it aligns with my Software Engineering background and experience in frontend development and API integration. It also allowed me to demonstrate how backend services can be connected to a functional user interface.



## Getting Started

### Prerequisites

Install the following:

- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Smeeks01only/wiremit-transfers.git
cd wiremit-transfers
```

### 2. Configure environment variables

Create your local environment file from the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Update the values in `.env` if necessary. Do not commit this file because it contains local database credentials.

### 3. Start the application

Run:

```bash
docker compose up --build -d
```

Docker Compose starts the PostgreSQL database and Django API. The database schema and sample data are loaded automatically when PostgreSQL initializes a new database volume.

The API will be available at:

`http://localhost:8000`

The PostgreSQL database is exposed on port `5433` on the host machine.

### 4. Apply Django migrations

Run:

```bash
docker compose exec api python manage.py migrate
```

### 5. Verify the application

Send a GET request to:

```text
http://localhost:8000/health
```

A successful response should indicate that the API is healthy.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |
| POST | `/transfers` | Create a transfer |
| GET | `/transfers/{id}` | Retrieve a transfer |
| PATCH | `/transfers/{id}/cancel` | Cancel a pending transfer |
| GET | `/customers/{id}/transfers` | Retrieve a customer's transfers, with optional status filtering |

### Transfer Validation

- Transfer amounts must be between USD 10.00 and USD 1,000.00.
- The recipient must belong to the specified customer.
- New transfers are created with a pending status.
- Only pending transfers can be cancelled.

## Fee Calculation

The transfer fee is calculated using:

```text
Fee = Maximum of (Transfer Amount × 3%, USD 2.00)
```

Examples:

| Transfer Amount | Fee |
|---:|---:|
| $10.00 | $2.00 |
| $50.00 | $2.00 |
| $100.00 | $3.00 |
| $1,000.00 | $30.00 |

Decimal arithmetic is used to maintain monetary precision.

## Database

The `database/` directory contains the SQL scripts used to initialize the database and populate it with sample records.

The database consists of three main tables:

- `customers`
- `recipients`
- `transfers`

## Running Automated Tests

Run the test suite inside the API container:

```bash
docker compose exec api python manage.py test transfers
```

The tests cover API functionality, invalid transfer input, transfer cancellation and fee calculations.

## Continuous Integration

GitHub Actions automatically runs the Django test suite when changes are pushed or pull requests are opened.

The workflow is defined in:

`.github/workflows/tests.yml`

## Stopping the Application

Run:

```bash
docker compose down
```

To stop the application and remove the database volume (this permanently deletes the local database data):

```bash
docker compose down -v
```

## Future Improvements

- Implement authentication and authorization.
- Add transfer pagination and more advanced filtering.
- Introduce structured logging and improved error monitoring.
- Use a production-ready application server and deployment configuration.
- Expand automated tests to cover additional edge cases.

## Author

Tinashe B. Dzikiti
