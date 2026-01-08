import os
import django
from django.core.mail import send_mail
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'electromart_backend.settings')
django.setup()

print(f"Attempting to send email using user: {settings.EMAIL_HOST_USER}")

try:
    send_mail(
        'Test Email from ElectroMart',
        'This is a test email to verify your credentials are working.',
        settings.EMAIL_HOST_USER,
        [settings.EMAIL_HOST_USER], # Send to self
        fail_silently=False,
    )
    print("SUCCESS: Email sent successfully!")
except Exception as e:
    print(f"FAILURE: Could not send email.\nError Details: {e}")
