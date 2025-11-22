# Backend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Start PostgreSQL**
   ```bash
   docker-compose up -d
   ```

3. **Create .env file**
   Create a `.env` file in the `backend/` directory with:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ims_db
   JWT_SECRET=your-secret-key-change-this
   ACCESS_TOKEN_EXPIRES_MIN=15
   REFRESH_TOKEN_EXPIRES_DAYS=7
   OTP_EXPIRY_MIN=10
   OTP_MAX_ATTEMPTS=5
   
   # Email (Gmail SMTP) - Optional for demo
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   SMTP_FROM_EMAIL=your-email@gmail.com
   
   # WhatsApp (Green-API) - Optional for demo
   GREEN_API_ID=your-instance-id
   GREEN_API_TOKEN=your-api-token
   
   # CORS
   CORS_ORIGINS=["http://localhost:3000","http://localhost:3001"]
   ```

4. **Run Migrations**
   ```bash
   alembic revision --autogenerate -m "Initial migration"
   alembic upgrade head
   ```

5. **Start Server**
   ```bash
   chmod +x run.sh
   ./run.sh
   # Or: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Testing

```bash
pytest
```

## Notes

- OTP services (email/WhatsApp) will work in demo mode (logging) if credentials are not configured
- All responses follow the format: `{success: bool, data: any, error: dict|null}`
- JWT tokens are required for protected endpoints (except auth endpoints)
- Stock moves are automatically processed when operations are marked as DONE


