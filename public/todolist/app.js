/**
 * Todolist App — app.js
 *
 * Arsitektur: MVC-like unidirectional data flow (vanilla JS, no framework)
 * Data flow: User Action → Event Handler → Validator → State Mutation → saveToStorage() + render()
 *
 * Seluruh kode dibungkus dalam IIFE untuk menghindari global namespace pollution.
 * Conditional module.exports di akhir file memungkinkan fungsi-fungsi diuji dengan Jest (Node.js/jsdom).
 */

(function () {

  // ============================================================
  // SECTION 1: CONSTANTS
  // ============================================================

  /** Key yang digunakan untuk menyimpan dan membaca Task[] dari localStorage. */
  const STORAGE_KEY = 'todolist-app-tasks';

  /** Panjang maksimum karakter yang diizinkan untuk deskripsi task. */
  const MAX_DESCRIPTION_LENGTH = 500;

  /** Durasi (ms) notifikasi toast ditampilkan sebelum otomatis tersembunyi. */
  const NOTIFICATION_DURATION = 3000;


  // ============================================================
  // SECTION 2: APP STATE
  // ============================================================

  /**
   * Single source of truth untuk seluruh state aplikasi.
   *
   * @type {{ tasks: Task[], activeFilter: 'all'|'active'|'completed', editingId: string|null }}
   */
  const AppState = {
    tasks: [],
    activeFilter: 'all',
    editingId: null,
  };

  /** Handle untuk setTimeout notifikasi — digunakan agar tidak ada multiple timer aktif. */
  let notificationTimer;


  // ============================================================
  // SECTION 3: VALIDATOR
  // ============================================================

  /**
   * Memeriksa apakah deskripsi task valid:
   * - Bukan null/undefined
   * - Setelah trim(), panjang >= 1
   * - Panjang <= MAX_DESCRIPTION_LENGTH (500)
   *
   * @param {string} text
   * @returns {{ valid: boolean, error: string|null }}
   */
  function validateDescription(text) {
    if (typeof text !== 'string' || text.trim().length === 0) {
      return { valid: false, error: 'Deskripsi tidak boleh kosong.' };
    }
    if (text.length > MAX_DESCRIPTION_LENGTH) {
      return { valid: false, error: `Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.` };
    }
    return { valid: true, error: null };
  }

  /**
   * Memeriksa apakah string adalah tanggal valid format YYYY-MM-DD.
   * Menerima null / empty string sebagai "tidak ada deadline" (valid).
   * Menolak string yang bukan null/kosong tapi bukan tanggal valid.
   *
   * @param {string|null} dateStr
   * @returns {boolean}
   */
  function isValidDate(dateStr) {
    if (dateStr === null || dateStr === '') return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const [year, month, day] = dateStr.split('-').map(Number);
    // Validasi kalender tanpa bergantung timezone: gunakan konstruktor Date lokal
    const d = new Date(year, month - 1, day);
    return (
      d.getFullYear() === year &&
      d.getMonth() === month - 1 &&
      d.getDate() === day
    );
  }


  // ============================================================
  // SECTION 4: STORAGE
  // ============================================================

  /**
   * Menghasilkan ID unik berbasis timestamp + random suffix.
   * @returns {string} e.g., "1700000001000-a3f9"
   */
  function generateId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  }

  /**
   * Memeriksa apakah sebuah objek memiliki shape Task yang valid.
   * Digunakan saat memuat data dari localStorage untuk memfilter data korup.
   *
   * @param {*} obj
   * @returns {boolean}
   */
  function isValidTaskShape(obj) {
    return (
      obj !== null &&
      typeof obj === 'object' &&
      typeof obj.id === 'string' &&
      typeof obj.description === 'string' &&
      typeof obj.completed === 'boolean' &&
      (obj.deadline === null || typeof obj.deadline === 'string') &&
      typeof obj.createdAt === 'number'
    );
  }

  /**
   * Menyimpan array tasks ke localStorage.
   * Gagal secara diam-diam (silent fail) jika storage tidak tersedia,
   * kecuali QuotaExceededError yang ditampilkan sebagai notifikasi.
   *
   * @param {Task[]} tasks
   * @returns {void}
   */
  function saveToStorage(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        showNotification('Penyimpanan penuh. Perubahan tidak tersimpan.', 'error');
      }
    }
  }

  /**
   * Membaca dan mem-parse Task[] dari localStorage.
   * Mengembalikan array kosong jika data tidak ada, tidak valid, atau tidak bisa di-parse.
   *
   * @returns {Task[]}
   */
  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isValidTaskShape);
    } catch {
      return [];
    }
  }


  // ============================================================
  // SECTION 5: TASK OPERATIONS
  // ============================================================

  /**
   * Menampilkan pesan error inline di bawah form input.
   * @param {string} message
   */
  function showFieldError(fieldId, message) {
    const errEl = document.querySelector('.error-message');
    if (errEl) {
      errEl.textContent = message;
      errEl.removeAttribute('hidden');
    }
  }

  /**
   * Menghapus pesan error inline.
   */
  function clearFieldError() {
    const errEl = document.querySelector('.error-message');
    if (errEl) {
      errEl.textContent = '';
      errEl.setAttribute('hidden', '');
    }
  }

  /**
   * Membuat objek Task baru dengan ID unik dan timestamp saat ini.
   *
   * @param {string}      description  - Deskripsi tugas (sudah divalidasi)
   * @param {string|null} deadline     - "YYYY-MM-DD" atau null
   * @returns {Task}
   */
  function createTask(description, deadline = null) {
    return {
      id:          generateId(),
      description: description.trim(),
      completed:   false,
      deadline:    deadline || null,
      createdAt:   Date.now(),
    };
  }

  /**
   * Menambahkan task baru ke AppState.tasks.
   * Validasi deskripsi dan deadline dilakukan sebelum mutasi.
   * Memanggil saveToStorage() dan render() setelah sukses.
   *
   * @param {string}      description
   * @param {string|null} deadline
   * @returns {void}
   */
  function addTask(description, deadline) {
    const descValidation = validateDescription(description);
    if (!descValidation.valid) {
      showFieldError('input-task', descValidation.error);
      return;
    }

    if (!isValidDate(deadline)) {
      showFieldError('input-deadline', 'Format tanggal tidak valid. Gunakan YYYY-MM-DD.');
      return;
    }

    clearFieldError();

    const task = createTask(description, deadline);
    AppState.tasks.push(task);
    saveToStorage(AppState.tasks);
    render();
  }

  /**
   * Menghapus task berdasarkan ID.
   * Tidak melakukan apa-apa jika ID tidak ditemukan.
   * Memanggil saveToStorage() dan render() setelah sukses.
   *
   * @param {string} id
   * @returns {void}
   */
  function deleteTask(id) {
    AppState.tasks = AppState.tasks.filter(task => task.id !== id);
    saveToStorage(AppState.tasks);
    render();
  }

  /**
   * Membalik status completed sebuah task.
   * Memanggil saveToStorage() dan render() setelah perubahan.
   *
   * @param {string} id
   * @returns {void}
   */
  function toggleTask(id) {
    const task = AppState.tasks.find(task => task.id === id);
    if (task) {
      task.completed = !task.completed;
      saveToStorage(AppState.tasks);
      render();
    }
  }

  /**
   * Memperbarui deskripsi dan/atau deadline sebuah task.
   * Validasi dilakukan sebelum mutasi.
   * Memanggil saveToStorage() dan render() setelah sukses.
   *
   * @param {string}      id
   * @param {string}      description  - Deskripsi baru
   * @param {string|null} deadline     - Deadline baru atau null untuk menghapus
   * @returns {{ success: boolean, error: string|null }}
   */
  function updateTask(id, description, deadline) {
    const descValidation = validateDescription(description);
    if (!descValidation.valid) {
      return { success: false, error: descValidation.error };
    }

    if (!isValidDate(deadline)) {
      return { success: false, error: 'Format tanggal tidak valid. Gunakan YYYY-MM-DD.' };
    }

    const task = AppState.tasks.find(task => task.id === id);
    if (task) {
      task.description = description.trim();
      task.deadline    = deadline || null;
      saveToStorage(AppState.tasks);
      render();
    }

    return { success: true, error: null };
  }

  /**
   * Menghapus semua task dengan completed === true dari AppState.tasks.
   * Memanggil saveToStorage() dan render() setelah penghapusan.
   *
   * @returns {void}
   */
  function clearCompleted() {
    AppState.tasks = AppState.tasks.filter(task => task.completed === false);
    saveToStorage(AppState.tasks);
    render();
  }


  // ============================================================
  // SECTION 6: SORT & FILTER
  // ============================================================

  /**
   * Mengurutkan array tasks sesuai aturan tampilan:
   *   1. Tasks dengan deadline (non-null) sebelum tasks tanpa deadline.
   *   2. Di antara tasks dengan deadline: ascending by deadline string (YYYY-MM-DD lex order = chronological).
   *   3. Jika deadline sama: descending by createdAt (newest first).
   *   4. Di antara tasks tanpa deadline: descending by createdAt (newest first).
   *
   * Fungsi ini TIDAK mengubah array input (immutable — menggunakan [...tasks].sort()).
   *
   * @param {Task[]} tasks
   * @returns {Task[]}
   */
  function sortTasks(tasks) {
    return [...tasks].sort((a, b) => {
      const aHasDeadline = a.deadline !== null;
      const bHasDeadline = b.deadline !== null;

      // Rule 1: tasks dengan deadline lebih dulu
      if (aHasDeadline && !bHasDeadline) return -1;
      if (!aHasDeadline && bHasDeadline) return 1;

      // Rule 2 & 3: keduanya punya deadline
      if (aHasDeadline && bHasDeadline) {
        if (a.deadline < b.deadline) return -1;
        if (a.deadline > b.deadline) return 1;
        // Rule 3: same deadline → descending createdAt
        return b.createdAt - a.createdAt;
      }

      // Rule 4: keduanya tidak punya deadline → descending createdAt
      return b.createdAt - a.createdAt;
    });
  }

  /**
   * Mengembalikan subset tasks berdasarkan filter aktif.
   * Tidak mengubah urutan — sorting dilakukan terpisah via sortTasks().
   *
   * @param {Task[]}                           tasks
   * @param {'all'|'active'|'completed'}       filter
   * @returns {Task[]}
   */
  function filterTasks(tasks, filter) {
    switch (filter) {
      case 'active':    return tasks.filter(t => !t.completed);
      case 'completed': return tasks.filter(t => t.completed);
      case 'all':
      default:          return tasks;
    }
  }


  // ============================================================
  // SECTION 7 (HELPERS): getTodayString & formatDeadline
  // ============================================================

  /**
   * Menghasilkan string tanggal hari ini dalam format "YYYY-MM-DD" (waktu lokal).
   * @returns {string}
   */
  function getTodayString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day   = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Memformat string tanggal "YYYY-MM-DD" ke format mudah dibaca dalam Bahasa Indonesia.
   * Contoh: "2025-12-31" → "31 Des 2025"
   *
   * @param {string} dateStr - "YYYY-MM-DD"
   * @returns {string}
   */
  function formatDeadline(dateStr) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('id-ID', {
      day:   'numeric',
      month: 'short',
      year:  'numeric',
    });
  }


  // ============================================================
  // SECTION 7: RENDERER
  // ============================================================

  /**
   * Membuat elemen badge deadline untuk sebuah task.
   * Menerapkan class CSS berdasarkan status overdue/due-today.
   *
   * Status overdue:   task belum selesai DAN deadline < today (string compare)
   * Status due-today: task belum selesai DAN deadline === today (string compare)
   *
   * @param {Task}   task
   * @param {string} today  - Format "YYYY-MM-DD", hasil dari getTodayString()
   * @returns {HTMLElement}
   */
  function renderDeadlineBadge(task, today) {
    const badge = document.createElement('span');
    badge.classList.add('task-deadline');

    if (task.deadline === null) {
      badge.textContent = 'Tanpa deadline';
      badge.classList.add('task-deadline--none');
      return badge;
    }

    badge.textContent = formatDeadline(task.deadline);

    if (!task.completed) {
      if (task.deadline < today) {
        badge.classList.add('deadline--overdue');
      } else if (task.deadline === today) {
        badge.classList.add('deadline--due-today');
      }
    }

    return badge;
  }

  /**
   * Membuat elemen .empty-state untuk ditampilkan saat tidak ada task.
   * @returns {HTMLElement}
   */
  function renderEmptyState() {
    const el = document.createElement('div');
    el.classList.add('empty-state');
    el.innerHTML = '<p>Belum ada tugas. Tambahkan tugas baru di atas!</p>';
    return el;
  }

  /**
   * Membuat elemen <li> untuk satu task, dalam mode tampil atau mode edit.
   *
   * Mode edit aktif jika AppState.editingId === task.id.
   * Semua tombol menggunakan data-action dan data-id untuk event delegation.
   *
   * @param {Task} task
   * @returns {HTMLElement}
   */
  function renderTaskItem(task) {
    const today = getTodayString();

    const li = document.createElement('li');
    li.classList.add('task-item');
    li.setAttribute('data-id', task.id);

    if (task.completed) {
      li.classList.add('task-item--completed');
    }

    if (AppState.editingId === task.id) {
      // ── Edit mode ──
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.classList.add('task-item__edit-input');
      editInput.value = task.description;
      editInput.setAttribute('aria-label', 'Edit deskripsi tugas');
      editInput.maxLength = 500;

      const deadlinePicker = document.createElement('input');
      deadlinePicker.type = 'date';
      deadlinePicker.classList.add('task-item__edit-deadline');
      deadlinePicker.value = task.deadline || '';
      deadlinePicker.setAttribute('aria-label', 'Edit tanggal deadline');

      const errorMsg = document.createElement('p');
      errorMsg.classList.add('error-message', 'task-item__edit-error');
      errorMsg.setAttribute('hidden', '');
      errorMsg.setAttribute('role', 'alert');
      errorMsg.setAttribute('aria-live', 'polite');

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.classList.add('task-item__btn', 'task-item__btn--save');
      saveBtn.textContent = 'Simpan';
      saveBtn.setAttribute('data-action', 'edit-save');
      saveBtn.setAttribute('data-id', task.id);

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.classList.add('task-item__btn', 'task-item__btn--cancel');
      cancelBtn.textContent = 'Batal';
      cancelBtn.setAttribute('data-action', 'edit-cancel');
      cancelBtn.setAttribute('data-id', task.id);

      const actions = document.createElement('div');
      actions.classList.add('task-item__edit-actions');
      actions.appendChild(saveBtn);
      actions.appendChild(cancelBtn);

      li.appendChild(editInput);
      li.appendChild(deadlinePicker);
      li.appendChild(errorMsg);
      li.appendChild(actions);
    } else {
      // ── Display mode ──
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.classList.add('task-item__checkbox');
      checkbox.checked = task.completed;
      checkbox.setAttribute('aria-label', `Tandai selesai: ${task.description}`);
      checkbox.setAttribute('data-action', 'toggle');
      checkbox.setAttribute('data-id', task.id);

      const description = document.createElement('span');
      description.classList.add('task-item__description');
      description.textContent = task.description;

      const deadlineBadge = renderDeadlineBadge(task, today);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.classList.add('task-item__btn', 'task-item__btn--edit');
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', `Edit tugas: ${task.description}`);
      editBtn.setAttribute('data-action', 'edit-start');
      editBtn.setAttribute('data-id', task.id);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.classList.add('task-item__btn', 'task-item__btn--delete');
      deleteBtn.textContent = 'Hapus';
      deleteBtn.setAttribute('aria-label', `Hapus tugas: ${task.description}`);
      deleteBtn.setAttribute('data-action', 'delete');
      deleteBtn.setAttribute('data-id', task.id);

      const content = document.createElement('div');
      content.classList.add('task-item__content');
      content.appendChild(description);
      content.appendChild(deadlineBadge);

      const actions = document.createElement('div');
      actions.classList.add('task-item__actions');
      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      li.appendChild(checkbox);
      li.appendChild(content);
      li.appendChild(actions);
    }

    return li;
  }

  /**
   * Merender seluruh daftar task ke #task-list.
   * Mengelola visibilitas .empty-state:
   *   - tampilkan #empty-state jika tasks kosong
   *   - sembunyikan jika ada task
   *
   * @param {Task[]} tasks  - Array task yang sudah difilter dan diurutkan
   * @param {string} today  - Format "YYYY-MM-DD"
   * @returns {void}
   */
  function renderTaskList(tasks, today) {
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');

    // Kosongkan list
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      if (emptyState) emptyState.removeAttribute('hidden');
    } else {
      if (emptyState) emptyState.setAttribute('hidden', '');
      tasks.forEach(task => {
        taskList.appendChild(renderTaskItem(task));
      });
    }
  }

  /**
   * Memperbarui teks .task-counter dengan jumlah task belum selesai.
   * Format: "X tugas belum selesai"
   *
   * @param {Task[]} tasks
   * @returns {void}
   */
  function renderCounter(tasks) {
    const counter = document.querySelector('.task-counter');
    if (!counter) return;
    const count = tasks.filter(t => !t.completed).length;
    counter.textContent = `${count} tugas belum selesai`;
  }

  /**
   * Memperbarui tampilan tombol filter dengan menandai tombol yang aktif.
   * Menambah class filter-btn--active ke tombol yang sesuai activeFilter,
   * dan menghapusnya dari tombol lainnya.
   *
   * @param {'all'|'active'|'completed'} activeFilter
   * @returns {void}
   */
  function renderFilters(activeFilter) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      if (btn.getAttribute('data-filter') === activeFilter) {
        btn.classList.add('filter-btn--active');
        btn.setAttribute('aria-pressed', 'true');
      } else {
        btn.classList.remove('filter-btn--active');
        btn.setAttribute('aria-pressed', 'false');
      }
    });
  }

  /**
   * Mengatur status disabled/enabled tombol "Hapus Selesai".
   * Disabled jika tidak ada task yang selesai, enabled jika ada.
   *
   * @param {Task[]} tasks
   * @returns {void}
   */
  function renderClearButton(tasks) {
    const btn = document.getElementById('btn-clear-completed');
    if (!btn) return;
    const hasCompleted = tasks.filter(t => t.completed).length > 0;
    btn.disabled = !hasCompleted;
  }

  /**
   * Fungsi render utama (orchestrator).
   * Membaca AppState, menghitung derived state, lalu memanggil semua sub-render.
   * Bersifat pure — hanya membaca state, tidak mengubahnya.
   *
   * @returns {void}
   */
  function render() {
    const today = getTodayString();
    const sorted = sortTasks(AppState.tasks);
    const displayed = filterTasks(sorted, AppState.activeFilter);

    renderTaskList(displayed, today);
    renderCounter(AppState.tasks);
    renderFilters(AppState.activeFilter);
    renderClearButton(AppState.tasks);
  }


  // ============================================================
  // SECTION 8: NOTIFICATION
  // ============================================================

  /**
   * Menampilkan notifikasi toast kepada pengguna.
   * Menghapus timer sebelumnya agar tidak ada multiple timer aktif.
   * Notifikasi otomatis tersembunyi setelah NOTIFICATION_DURATION ms.
   *
   * @param {string} message  - Pesan yang ditampilkan di notifikasi
   * @param {string} [type='success']  - Tipe notifikasi: 'success' | 'error'
   * @returns {void}
   */
  function showNotification(message, type = 'success') {
    const el = document.querySelector('.notification');
    if (!el) return;
    clearTimeout(notificationTimer);
    el.textContent = message;
    el.className = `notification notification--${type} notification--visible`;
    notificationTimer = setTimeout(() => {
      el.classList.remove('notification--visible');
    }, NOTIFICATION_DURATION);
  }


  // ============================================================
  // SECTION 9: EVENT HANDLERS
  // ============================================================

  /**
   * Menangani aksi tambah task dari form.
   * Memvalidasi input, menampilkan inline error jika gagal,
   * atau memanggil addTask() dan memberi notifikasi jika sukses.
   *
   * @param {Event} [e] - Submit event (optional)
   * @returns {void}
   */
  function handleAddTask(e) {
    if (e) e.preventDefault();

    const descInput = document.getElementById('input-task');
    const deadlineInput = document.getElementById('input-deadline');
    const desc = descInput ? descInput.value : '';
    const deadline = (deadlineInput && deadlineInput.value) ? deadlineInput.value : null;

    // Validate description
    const descValidation = validateDescription(desc);
    if (!descValidation.valid) {
      showFieldError('input-task', descValidation.error);
      if (descInput) descInput.focus();
      return;
    }

    // Validate deadline
    if (!isValidDate(deadline)) {
      showFieldError('input-deadline', 'Format tanggal tidak valid. Gunakan YYYY-MM-DD.');
      if (deadlineInput) deadlineInput.focus();
      return;
    }

    // All valid — clear error, add task, reset inputs
    clearFieldError();
    addTask(desc, deadline);

    if (descInput) descInput.value = '';
    if (deadlineInput) deadlineInput.value = '';
    if (descInput) descInput.focus();

    showNotification('Tugas berhasil ditambahkan', 'success');
  }

  /**
   * Menangani aksi toggle status selesai/belum selesai sebuah task.
   *
   * @param {string} id - ID task yang akan di-toggle
   * @returns {void}
   */
  function handleToggle(id) {
    toggleTask(id);
  }

  /**
   * Menangani aksi hapus sebuah task, lalu menampilkan notifikasi.
   *
   * @param {string} id - ID task yang akan dihapus
   * @returns {void}
   */
  function handleDelete(id) {
    deleteTask(id);
    showNotification('Tugas berhasil dihapus', 'success');
  }

  /**
   * Memulai mode edit untuk sebuah task.
   * Menyimpan ID ke AppState.editingId, merender ulang, lalu fokus ke input edit.
   *
   * @param {string} id - ID task yang akan diedit
   * @returns {void}
   */
  function handleEditStart(id) {
    AppState.editingId = id;
    render();
    // Fokus ke edit input yang baru saja dirender
    const editInput = document.querySelector(`[data-id="${id}"].task-item .task-item__edit-input`);
    if (editInput) editInput.focus();
  }

  /**
   * Menyimpan hasil edit sebuah task.
   * Jika sukses: reset editingId dan tampilkan notifikasi.
   * Jika gagal: tampilkan inline error pada form edit task item.
   *
   * @param {string}      id           - ID task yang sedang diedit
   * @param {string}      newDesc      - Deskripsi baru
   * @param {string|null} newDeadline  - Deadline baru atau null
   * @returns {void}
   */
  function handleEditSave(id, newDesc, newDeadline) {
    const result = updateTask(id, newDesc, newDeadline);

    if (result.success) {
      AppState.editingId = null;
      showNotification('Tugas berhasil diperbarui', 'success');
    } else {
      // Tampilkan error pada .task-item__edit-error di item yang bersangkutan
      const taskItem = document.querySelector(`.task-item[data-id="${id}"]`);
      if (taskItem) {
        const errorEl = taskItem.querySelector('.task-item__edit-error');
        if (errorEl) {
          errorEl.textContent = result.error;
          errorEl.removeAttribute('hidden');
        }
      }
    }
  }

  /**
   * Membatalkan mode edit, reset editingId, dan render ulang.
   *
   * @param {string} id - ID task yang sedang diedit (untuk konsistensi signature)
   * @returns {void}
   */
  function handleEditCancel(id) {
    AppState.editingId = null;
    render();
  }

  /**
   * Mengubah filter aktif dan render ulang daftar task.
   *
   * @param {'all'|'active'|'completed'} filter
   * @returns {void}
   */
  function handleFilterChange(filter) {
    AppState.activeFilter = filter;
    render();
  }

  /**
   * Menghapus semua task yang sudah selesai (completed).
   *
   * @returns {void}
   */
  function handleClearCompleted() {
    clearCompleted();
  }

  /**
   * Memasang semua event listener pada elemen DOM.
   * Dipanggil saat DOMContentLoaded.
   *
   * @returns {void}
   */
  function attachEventListeners() {
    // ── Tambah task: tombol + Enter di #input-task ──
    const btnAdd = document.getElementById('btn-add-task');
    if (btnAdd) {
      btnAdd.addEventListener('click', handleAddTask);
    }

    const inputTask = document.getElementById('input-task');
    if (inputTask) {
      inputTask.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          handleAddTask(e);
        }
      });
      // Hapus error saat pengguna mulai mengetik
      inputTask.addEventListener('input', function () {
        clearFieldError();
      });
    }

    const inputDeadline = document.getElementById('input-deadline');
    if (inputDeadline) {
      inputDeadline.addEventListener('input', function () {
        clearFieldError();
      });
    }

    // ── Filter buttons ──
    const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleFilterChange(btn.getAttribute('data-filter'));
      });
    });

    // ── Hapus Selesai button ──
    const btnClear = document.getElementById('btn-clear-completed');
    if (btnClear) {
      btnClear.addEventListener('click', handleClearCompleted);
    }

    // ── Task list: event delegation untuk click actions ──
    const taskList = document.getElementById('task-list');
    if (taskList) {
      taskList.addEventListener('click', function (e) {
        const target = e.target;
        const action = target.getAttribute('data-action');
        const id = target.getAttribute('data-id');

        if (!action || !id) return;

        switch (action) {
          case 'toggle':
            handleToggle(id);
            break;

          case 'delete':
            handleDelete(id);
            break;

          case 'edit-start':
            handleEditStart(id);
            break;

          case 'edit-save': {
            // Cari .task-item induk untuk mengambil nilai input edit
            const taskItem = target.closest('.task-item[data-id]');
            if (taskItem) {
              const editInput = taskItem.querySelector('.task-item__edit-input');
              const editDeadline = taskItem.querySelector('.task-item__edit-deadline');
              const newDesc = editInput ? editInput.value : '';
              const newDeadline = (editDeadline && editDeadline.value) ? editDeadline.value : null;
              handleEditSave(id, newDesc, newDeadline);
            }
            break;
          }

          case 'edit-cancel':
            handleEditCancel(id);
            break;

          default:
            break;
        }
      });

      // ── Keyboard: Enter = simpan, Escape = batal (dalam edit mode) ──
      taskList.addEventListener('keydown', function (e) {
        if (AppState.editingId === null) return;

        if (e.key === 'Enter') {
          const taskItem = document.querySelector(`.task-item[data-id="${AppState.editingId}"]`);
          if (taskItem) {
            const editInput = taskItem.querySelector('.task-item__edit-input');
            const editDeadline = taskItem.querySelector('.task-item__edit-deadline');
            const newDesc = editInput ? editInput.value : '';
            const newDeadline = (editDeadline && editDeadline.value) ? editDeadline.value : null;
            handleEditSave(AppState.editingId, newDesc, newDeadline);
          }
        } else if (e.key === 'Escape') {
          handleEditCancel(AppState.editingId);
        }
      });
    }
  }


  // ============================================================
  // BOOTSTRAP / INITIALIZATION
  // ============================================================

  document.addEventListener('DOMContentLoaded', function () {
    AppState.tasks = loadFromStorage();
    AppState.activeFilter = 'all';
    AppState.editingId = null;
    attachEventListeners();
    render();
  });


  // ============================================================
  // CONDITIONAL EXPORT (untuk Jest / Node.js testing environment)
  // Ditempatkan di dalam IIFE agar semua fungsi berada dalam scope.
  // ============================================================
  if (typeof module !== 'undefined') {
    module.exports = {
      validateDescription, isValidDate, isValidTaskShape,
      generateId, createTask, addTask, deleteTask, toggleTask, updateTask,
      clearCompleted, sortTasks, filterTasks, loadFromStorage, saveToStorage,
      AppState, STORAGE_KEY, MAX_DESCRIPTION_LENGTH, NOTIFICATION_DURATION,
      showNotification, render, renderDeadlineBadge, getTodayString, formatDeadline,
      handleAddTask, handleToggle, handleDelete, handleEditStart, handleEditSave,
      handleEditCancel, handleFilterChange, handleClearCompleted,
    };
  }

})();
