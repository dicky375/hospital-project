from django.core.management.base import BaseCommand
from django.contrib.auth.models import User


class Command(BaseCommand):
    help = 'Create default admin user if it does not exist'

    def handle(self, *args, **kwargs):
        username = 'dicky'
        password = 'dan543ab'
        email = 'dicky@example.com'

        if User.objects.filter(username=username).exists():
            self.stdout.write(self.style.WARNING(f'⚠️  User "{username}" already exists — skipping'))
            return

        User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )
        self.stdout.write(self.style.SUCCESS(f'✅ Superuser "{username}" created!'))
