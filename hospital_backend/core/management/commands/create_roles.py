from django.core.management.base import BaseCommand
from django.contrib.auth.models import User, Group
from core.models import Doctor, Patient


class Command(BaseCommand):
    help = 'Create default user roles (Patient, Doctor, Receptionist)'

    def handle(self, *args, **kwargs):
        # Create groups
        patient_group, _ = Group.objects.get_or_create(name='Patient')
        doctor_group, _ = Group.objects.get_or_create(name='Doctor')
        receptionist_group, _ = Group.objects.get_or_create(name='Receptionist')

        self.stdout.write(self.style.SUCCESS('✅ Groups created: Patient, Doctor, Receptionist'))

        # Assign existing 'nurse' user to Receptionist group (if they exist)
        try:
            nurse = User.objects.get(username='nurse')
            nurse.groups.add(receptionist_group)
            self.stdout.write(self.style.SUCCESS('✅ nurse → Receptionist group'))
        except User.DoesNotExist:
            self.stdout.write(self.style.WARNING('⚠️  no "nurse" user found'))

        # Create test patients/doctors if missing
        if not User.objects.filter(username='patient1').exists():
            p_user = User.objects.create_user('patient1', password='pass12345')
            p_user.groups.add(patient_group)
            patient_profile = Patient.objects.create(
                name='Patient One', age=30, phone='08011111111'
            )
            self.stdout.write(self.style.SUCCESS(f'✅ patient1 created (Patient id={patient_profile.id})'))

        if not User.objects.filter(username='doctor1').exists():
            d_user = User.objects.create_user('doctor1', password='pass12345')
            d_user.groups.add(doctor_group)
            doctor_profile = Doctor.objects.create(
                name='Doctor One', specialty='General'
            )
            self.stdout.write(self.style.SUCCESS(f'✅ doctor1 created (Doctor id={doctor_profile.id})'))

        self.stdout.write(self.style.SUCCESS('🎉 Roles ready!'))
