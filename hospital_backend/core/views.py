from rest_framework import viewsets
from .models import Patient, Doctor, Appointment
from .serializers import PatientSerializer, DoctorSerializer, AppointmentSerializer
from .permissions import IsReceptionistOrAdmin, IsDoctorOrAdmin


def user_in_group(user, group_name):
    return user.is_authenticated and user.groups.filter(name=group_name).exists()


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsReceptionistOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = Patient.objects.all()

        if not user.is_authenticated:
            return qs

        if user.is_staff or user_in_group(user, 'Receptionist'):
            return qs

        if user_in_group(user, 'Doctor'):
            try:
                doctor = user.doctor_profile
                return Patient.objects.filter(appointment__doctor=doctor).distinct()
            except Doctor.DoesNotExist:
                return Patient.objects.none()

        if user_in_group(user, 'Patient'):
            return Patient.objects.filter(user=user)

        return Patient.objects.none()


class DoctorViewSet(viewsets.ModelViewSet):
    serializer_class = DoctorSerializer
    permission_classes = [IsDoctorOrAdmin]

    def get_queryset(self):
        return Doctor.objects.all()


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [IsReceptionistOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = Appointment.objects.all()

        if not user.is_authenticated:
            return qs

        if user.is_staff or user_in_group(user, 'Receptionist'):
            return qs

        if user_in_group(user, 'Doctor'):
            try:
                doctor = user.doctor_profile
                return Appointment.objects.filter(doctor=doctor)
            except Doctor.DoesNotExist:
                return Appointment.objects.none()

        if user_in_group(user, 'Patient'):
            try:
                patient = user.patient_profile
                return Appointment.objects.filter(patient=patient)
            except Patient.DoesNotExist:
                return Appointment.objects.none()

        return Appointment.objects.none()
