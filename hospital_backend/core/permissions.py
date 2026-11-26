from rest_framework import permissions


def user_in_group(user, group_name):
    """Check if user is in a specific group."""
    return user.is_authenticated and user.groups.filter(name=group_name).exists()


class IsAdminOrReadOnly(permissions.BasePermission):
    """Read-only for everyone. Writes need auth. DELETE needs staff."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method == 'DELETE':
            return request.user.is_staff
        return True


class IsReceptionistOrAdmin(permissions.BasePermission):
    """Only staff/receptionists can create/edit/delete."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_staff or user_in_group(user, 'Receptionist')


class IsDoctorOrAdmin(permissions.BasePermission):
    """Only doctors/admins can create/edit doctors."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_staff or user_in_group(user, 'Doctor')
