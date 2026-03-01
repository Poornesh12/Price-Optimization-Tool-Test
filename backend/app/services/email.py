import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import settings
import uuid
from datetime import datetime, timedelta, timezone


async def send_email(to_email: str, subject: str, html_content: str) -> bool:
    """
    Send an email using Gmail SMTP
    """
    try:
        # Create message
        message = MIMEMultipart("alternative")
        message["From"] = settings.SMTP_FROM or settings.SMTP_USER
        message["To"] = to_email
        message["Subject"] = subject
        
        # Add HTML content
        html_part = MIMEText(html_content, "html")
        message.attach(html_part)
        
        # Send email
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USER,
            password=settings.SMTP_PASSWORD,
            start_tls=True,
        )
        
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False


def generate_verification_token() -> str:
    """Generate a unique verification token"""
    return str(uuid.uuid4())


def get_token_expiry() -> datetime:
    """Get token expiration time (24 hours from now)"""
    return datetime.now(timezone.utc) + timedelta(hours=24)


async def send_verification_email(email: str, full_name: str, token: str) -> bool:
    """
    Send email verification link to user
    """
    verification_link = f"{settings.FRONTEND_URL}/verify-email/{token}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
            }}
            .container {{
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }}
            .header {{
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }}
            .content {{
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
            }}
            .button {{
                display: inline-block;
                padding: 12px 30px;
                background: #667eea;
                color: white;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
            }}
            .footer {{
                text-align: center;
                margin-top: 20px;
                color: #666;
                font-size: 12px;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Welcome to Price Optimization Tool!</h1>
            </div>
            <div class="content">
                <h2>Hi {full_name},</h2>
                <p>Thank you for registering with Price Optimization Tool!</p>
                <p>Please verify your email address by clicking the button below:</p>
                <center>
                    <a href="{verification_link}" class="button">Verify Email Address</a>
                </center>
                <p>Or copy and paste this link into your browser:</p>
                <p style="word-break: break-all; color: #667eea;">{verification_link}</p>
                <p><strong>This link will expire in 24 hours.</strong></p>
                <p>If you didn't create this account, please ignore this email.</p>
                <p>Best regards,<br>Price Optimization Tool Team</p>
            </div>
            <div class="footer">
                <p>© 2026 Price Optimization Tool. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    subject = "Verify Your Email - Price Optimization Tool"
    return await send_email(email, subject, html_content)


async def send_welcome_email(email: str, full_name: str) -> bool:
    """
    Send welcome email after successful verification
    """
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
            }}
            .container {{
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }}
            .header {{
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }}
            .content {{
                background: #f9f9f9;
                padding: 30px;
                border-radius: 0 0 10px 10px;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Email Verified Successfully!</h1>
            </div>
            <div class="content">
                <h2>Welcome, {full_name}!</h2>
                <p>Your email has been successfully verified.</p>
                <p>You can now log in and start using Price Optimization Tool to:</p>
                <ul>
                    <li>Manage your product inventory</li>
                    <li>Forecast product demand</li>
                    <li>Optimize pricing strategies</li>
                    <li>Visualize data with interactive charts</li>
                </ul>
                <p>If you have any questions, feel free to reach out to our support team.</p>
                <p>Best regards,<br>Price Optimization Tool Team</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    subject = "Welcome to Price Optimization Tool!"
    return await send_email(email, subject, html_content)
