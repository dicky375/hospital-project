from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


from rest_framework import viewsets
from .models import Patient, Doctor, Appointment
from .serializers import PatientSerializer, DoctorSerializer, AppointmentSerializer
from .permissions import IsReceptionistOrAdmin, IsDoctorOrAdmin


def user_in_group(user, group_name):
    return user.is_authenticated and user.groups.filter(name=group_name).exists()


class PatientViewSet(viewsets.ModelViewSet):
    serializer_class = PatientSerializer
    permission_classes = [IsReceptionistOrAdmin]

    # 👇 What can be searched (text fields)
    search_fields = ['name', 'phone']

    # 👇 What can be used for ordering
    ordering_fields = ['name', 'age', 'created_at']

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

    search_fields = ['name', 'specialty']
    ordering_fields = ['name', 'specialty']

    def get_queryset(self):
        return Doctor.objects.all()


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [IsReceptionistOrAdmin]

    search_fields = ['reason']
    ordering_fields = ['date', 'reason']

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

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """Return the current user's info."""
    user = request.user
    return Response({
        'id': user.id,
        'username': user.username,
        'is_staff': user.is_staff,
        'groups': list(user.groups.values_list('name', flat=True)),
    })
