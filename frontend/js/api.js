// API Client for WTD Backend

// Fecha local en formato "YYYY-MM-DD". OJO: nunca usar date.toISOString()
// para esto — toISOString() convierte a UTC primero, y en GMT-3 eso hace
// que después de las 21hs (24 - 3) el resultado ya sea el día siguiente.
function toLocalDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Para una feature con fecha de lanzamiento puntual ("quiero que esto
// salga el día X"): se puede pushear ya, con la UI/el botón/la sección
// ya escondida — isLive('YYYY-MM-DD') recién da true cuando la fecha
// real llega, sin que haga falta otro deploy ese día.
// Uso típico: `el.hidden = !isLive('2026-12-05');` al armar la página.
// (Esto es para una fecha puntual, una sola vez. Para algo que se repite
// todos los años — como la decoración de navidad — se compara mes/día,
// no una fecha absoluta; ver js/xmas.js.)
function isLive(dateStr) {
    return toLocalDateStr(new Date()) >= dateStr;
}

const IS_LOCAL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const PROD_API = 'https://wtd-app-production.up.railway.app/api';
// Permite apuntar el front local al backend de producción: localStorage.wtdApiBase = PROD_API
const API_BASE_URL = localStorage.getItem('wtdApiBase')
    || (IS_LOCAL ? 'http://localhost:8080/api' : PROD_API);

let currentUserId = null;
let currentUser = null;

// Get stored authentication
function loadAuth() {
    const stored = localStorage.getItem('wtdAuth');
    if (stored) {
        const auth = JSON.parse(stored);
        currentUserId = auth.userId;
        currentUser = auth.user;
        return true;
    }
    return false;
}

// Save authentication
function saveAuth(userId, user) {
    currentUserId = userId;
    currentUser = user;
    localStorage.setItem('wtdAuth', JSON.stringify({ userId, user }));
}

// Clear authentication
function clearAuth() {
    currentUserId = null;
    currentUser = null;
    localStorage.removeItem('wtdAuth');
}

// Get all users (for login/selection)
async function getUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`);
        if (!response.ok) throw new Error('Failed to fetch users');
        return await response.json();
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
}

// Get user by ID
async function getUserById(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch user');
        return await response.json();
    } catch (error) {
        console.error('Error fetching user:', error);
        return null;
    }
}

// Verifica la contraseña del perfil contra el backend. Devuelve el
// usuario si es correcta, o null si no (contraseña mala, usuario
// inexistente, o falla de red).
async function loginUser(userId, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Error logging in:', error);
        return null;
    }
}

// Cambia el nombre del perfil. Devuelve {ok:true, user} o {ok:false, error}.
async function updateUserProfile(userId, nombre) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre })
        });
        const data = await response.json();
        if (!response.ok) return { ok: false, error: data.error || 'No se pudo guardar' };
        return { ok: true, user: data };
    } catch (error) {
        console.error('Error updating profile:', error);
        return { ok: false, error: 'No se pudo conectar con el servidor' };
    }
}

// Cambia la contraseña del perfil (pide la actual). Devuelve {ok:true} o {ok:false, error}.
async function updateUserPassword(userId, currentPassword, newPassword) {
    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/password`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        const data = await response.json();
        if (!response.ok) return { ok: false, error: data.error || 'No se pudo guardar' };
        return { ok: true };
    } catch (error) {
        console.error('Error updating password:', error);
        return { ok: false, error: 'No se pudo conectar con el servidor' };
    }
}

// Get a single task by ID
async function getTaskById(taskId) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`);
        if (!response.ok) throw new Error('Failed to fetch task');
        return await response.json();
    } catch (error) {
        console.error('Error fetching task:', error);
        return null;
    }
}

// Get tasks for a date range
async function getTasksByDateRange(fromDate, toDate) {
    if (!currentUserId) {
        console.error('Not authenticated');
        return [];
    }

    const params = new URLSearchParams({
        userId: currentUserId,
        from: fromDate,
        to: toDate
    });

    try {
        const response = await fetch(`${API_BASE_URL}/tasks?${params}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        return await response.json();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
}

// Get tasks for a specific date
async function getTasksByDate(date) {
    if (!currentUserId) {
        console.error('Not authenticated');
        return [];
    }

    const params = new URLSearchParams({
        userId: currentUserId,
        date: date
    });

    try {
        const response = await fetch(`${API_BASE_URL}/tasks?${params}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        return await response.json();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
}

// Get all tasks for current user
async function getAllTasks() {
    if (!currentUserId) {
        console.error('Not authenticated');
        return [];
    }

    const params = new URLSearchParams({
        userId: currentUserId
    });

    try {
        const response = await fetch(`${API_BASE_URL}/tasks?${params}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        return await response.json();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return [];
    }
}

// Create a new task
async function createTask(taskData) {
    if (!currentUserId) {
        console.error('Not authenticated');
        return null;
    }

    // Ensure createdBy is set to current user
    const task = {
        ...taskData,
        createdBy: { id: currentUserId }
    };

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(task)
        });

        if (!response.ok) throw new Error('Failed to create task');
        return await response.json();
    } catch (error) {
        console.error('Error creating task:', error);
        return null;
    }
}

// Update a task
async function updateTask(taskId, taskData) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });

        if (!response.ok) throw new Error('Failed to update task');
        return await response.json();
    } catch (error) {
        console.error('Error updating task:', error);
        return null;
    }
}

// Delete a task
async function deleteTask(taskId) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete task');
        return true;
    } catch (error) {
        console.error('Error deleting task:', error);
        return false;
    }
}

// Get categories (no auth required)
async function getCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        return await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

// Share task with user
async function shareTask(taskId, userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/share/${userId}`, {
            method: 'POST'
        });

        if (!response.ok) throw new Error('Failed to share task');
        return await response.json();
    } catch (error) {
        console.error('Error sharing task:', error);
        return null;
    }
}

// Unshare task with user
async function unshareTask(taskId, userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/share/${userId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to unshare task');
        return await response.json();
    } catch (error) {
        console.error('Error unsharing task:', error);
        return null;
    }
}

// Get all watchlist items
async function getWatchlist() {
    try {
        const response = await fetch(`${API_BASE_URL}/watchlist`);
        if (!response.ok) throw new Error('Failed to fetch watchlist');
        return await response.json();
    } catch (error) {
        console.error('Error fetching watchlist:', error);
        return [];
    }
}

// Create a watchlist item
async function createWatchlistItem(item) {
    try {
        const response = await fetch(`${API_BASE_URL}/watchlist`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!response.ok) throw new Error('Failed to create watchlist item');
        return await response.json();
    } catch (error) {
        console.error('Error creating watchlist item:', error);
        return null;
    }
}

// Update a watchlist item
async function updateWatchlistItem(id, item) {
    try {
        const response = await fetch(`${API_BASE_URL}/watchlist/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!response.ok) throw new Error('Failed to update watchlist item');
        return await response.json();
    } catch (error) {
        console.error('Error updating watchlist item:', error);
        return null;
    }
}

// Delete a watchlist item
async function deleteWatchlistItem(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/watchlist/${id}`, {
            method: 'DELETE'
        });
        return response.ok;
    } catch (error) {
        console.error('Error deleting watchlist item:', error);
        return false;
    }
}

// Initialize - load auth if available
loadAuth();
