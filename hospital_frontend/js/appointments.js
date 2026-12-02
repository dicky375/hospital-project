let currentUser = null;
let currentSearch = '';
let currentSort = '-date';
let patientCache = {};
let doctorCache = {};

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();

  try {
    currentUser = await API.get('/me/');
    const role = currentUser.is_staff ? 'Admin' : (currentUser.groups[0] || '');

    // Only receptionist/admin can add appointments
    if (currentUser.is_staff || role === 'Receptionist') {
      document.getElementById('add-btn').style.display = 'inline-block';
    }

    await loadAppointments();

    let debounceTimer;
    document.getElementById('search-input').addEventListener('input', (e) => {
      currentSearch = e.target.value.trim();
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(loadAppointments, 300);
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
      currentSort = e.target.value;
      loadAppointments();
    });

  } catch (err) {
    console.error('❌ Appointments page error:', err);
    document.getElementById('loading').innerHTML =
      `<p class="error">Error: ${err.message}</p>`;
  }
});

async function loadAppointments() {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('table-container').classList.add('hidden');
  document.getElementById('empty').classList.add('hidden');

  try {
    const params = new URLSearchParams();
    if (currentSearch) params.append('search', currentSearch);
    if (currentSort) params.append('ordering', currentSort);

    const query = params.toString() ? `?${params.toString()}` : '';
    const appointments = await API.get(`/appointments/${query}`);

    document.getElementById('count-badge').textContent = appointments.length;
    document.getElementById('loading').classList.add('hidden');

    if (!appointments.length) {
      document.getElementById('empty').classList.remove('hidden');
      return;
    }

    // Fetch patient + doctor names for each appointment
    const patientIds = [...new Set(appointments.map(a => a.patient))];
    const doctorIds = [...new Set(appointments.map(a => a.doctor))];

    // Fetch each patient (only those not cached)
    await Promise.all(patientIds.map(async id => {
      if (!patientCache[id]) {
        try {
          patientCache[id] = await API.get(`/patients/${id}/`);
        } catch {
          patientCache[id] = { name: `Patient #${id}` };
        }
      }
    }));

    await Promise.all(doctorIds.map(async id => {
      if (!doctorCache[id]) {
        try {
          doctorCache[id] = await API.get(`/doctors/${id}/`);
        } catch {
          doctorCache[id] = { name: `Doctor #${id}` };
        }
      }
    }));

    // Render
    const tbody = document.getElementById('appointments-tbody');
    tbody.innerHTML = appointments.map(a => {
      const patient = patientCache[a.patient];
      const doctor = doctorCache[a.doctor];
      return `
        <tr>
          <td><strong>${new Date(a.date).toLocaleString()}</strong></td>
          <td>${escapeHtml(patient?.name || 'Unknown')}</td>
          <td>Dr. ${escapeHtml(doctor?.name || 'Unknown')}</td>
          <td>${escapeHtml(a.reason)}</td>
        </tr>
      `;
    }).join('');

    document.getElementById('table-container').classList.remove('hidden');

  } catch (err) {
    console.error('❌ Load error:', err);
    document.getElementById('loading').innerHTML =
      `<p class="error">Error: ${err.message}</p>`;
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function addAppointment() {
  const patientId = prompt('Patient ID (e.g. 9):');
  if (!patientId) return;
  const doctorId = prompt('Doctor ID (e.g. 1):');
  if (!doctorId) return;
  const date = prompt('Date (e.g. 2026-12-20T10:00:00Z):');
  if (!date) return;
  const reason = prompt('Reason:');
  if (!reason) return;

  API.post('/appointments/', {
    patient: parseInt(patientId),
    doctor: parseInt(doctorId),
    date,
    reason
  })
    .then(() => {
      alert('✅ Appointment added!');
      loadAppointments();
    })
    .catch(err => alert('❌ Error: ' + err.message));
}
