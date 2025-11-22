import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings


def send_otp_email(email: str, otp: str) -> bool:
    """Send OTP via Gmail SMTP"""
    try:
        if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
            # In demo mode, just log
            print(f"[DEMO EMAIL] To: {email}, OTP: {otp}")
            return True
        
        msg = MIMEMultipart()
        msg["From"] = settings.SMTP_FROM_EMAIL or settings.SMTP_USER
        msg["To"] = email
        msg["Subject"] = "Your OTP Code"
        
        body = f"""
        Your OTP code is: {otp}
        
        This code will expire in {settings.OTP_EXPIRY_MIN} minutes.
        Do not share this code with anyone.
        """
        
        msg.attach(MIMEText(body, "plain"))
        
        server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
        server.starttls()
        server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()
        
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False


