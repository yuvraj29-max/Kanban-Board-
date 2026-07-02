const initialData = {
  todo: ["Design homepage", "Write project proposal"],
  progress: ["Build login page"],
  done: ["Setup project repo"]
};

let draggedCard = null;

// ===== Create a card element =====
function createCard(text) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true;

  const span = document.createElement('span');
  span.className = 'card-text';
  span.textContent = text;

  const del = document.createElement('button');
  del.className = 'card-delete';
  del.innerHTML = '&times;';
  del.addEventListener('click', () => {
    card.style.opacity = '0';
    card.style.transform = 'scale(0.9)';
    setTimeout(() => { card.remove(); updateCounts(); }, 150);
  });

  card.appendChild(span);
  card.appendChild(del);

  attachCardEvents(card);
  return card;
}

// ===== Drag events for a card =====
function attachCardEvents(card) {
  card.addEventListener('dragstart', () => {
    draggedCard = card;
    setTimeout(() => card.classList.add('dragging'), 0);
  });
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    draggedCard = null;
    updateCounts();
  });
}

// ===== Find where to insert dragged card based on mouse Y =====
function getDragAfterElement(list, y) {
  const cards = [...list.querySelectorAll('.card:not(.dragging)')];
  return cards.reduce((closest, card) => {
    const box = card.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset, element: card };
    }
    return closest;
  }, { offset: Number.NEGATIVE_INFINITY, element: null }).element;
}

// ===== Column drop-target events =====
document.querySelectorAll('.card-list').forEach(list => {
  const column = list.closest('.column');

  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    column.classList.add('drag-over');
    if (!draggedCard) return;
    const afterElement = getDragAfterElement(list, e.clientY);
    if (afterElement == null) {
      list.appendChild(draggedCard);
    } else {
      list.insertBefore(draggedCard, afterElement);
    }
  });

  list.addEventListener('dragleave', (e) => {
    if (!list.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  list.addEventListener('drop', () => {
    column.classList.remove('drag-over');
    if (draggedCard && list.id === 'done') {
      draggedCard.classList.add('celebrate');
      setTimeout(() => draggedCard.classList.remove('celebrate'), 600);
    }
  });
});

// ===== Add-task form toggling =====
document.querySelectorAll('.add-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    document.getElementById(`form-${target}`).classList.add('active');
    btn.style.display = 'none';
    document.getElementById(`form-${target}`).querySelector('textarea').focus();
  });
});

document.querySelectorAll('.add-cancel').forEach(btn => {
  btn.addEventListener('click', () => {
    const form = btn.closest('.add-form');
    form.classList.remove('active');
    form.querySelector('textarea').value = '';
    form.previousElementSibling.style.display = 'block';
  });
});

document.querySelectorAll('.add-confirm').forEach(btn => {
  btn.addEventListener('click', () => {
    const form = btn.closest('.add-form');
    const textarea = form.querySelector('textarea');
    const text = textarea.value.trim();
    if (!text) return;

    const listId = form.id.replace('form-', '');
    document.getElementById(listId).appendChild(createCard(text));

    textarea.value = '';
    form.classList.remove('active');
    form.previousElementSibling.style.display = 'block';
    updateCounts();
  });
});

// ===== Update the count badge on each column =====
function updateCounts() {
  ['todo', 'progress', 'done'].forEach(id => {
    const count = document.getElementById(id).children.length;
    document.getElementById(`count-${id}`).textContent = count;
  });
}

// ===== Load initial cards =====
Object.entries(initialData).forEach(([status, tasks]) => {
  const list = document.getElementById(status);
  tasks.forEach(text => list.appendChild(createCard(text)));
});
updateCounts();