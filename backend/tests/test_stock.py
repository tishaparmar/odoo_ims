import pytest
from fastapi import status
import uuid


def test_get_stock_empty(client):
    """Test getting stock when no stock exists"""
    # Create user and login
    client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "password": "testpass123",
    })
    
    login_response = client.post("/auth/login", json={
        "login_id": "testuser",
        "password": "testpass123",
    })
    token = login_response.json()["data"]["tokens"]["access"]
    
    response = client.get(
        "/stock",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["total"] == 0


def test_low_stock(client):
    """Test low stock endpoint"""
    # Create user and login
    client.post("/auth/signup", json={
        "login_id": "testuser",
        "email": "test@example.com",
        "password": "testpass123",
    })
    
    login_response = client.post("/auth/login", json={
        "login_id": "testuser",
        "password": "testpass123",
    })
    token = login_response.json()["data"]["tokens"]["access"]
    
    response = client.get(
        "/stock/low-stock",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "items" in data
    assert "total" in data


