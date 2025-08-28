let currentInput = '';

function append(value) {
  // המרה מהסימנים הוויזואליים לסימנים של JS
  if (value === '×') value = '*';
  if (value === '÷') value = '/';
  if (value === '−') value = '-';

  currentInput += value;
  updateDisplay(currentInput);
}

function clearDisplay() {
  currentInput = '';
  updateDisplay('0');
}

function calculate() {
  try {
    const sanitized = currentInput.replace(/\s+/g, '');
    // חלוקה ב-0 -> Error
    if (/\/0+(?:\.0+)?(?!\d)/.test(sanitized)) {
      updateDisplay('Error');
      currentInput = '';
      return;
    }
    const result = eval(sanitized);
    updateDisplay(`${currentInput} = ${result}`);
    currentInput = String(result);
  } catch {
    updateDisplay('שגיאה');
    currentInput = '';
  }
}

function updateDisplay(content) {
  const mini = document.getElementById('mini');
  const big  = document.getElementById('big');
  if (mini && big) {
    const parts = content.split('=');
    mini.textContent = parts[0] || '‎';
    big.textContent  = parts[1] ? parts[1].trim() : (parts[0] || '0');
  } else {
    const single = document.getElementById('display');
    if (single) single.textContent = content;
  }
}

/* ===== חיבורים ל-HTML ===== */
document.addEventListener('DOMContentLoaded', () => {
  updateDisplay('0');

  // כל הכפתורים בגריד
  const pad = document.querySelector('.pad');
  if (pad) {
    pad.addEventListener('click', (e) => {
      const btn = e.target.closest('button.k');
      if (!btn) return;
      const k = btn.dataset.key;
      if (!k) return;

      if (k === 'C') return clearDisplay();
      if (k === '=') return calculate();
      if (k === '+/−') return toggleSign();
      if (k === '%') return percentify();
      append(k);
    });
  }

  // כפתור "=" הצף
  const eqFloat = document.querySelector('.eq-floating');
  if (eqFloat) eqFloat.addEventListener('click', calculate);

  // תמיכה בסיסית במקלדת
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Enter' || k === '=') { e.preventDefault(); calculate(); }
    else if (k === 'Escape') clearDisplay();
    else if (/^[0-9]$/.test(k) || k === '.') append(k);
    else if (['+','-','*','/'].includes(k)) append(k);
    else if (k === 'Backspace') {
      currentInput = currentInput.slice(0, -1);
      updateDisplay(currentInput || '0');
    }
  });
});

/* אופציונלי: תמיכה ב +/− ו-% כדי שהכפתורים לא “מתים” */
function toggleSign() {
  if (!currentInput) { currentInput = '-'; updateDisplay(currentInput); return; }
  const m = currentInput.match(/(-?\d*\.?\d+)(?!.*\d)/);
  if (!m) return;
  const start = m.index, end = start + m[1].length;
  const rep = m[1].startsWith('-') ? m[1].slice(1) : '-' + m[1];
  currentInput = currentInput.slice(0, start) + rep + currentInput.slice(end);
  updateDisplay(currentInput);
}

function percentify() {
  const m = currentInput.match(/(-?\d*\.?\d+)(?!.*\d)/);
  if (!m) return;
  const start = m.index, end = start + m[1].length;
  const rep = String(parseFloat(m[1]) / 100);
  currentInput = currentInput.slice(0, start) + rep + currentInput.slice(end);
  updateDisplay(currentInput);
}
