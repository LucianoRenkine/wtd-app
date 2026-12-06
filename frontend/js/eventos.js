/* ── Eventos especiales: API + cálculo de fechas (compartido por Home, Calendario y la página Eventos) ──

   Un evento es { id, name, month (1-12), day, icon, note|null }. Como los
   cumpleaños, no se guarda ninguna fecha concreta: la de cada año se calcula
   acá, por eso "se renueva solo". Son fechas especiales (Navidad, Año Nuevo,
   Aniversario, o lo que sumen) aparte de las tareas/eventos del calendario
   normal. Necesita js/api.js (API_BASE_URL). */

const EventoApi = {
    url(id) { return `${API_BASE_URL}/eventos${id == null ? '' : '/' + id}`; },

    async list() {
        try {
            const r = await fetch(this.url());
            if (!r.ok) throw new Error('GET ' + r.status);
            return await r.json();
        } catch (e) {
            console.error('Error cargando eventos:', e);
            return null;
        }
    },
    async save(ev, id) {
        try {
            const r = await fetch(this.url(id), {
                method: id == null ? 'POST' : 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ev)
            });
            const body = await r.json().catch(() => ({}));
            return r.ok ? { ok: true, data: body } : { ok: false, error: body.error || 'No se pudo guardar' };
        } catch (e) {
            return { ok: false, error: 'No se pudo conectar con el servidor' };
        }
    },
    async remove(id) {
        try {
            const r = await fetch(this.url(id), { method: 'DELETE' });
            return r.ok || r.status === 404;
        } catch (e) { return false; }
    }
};

const EVENTO_MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function eventoDateIn(ev, year) { return new Date(year, ev.month - 1, ev.day, 12, 0, 0); }

function eventoToday() { const d = new Date(); d.setHours(12, 0, 0, 0); return d; }

/* Próxima vez que cae (hoy cuenta) y cuántos días faltan. */
function eventoNext(ev, from) {
    const base = from ? new Date(from) : eventoToday();
    base.setHours(12, 0, 0, 0);
    let d = eventoDateIn(ev, base.getFullYear());
    if (d < base) d = eventoDateIn(ev, base.getFullYear() + 1);
    return { date: d, days: Math.round((d - base) / 86400000) };
}

/* ¿Cae el día `dayStr` ("YYYY-MM-DD")? Sirve para dibujarlo en cualquier año. */
function eventoOnDay(ev, dayStr) {
    const d = new Date(dayStr + 'T12:00:00');
    return (ev.month - 1) === d.getMonth() && ev.day === d.getDate();
}

function eventoDaysText(days) {
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Mañana';
    if (days < 14) return `En ${days} días`;
    if (days < 60) return `En ${Math.round(days / 7)} semanas`;
    return `En ${Math.round(days / 30)} meses`;
}

/* Minúsculas y sin tildes, para buscar sin importar mayúsculas/tildes. */
function eventoNorm(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
