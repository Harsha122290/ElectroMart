
import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'electromart_backend.settings')
django.setup()

from django.contrib.auth.models import User
from store.models import Order, OrderItem, Product, UserAddress

# Create or get user
email = 'testuser@example.com'
password = 'password123'
if not User.objects.filter(username=email).exists():
    user = User.objects.create_user(username=email, email=email, password=password)
    user.first_name = "Test"
    user.save()
    print(f"Created user {email}")
else:
    user = User.objects.get(username=email)
    print(f"User {email} already exists")

# Create some dummy data if needed
if not Order.objects.filter(user=user).exists():
    order = Order.objects.create(
        user=user,
        full_name="Test User",
        address="123 Test St",
        city="Test City",
        zip_code="12345",
        total_price=100.00,
        status='Processing'
    )
    print("Created test order")
