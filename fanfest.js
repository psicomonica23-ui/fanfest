// Netlify Function: estado compartido de "Fan Fest Interactivo"
// Usa Netlify Blobs (incluido gratis en cualquier sitio de Netlify, sin cuentas externas).
const { getStore } = require('@netlify/blobs');

const STATE_KEY = 'state';
const DEFAULT_STATE = {
  round: 0,
  phase: 'waiting', // 'waiting' | 'voting'
  votes: { verdadero: 0, falso: 0 }
};

function store() {
  return getStore('fanfest');
}

async function readState() {
  try {
    const raw = await store().get(STATE_KEY, { type: 'json' });
    if (!raw) return { ...DEFAULT_STATE };
    return {
      round: raw.round ?? 0,
      phase: raw.phase === 'voting' ? 'voting' : 'waiting',
      votes: {
        verdadero: raw.votes?.verdadero ?? 0,
        falso: raw.votes?.falso ?? 0
      }
    };
  } catch (err) {
    console.error('Error leyendo estado:', err);
    return { ...DEFAULT_STATE };
  }
}

async function writeState(state) {
  await store().setJSON(STATE_KEY, state);
}

function json(body, statusCode = 200) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'GET') {
      const state = await readState();
      return json({ ok: true, state });
    }

    if (event.httpMethod !== 'POST') {
      return json({ ok: false, error: 'Método no permitido' }, 405);
    }

    let payload;
    try {
      payload = JSON.parse(event.body || '{}');
    } catch {
      return json({ ok: false, error: 'JSON inválido' }, 400);
    }

    const { action } = payload;
    const state = await readState();

    if (action === 'vote') {
      const { choice, previousChoice, round } = payload;
      if (choice !== 'verdadero' && choice !== 'falso') {
        return json({ ok: false, error: 'Voto inválido' }, 400);
      }
      if (state.phase !== 'voting') {
        return json({ ok: false, reason: 'not-voting', state });
      }
      if (round !== undefined && round !== state.round) {
        // la ronda cambió mientras votaban: no aplicar, devolver estado actual
        return json({ ok: false, reason: 'round-changed', state });
      }
      if (previousChoice && previousChoice !== choice) {
        state.votes[previousChoice] = Math.max(0, (state.votes[previousChoice] || 0) - 1);
      }
      if (previousChoice !== choice) {
        state.votes[choice] = (state.votes[choice] || 0) + 1;
      }
      await writeState(state);
      return json({ ok: true, state });
    }

    if (action === 'newRound') {
      state.round = (state.round || 0) + 1;
      state.phase = 'voting';
      state.votes = { verdadero: 0, falso: 0 };
      await writeState(state);
      return json({ ok: true, state });
    }

    if (action === 'resetAll') {
      const fresh = { round: 0, phase: 'waiting', votes: { verdadero: 0, falso: 0 } };
      await writeState(fresh);
      return json({ ok: true, state: fresh });
    }

    return json({ ok: false, error: 'Acción desconocida' }, 400);
  } catch (err) {
    console.error('Error en fanfest function:', err);
    return json({ ok: false, error: 'Error interno del servidor' }, 500);
  }
};
