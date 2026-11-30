// ===== Данные =====
let people = JSON.parse(localStorage.getItem('peopleData')) || [];

// ===== Элементы =====
const form = document.getElementById('personForm');
const peopleList = document.getElementById('peopleList');
const emptyMessage = document.getElementById('emptyMessage');
const countEl = document.getElementById('count');
const searchInput = document.getElementById('searchInput');
const clearAllBtn = document.getElementById('clearAllBtn');

// ===== Сохранение =====
function save() {
  localStorage.setItem('peopleData', JSON.stringify(people));
}

// ===== Отрисовка =====
function render(filter = '') {
  const query = filter.toLowerCase().trim();

  const filtered = people.filter(p => {
    if (!query) return true;
    return (
      p.name.toLowerCase().includes(query) ||
      (p.phone && p.phone.toLowerCase().includes(query)) ||
      (p.email && p.email.toLowerCase().includes(query)) ||
      (p.occupation && p.occupation.toLowerCase().includes(query)) ||
      (p.notes && p.notes.toLowerCase().includes(query))
    );
  });

  peopleList.innerHTML = '';
  countEl.textContent = `(${people.length})`;

  if (people.length === 0) {
    emptyMessage.style.display = 'block';
    clearAllBtn.style.display = 'none';
    return;
  }

  emptyMessage.style.display = 'none';
  clearAllBtn.style.display = 'inline-flex';

  if (filtered.length === 0) {
    peopleList.innerHTML = '<p class="empty-message">Ничего не найдено</p>';
    return;
  }

  filtered.forEach(person => {
    const card = document.createElement('div');
    card.className = 'person-card';
    card.dataset.id = person.id;

    card.innerHTML = `
      <div class="person-card-header">
        <div>
          <span class="person-name">${escapeHtml(person.name)}</span>
          ${person.age ? `<span class="person-age"> · ${person.age} лет</span>` : ''}
        </div>
        <div class="person-actions">
          <button class="btn btn-outline btn-sm edit-btn">Изменить</button>
          <button class="btn btn-danger btn-sm delete-btn">Удалить</button>
        </div>
      </div>
      <div class="person-details">
        ${person.phone ? `<span>📞 ${escapeHtml(person.phone)}</span>` : ''}
        ${person.email ? `<span>✉️ ${escapeHtml(person.email)}</span>` : ''}
        ${person.occupation ? `<span>💼 ${escapeHtml(person.occupation)}</span>` : ''}
      </div>
      ${person.notes ? `<div class="person-notes">${escapeHtml(person.notes)}</div>` : ''}
    `;

    // Удаление
    card.querySelector('.delete-btn').addEventListener('click', () => {
      if (confirm(`Удалить «${person.name}»?`)) {
        people = people.filter(p => p.id !== person.id);
        save();
        render(searchInput.value);
      }
    });

    // Редактирование
    card.querySelector('.edit-btn').addEventListener('click', () => {
      startEdit(card, person);
    });

    peopleList.appendChild(card);
  });
}

// ===== Редактирование =====
function startEdit(card, person) {
  card.innerHTML = `
    <div class="edit-form">
      <input type="text" class="edit-name" value="${escapeHtml(person.name)}" placeholder="Имя">
      <div class="form-row">
        <input type="number" class="edit-age" value="${person.age || ''}" placeholder="Возраст" min="0" max="150">
        <input type="tel" class="edit-phone" value="${escapeHtml(person.phone || '')}" placeholder="Телефон">
      </div>
      <input type="email" class="edit-email" value="${escapeHtml(person.email || '')}" placeholder="Email">
      <input type="text" class="edit-occupation" value="${escapeHtml(person.occupation || '')}" placeholder="Профессия">
      <textarea class="edit-notes" rows="2" placeholder="Заметки">${escapeHtml(person.notes || '')}</textarea>
      <div class="edit-actions">
        <button class="btn btn-primary btn-sm save-edit">Сохранить</button>
        <button class="btn btn-outline btn-sm cancel-edit">Отмена</button>
      </div>
    </div>
  `;

  card.querySelector('.save-edit').addEventListener('click', () => {
    const updated = {
      ...person,
      name: card.querySelector('.edit-name').value.trim(),
      age: card.querySelector('.edit-age').value ? Number(card.querySelector('.edit-age').value) : null,
      phone: card.querySelector('.edit-phone').value.trim(),
      email: card.querySelector('.edit-email').value.trim(),
      occupation: card.querySelector('.edit-occupation').value.trim(),
      notes: card.querySelector('.edit-notes').value.trim()
    };

    if (!updated.name) {
      alert('Имя обязательно');
      return;
    }

    const index = people.findIndex(p => p.id === person.id);
    people[index] = updated;
    save();
    render(searchInput.value);
  });

  card.querySelector('.cancel-edit').addEventListener('click', () => {
    render(searchInput.value);
  });
}

// ===== Добавление =====
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const person = {
    id: Date.now().toString(),
    name: document.getElementById('name').value.trim(),
    age: document.getElementById('age').value ? Number(document.getElementById('age').value) : null,
    phone: document.getElementById('phone').value.trim(),
    email: document.getElementById('email').value.trim(),
    occupation: document.getElementById('occupation').value.trim(),
    notes: document.getElementById('notes').value.trim()
  };

  people.unshift(person); // новые сверху
  save();
  form.reset();
  render(searchInput.value);
});

// ===== Поиск =====
searchInput.addEventListener('input', () => {
  render(searchInput.value);
});

// ===== Очистить всё =====
clearAllBtn.addEventListener('click', () => {
  if (confirm('Удалить всех людей? Это нельзя отменить.')) {
    people = [];
    save();
    render();
  }
});

// ===== Безопасность =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== Старт =====
render();
