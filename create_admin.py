import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'electromart_backend.settings')
django.setup()

from django.contrib.auth.models import User

# Credentials provided by user
username = 'electromart@gmail.com'
email = 'electromart@gmail.com'
password = 'Electromart26'

try:
    if User.objects.filter(email=email).exists():
        print(f"User with email {email} already exists.")
        user = User.objects.get(email=email)
        user.username = username
        user.set_password(password)
        user.is_staff = True
        user.is_superuser = True
        user.save()
        print(f"Updated existing user to Admin with password: {password}")
    else:
        print(f"Creating new superuser...")
        User.objects.create_superuser(username=username, email=email, password=password)
        print(f"Admin created successfully.")

except Exception as e:
    print(f"Error: {e}")
