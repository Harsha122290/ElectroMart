
from store.models import Order
orders = Order.objects.all().order_by('-created_at')[:5]
for o in orders:
    print(f"ID: {o.id} (Display: {o.id+70000}) | Status: {o.status} | User: {o.user.username}")
