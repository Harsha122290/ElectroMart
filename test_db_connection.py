
import os
import django
from django.db import connection

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "electromart_backend.settings")
django.setup()

try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT DATABASE();")
        db_name = cursor.fetchone()
        print(f"Connected to database: {db_name[0]}")
        
        cursor.execute("SELECT COUNT(*) FROM store_product;")
        count = cursor.fetchone()[0]
        print(f"Product count: {count}")
        
        if count > 0:
            cursor.execute("SELECT name, image_url FROM store_product LIMIT 5;")
            print("Sample products:")
            for row in cursor.fetchall():
                print(f"- {row[0]} (Image: {row[1]})")

except Exception as e:
    print(f"Error connecting to database: {e}")
