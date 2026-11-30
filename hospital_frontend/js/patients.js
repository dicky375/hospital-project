let currentUser = null;
let currentSearch = '';
let currentSort = 'name';
let currentPatients = [];

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();

  try {
    // Get current user
    currentUser = await API.get('/me/');

    // Show "Add Patient" button only for receptionist/admin
    const role = currentUser.is_staff ? 'Admin' : (currentUser.groups[0] || '');
    if (currentUser.is_staff || role === 'Receptionist') {
      document.getElementById('add-btn').style.display = 'inline-block';
    }

    // Load patients
    await loadPatients();

    // Wire up search (debounced)
    let debounceTimer;
    document.getElementById('search-input').addEventListener('input', (e) => {
      currentSearch = e.target.value.trim();
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(loadPatients, 300);
    });

    // Wire up sort
    document.getElementById('sort-select').addEventListener('change', (e) => {
      currentSort = e.target.value;
      loadPatients();
    });

  } catch (err) {
    console.error('❌ Patients page error:', err);
    document.getElementById('loading').innerHTML =
      `<p class="error">Error: ${err.message}</p>`;
  }
});

async function loadPatients() {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('table-container').classList.add('hidden');
  document.getElementById('empty').classList.add('hidden');

  try {
    // Build query string
    const params = new URLSearchParams();
    if (currentSearch) params.append('search', currentSearch);
    if (currentSort) params.append('ordering', currentSort);

    const query = params.toString() ? `?${params.toString()}` : '';
    const patients = await API.get(`/patients/${query}`);

    currentPatients = patients;

    // Update count
    document.getElementById('count-badge').textContent = patients.length;

    document.getElementById('loading').classList.add('hidden');

    if (!patients.length) {
      document.getElementById('empty').classList.remove('hidden');
      return;
    }

    // Render table rows
    const tbody = document.getElementById('patients-tbody');
    tbody.innerHTML = patients.map(p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${p.age}</td>
        <td>${escapeHtml(p.phone)}</td>
        <td>${new Date(p.created_at).toLocaleDateString()}</td>
        <td>
          <button class="btn-secondary" style="padding: 4px 10px; font-size: 12px;" onclick="viewPatient(${p.id})">
            👁 View
          </button>
        </td>
      </tr>
    `).join('');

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

function viewPatient(id) {
  alert(`View patient #${id} — detail page coming next!`);
}

function addPatient() {
  const name = prompt('Patient name:');
  if (!name) return;
  const age = prompt('Age:');
  if (!age) return;
  const phone = prompt('Phone:');
  if (!phone) return;

  API.post('/patients/', { name, age: parseInt(age), phone })
    .then(() => {
      alert('✅ Patient added!');
      loadPatients();
    })
    .catch(err => {
      alert('❌ Error: ' + err.message);
    });
}
