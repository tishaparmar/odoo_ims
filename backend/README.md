# Inventory Management System - Backend API

FastAPI backend for the Inventory Management System.

## Tech Stack

- Python 3.x
- FastAPI
- SQLAlchemy 2.0
- PostgreSQL
- Alembic (migrations)
- JWT authentication
- Pydantic v2

## Setup

### 1. Install Dependencies

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install packages
pip install -r requirements.txt
```

### 2. Database Setup

```bash
# Start PostgreSQL using Docker
docker-compose up -d

# Or use your own PostgreSQL instance
# Update DATABASE_URL in .env
```

### 3. Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Key variables:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `SMTP_USER`, `SMTP_PASSWORD`: Gmail credentials for email OTP
- `GREEN_API_ID`, `GREEN_API_TOKEN`: Green-API credentials for WhatsApp OTP

### 4. Run Migrations

```bash
# Create initial migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

### 5. Run the Server

```bash
# Using run.sh
chmod +x run.sh
./run.sh

# Or directly with uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

## API Endpoints

### Auth
- `POST /auth/signup` - Create user account
- `POST /auth/login` - Login
- `POST /auth/send-otp` - Send OTP (email/WhatsApp)
- `POST /auth/verify-otp` - Verify OTP
- `POST /auth/reset-password` - Reset password

### Products
- `GET /products` - List products (with search, pagination)
- `GET /products/{id}` - Get product
- `POST /products` - Create product
- `PUT /products/{id}` - Update product
- `DELETE /products/{id}` - Delete product

### Settings
- `GET /settings/warehouses` - List warehouses
- `POST /settings/warehouses` - Create warehouse
- `PUT /settings/warehouses/{id}` - Update warehouse
- `DELETE /settings/warehouses/{id}` - Delete warehouse
- Similar endpoints for `/settings/locations` and `/settings/categories`

### Operations
- `POST /operations/receipts` - Create receipt
- `POST /operations/deliveries` - Create delivery
- `POST /operations/transfers` - Create transfer
- `POST /operations/adjustments` - Create adjustment
- `GET /operations` - List operations
- `GET /operations/{id}` - Get operation
- `PUT /operations/{id}` - Update operation (status transitions)

### Stock
- `GET /stock` - Get stock levels
- `GET /stock/low-stock` - Get low stock items

### Dashboard
- `GET /dashboard/summary` - Get dashboard statistics

### QR Codes
- `GET /qr/product/{id}` - Generate product QR
- `GET /qr/location/{id}` - Generate location QR
- `GET /qr/operation/{id}` - Generate operation QR
- `POST /qr/resolve` - Resolve QR payload

## Testing

```bash
pytest
```

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app
│   ├── config.py            # Configuration
│   ├── database.py          # Database setup
│   ├── dependencies.py      # Auth dependencies
│   ├── models/              # SQLAlchemy models
│   ├── schemas/             # Pydantic schemas
│   ├── routers/             # API routers
│   └── utils/               # Utilities (JWT, OTP, etc.)
├── migrations/              # Alembic migrations
├── tests/                   # Tests
├── requirements.txt
├── docker-compose.yml
├── run.sh
└── .env
```

## Status Machine

Operations follow this status flow:

- **DRAFT** → **READY** → **DONE**
- **DRAFT** → **CANCELLED**
- **READY** → **CANCELLED**
- **TRANSFER** can also be **IN_TRANSIT** → **DONE**

Stock moves are processed when status changes to **DONE**.

## OTP Implementation

- **Email**: Uses Gmail SMTP (configure `SMTP_USER` and `SMTP_PASSWORD`)
- **WhatsApp**: Uses Green-API (configure `GREEN_API_ID` and `GREEN_API_TOKEN`)
- OTP is 6-digit numeric, expires in 10 minutes, max 5 attempts

## License

MIT


