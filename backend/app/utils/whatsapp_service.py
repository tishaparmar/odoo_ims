import requests
from app.config import settings


def send_whatsapp_otp(phone: str, otp: str) -> bool:
    """Send OTP via Green-API WhatsApp"""
    try:
        if not settings.GREEN_API_ID or not settings.GREEN_API_TOKEN:
            # In demo mode, just log
            print(f"[DEMO WHATSAPP] To: {phone}, OTP: {otp}")
            return True
        
        # Format phone number (remove + and add @c.us)
        phone_clean = phone.replace("+", "").replace("-", "").replace(" ", "")
        chat_id = f"{phone_clean}@c.us"
        
        url = f"https://api.green-api.com/waInstance{settings.GREEN_API_ID}/sendMessage/{settings.GREEN_API_TOKEN}"
        
        payload = {
            "chatId": chat_id,
            "message": f"Your OTP code is: {otp}\n\nThis code will expire in {settings.OTP_EXPIRY_MIN} minutes.\nDo not share this code with anyone."
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code == 200:
            return True
        else:
            print(f"Green-API error: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"Error sending WhatsApp: {e}")
        return False


