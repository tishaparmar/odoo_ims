import pytest
from fastapi import status


def test_signup(client):
    """Test user signup"""
    response = client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "password": "testpass123",
        "role": "INVENTORY_MANAGER"
    })
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["success"] is True
    assert "user" in data["data"]
    assert "tokens" in data["data"]
    assert data["data"]["user"]["login_id"] == "testuser"


def test_signup_duplicate(client):
    """Test signup with duplicate email"""
    client.post("/auth/signup", json={
        "login_id": "testuser1",
        "email": "test@example.com",
        "password": "testpass123",
    })
    
    response = client.post("/auth/signup", json={
        "login_id": "testuser2",
        "email": "test@example.com",
        "password": "testpass123",
    })
    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_login(client):
    """Test user login"""
    # First signup
    client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "password": "testpass123",
    })
    
    # Then login
    response = client.post("/auth/login", json={
        "login_id": "testuser",
        "password": "testpass123",
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["success"] is True
    assert "tokens" in data["data"]


def test_login_invalid_credentials(client):
    """Test login with invalid credentials"""
    response = client.post("/auth/login", json={
        "login_id": "nonexistent",
        "password": "wrongpass",
    })
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_send_otp_email(client):
    """Test sending OTP via email"""
    # Create user first
    client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "password": "testpass123",
    })
    
    response = client.post("/auth/send-otp", json={
        "email": "test@example.com",
        "method": "email"
    })
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["success"] is True


def test_send_otp_whatsapp(client):
    """Test sending OTP via WhatsApp"""
    # Create user first
    client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "phone": "+1234567890",
        "password": "testpass123",
    })
    
    response = client.post("/auth/send-otp", json={
        "phone": "+1234567890",
        "method": "whatsapp"
    })
    assert response.status_code == status.HTTP_200_OK


