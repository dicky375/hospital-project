document.addEventListener('DOMContentLoaded', async () => {
  console.log('📊 dashboard.js loaded');

  try {
    requireAuth();
    console.log('✅ Auth OK');

    const me = await API.get('/me/');
    console.log('✅ /me/ returned:', me);

    const welcomeEl = document.getElementById('welcome');
    if (welcomeEl) welcomeEl.textContent = `Hello, ${me.username} 👋`;

    const badgeEl = document.getElementById('role-badge');
    if (badgeEl) {
      const role = me.is_staff ? 'Admin' : (me.groups && me.groups[0]) || 'User';
      badgeEl.textContent = role;
      badgeEl.className = `badge role-${role.toLowerCase()}`;
      console.log('✅ Badge set to:', role);
    }

    const [patients, doctors, appointments] = await Promise.all([
      API.get('/patients/'),
      API.get('/doctors/'),
      API.get('/appointments/')
    ]);
    console.log('✅ Data:', {
      patients: patients.length,
      doctors: doctors.length,
      appointments: appointments.length
    });

    const statPatients = document.getElementById('stat-patients');
    if (statPatients) statPatients.textContent = patients.length;

    const statDoctors = document.getElementById('stat-doctors');
    if (statDoctors) statDoctors.textContent = doctors.length;

    const statAppointments = document.getElementById('stat-appointments');
    if (statAppointments) statAppointments.textContent = appointments.length;

    const aptContainer = document.getElementById('appointments-list');
    if (aptContainer) {
      if (!appointments.length) {
        aptContainer.innerHTML = '<p class="empty">No appointments</p>';
      } else {
        aptContainer.innerHTML = appointments.slice(0, 3).map(apt => `
          <div class="appointment-item">
            <div>
              <strong>${new Date(apt.date).toLocaleDateString()}</strong>
              <p style="color: #666; font-size: 13px;">${apt.reason}</p>
            </div>
            <span class="badge">#${apt.id}</span>
          </div>
        `).join('');
      }
    }

    const loadingEl = document.getElementById('loading');
    if (loadingEl) loadingEl.classList.add('hidden');

    const contentEl = document.getElementById('content');
    if (contentEl) contentEl.classList.remove('hidden');

    console.log('🎉 Dashboard rendered!');

  } catch (err) {
    console.error('❌ Dashboard error:', err);
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
      loadingEl.innerHTML = `<p class="error">Error: ${err.message}</p>`;
    }
  }
});
