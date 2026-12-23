/* WordGuess Arena - UI */
(function () {
  'use strict';
  var WG = window.WordGuess;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- storage helpers ---------- */
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    save('wg_theme', t);
    var btn = $('#themeToggle');
    if (btn) btn.textContent = t === 'light' ? '🌙 Dark' : '☀️ Light';
  }
  applyTheme(load('wg_theme', 'dark'));
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(load('wg_theme', 'dark'));
    var btn = $('#themeToggle');
    if (btn) btn.addEventListener('click', function () {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
    var navBtn = $('#navToggle');
    if (navBtn) navBtn.addEventListener('click', function () {
      var nav = $('#mainNav');
      var open = nav.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    initAds();
    initDialogs();
    var board = $('#board');
    if (board) initGame();
    if ($('#wordCheckForm')) initWordCheck();
  });

  /* ---------- ads (Adsterra only, disabled by default) ---------- */
  function injectAd(el, code) {
    if (!code) { el.style.display = 'none'; return; }
    var label = document.createElement('div');
    label.className = 'ad-label'; label.textContent = 'Advertisement';
    el.appendChild(label);
    var tmp = document.createElement('div');
    tmp.innerHTML = code;
    Array.prototype.slice.call(tmp.childNodes).forEach(function (node) {
      if (node.tagName === 'SCRIPT') {
        var s = document.createElement('script');
        Array.prototype.slice.call(node.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); });
        s.textContent = node.textContent;
        el.appendChild(s);
      } else {
        el.appendChild(node);
      }
    });
  }
  function initAds() {
    var cfg = window.WG_ADS || { enabled: false, placements: {} };
    $$('.ad-slot').forEach(function (el) {
      if (!cfg.enabled) { el.style.display = 'none'; return; }
      injectAd(el, cfg.placements[el.getAttribute('data-ad')] || '');
    });
    if (cfg.enabled && cfg.placements.socialBar) {
      var holder = document.createElement('div');
      document.body.appendChild(holder);
      injectAd(holder, cfg.placements.socialBar);
      var lbl = holder.querySelector('.ad-label'); if (lbl) lbl.remove();
    }
  }

  /* ---------- dialogs: stats / settings ---------- */
  function openDialog(id) {
    var d = document.getElementById(id);
    if (!d) return;
    if (id === 'statsDialog') renderStats();
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
  }
  function initDialogs() {
    $$('[data-open-dialog]').forEach(function (b) {
      b.addEventListener('click', function () { openDialog(b.getAttribute('data-open-dialog')); });
    });
    $$('dialog .dialog-close').forEach(function (b) {
      b.addEventListener('click', function () { b.closest('dialog').close(); });
    });
    var reset = $('#resetStats');
    if (reset) reset.addEventListener('click', function () {
      if (window.confirm('Reset all WordGuess Arena statistics? This cannot be undone.')) {
        save('wg_stats', WG.emptyStats());
        renderStats();
        toast('Statistics reset.');
      }
    });
    var shareBtn = $('#shareGame');
    if (shareBtn) shareBtn.addEventListener('click', function () {
      shareOrCopy('WordGuess Arena — free daily word guessing game\nhttps://huain12.github.io/wordguess/');
    });
  }
  function getStats() { return load('wg_stats', WG.emptyStats()); }
  function renderStats() {
    var s = getStats();
    var el = $('#statsBody');
    if (!el) return;
    var dist = '';
    var max = 1;
    Object.keys(s.distribution).forEach(function (k) { if (s.distribution[k] > max) max = s.distribution[k]; });
    for (var i = 1; i <= 7; i++) {
      var n = s.distribution[i] || 0;
      dist += '<div class="dist-row"><span>' + i + '</span><div class="dist-bar" style="width:' +
        Math.max(8, Math.round(n / max * 100)) + '%">' + n + '</div></div>';
    }
    var modes = Object.keys(s.modes).map(function (m) {
      return '<li>' + m + ': ' + s.modes[m].won + '/' + s.modes[m].played + ' won</li>';
    }).join('') || '<li>No games yet.</li>';
    var dailyDates = Object.keys(s.daily).sort().slice(-7).reverse();
    var daily = dailyDates.map(function (d) {
      var r = s.daily[d];
      return '<li>' + d + ': ' + (r.won ? 'won in ' + r.attempts : 'not solved') + '</li>';
    }).join('') || '<li>No daily results yet.</li>';
    el.innerHTML =
      '<div class="stat-grid">' +
      '<div><strong>' + s.played + '</strong><span>Played</span></div>' +
      '<div><strong>' + WG.winPercent(s) + '%</strong><span>Win %</span></div>' +
      '<div><strong>' + s.currentStreak + '</strong><span>Current streak</span></div>' +
      '<div><strong>' + s.bestStreak + '</strong><span>Best streak</span></div></div>' +
      '<h3>Guess distribution</h3>' + dist +
      '<h3>By mode</h3><ul>' + modes + '</ul>' +
      '<h3>Recent daily challenges</h3><ul>' + daily + '</ul>';
  }

  function toast(msg) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function shareOrCopy(text) {
    if (navigator.share) {
      navigator.share({ title: 'WordGuess Arena', text: text }).catch(function () { /* dismissed */ });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard.'); },
        function () { toast('Copy failed — select and copy manually.'); });
    } else {
      toast('Sharing is not supported in this browser.');
    }
  }

  /* ---------- word check tool (word-list page) ---------- */
  function initWordCheck() {
    var form = $('#wordCheckForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var word = ($('#wordCheckInput').value || '').trim().toLowerCase();
      var out = $('#wordCheckResult');
      if (!/^[a-z]{4,6}$/.test(word)) { out.textContent = 'Enter a 4, 5 or 6 letter word.'; return; }
      out.textContent = 'Checking…';
      fetch('../data/words-' + word.length + '.json')
        .then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); })
        .then(function (data) {
          var inGuesses = data.guesses.indexOf(word) !== -1;
          var inAnswers = data.answers.indexOf(word) !== -1;
          out.textContent = inGuesses
            ? '“' + word.toUpperCase() + '” is a valid guess' + (inAnswers ? ' and can be an answer.' : ' (not in the answer list).')
            : '“' + word.toUpperCase() + '” is not in our dictionary.';
        })
        .catch(function () { out.textContent = 'Dictionary failed to load. Check your connection and try again.'; });
    });
  }

  /* ---------- game ---------- */
  var MODES = {
    daily:     { label: 'Daily Challenge', len: 5, attempts: 6 },
    unlimited: { label: 'Unlimited Practice', len: 5, attempts: 6 },
    four:      { label: 'Four Letter Challenge', len: 4, attempts: 6 },
    six:       { label: 'Six Letter Challenge', len: 6, attempts: 7 },
    hard:      { label: 'Hard Mode', len: 5, attempts: 6, hard: true },
    timed:     { label: 'Timed Challenge', len: 5, attempts: 6, timed: 60 }
  };

  function initGame() {
    var modeKey = document.body.getAttribute('data-mode') || 'unlimited';
    var mode = MODES[modeKey] || MODES.unlimited;
    var base = document.body.getAttribute('data-base') || './';
    var boardEl = $('#board'), kbEl = $('#keyboard'), msgEl = $('#gameMessage');
    var state = null, dict = null, timerId = null, timeLeft = mode.timed || 0, timerRunning = false;

    boardEl.setAttribute('aria-label', mode.label + ' board, ' + mode.attempts + ' attempts, ' + mode.len + ' letters');

    function stateKey() {
      return 'wg_state_' + modeKey + (modeKey === 'daily' ? '_' + WG.utcDateString() : '');
    }
    function persist() { if (state) save(stateKey(), state); }

    function newAnswer() {
      var last = load('wg_last_answer_' + modeKey, null);
      var answer;
      do {
        answer = dict.answers[Math.floor(Math.random() * dict.answers.length)];
      } while (answer === last && dict.answers.length > 1);
      save('wg_last_answer_' + modeKey, answer);
      return answer;
    }

    function freshState() {
      var answer;
      if (modeKey === 'daily') {
        answer = dict.answers[WG.dailyIndex(WG.utcDateString(), dict.answers.length)];
      } else {
        answer = newAnswer();
      }
      return { answer: answer, guesses: [], current: '', status: 'playing', recorded: false, date: WG.utcDateString() };
    }

    function buildBoard() {
      boardEl.innerHTML = '';
      boardEl.style.setProperty('--cols', mode.len);
      for (var r = 0; r < mode.attempts; r++) {
        var row = document.createElement('div');
        row.className = 'row';
        for (var c = 0; c < mode.len; c++) {
          var tile = document.createElement('div');
          tile.className = 'tile';
          tile.setAttribute('aria-label', 'row ' + (r + 1) + ' letter ' + (c + 1));
          row.appendChild(tile);
        }
        boardEl.appendChild(row);
      }
    }

    var KB_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    function buildKeyboard() {
      kbEl.innerHTML = '';
      KB_ROWS.forEach(function (rowStr, idx) {
        var row = document.createElement('div');
        row.className = 'kb-row';
        if (idx === 2) row.appendChild(keyButton('Enter', 'enter', 'Enter guess'));
        rowStr.split('').forEach(function (ch) { row.appendChild(keyButton(ch.toUpperCase(), ch, 'Letter ' + ch.toUpperCase())); });
        if (idx === 2) row.appendChild(keyButton('⌫', 'backspace', 'Backspace'));
        kbEl.appendChild(row);
      });
    }
    function keyButton(label, key, aria) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'key' + (key.length > 1 ? ' key-wide' : '');
      b.textContent = label; b.setAttribute('data-key', key); b.setAttribute('aria-label', aria);
      b.addEventListener('click', function () { handleKey(key); });
      return b;
    }

    function render(animateRow) {
      var rows = $$('.row', boardEl);
      rows.forEach(function (row, r) {
        var tiles = $$('.tile', row);
        var guess = state.guesses[r] ? state.guesses[r].guess : (r === state.guesses.length ? state.current : '');
        var result = state.guesses[r] ? state.guesses[r].result : null;
        tiles.forEach(function (tile, c) {
          tile.textContent = (guess[c] || '').toUpperCase();
          tile.className = 'tile' + (guess[c] ? ' filled' : '') + (result ? ' ' + result[c] : '');
          if (animateRow === r && result) {
            tile.classList.add('reveal');
            tile.style.animationDelay = (c * 0.18) + 's';
          } else {
            tile.style.animationDelay = '';
          }
        });
      });
      // keyboard colours: best state wins
      var rank = { absent: 1, present: 2, exact: 3 };
      var best = {};
      state.guesses.forEach(function (g) {
        g.guess.split('').forEach(function (ch, i) {
          if (!best[ch] || rank[g.result[i]] > rank[best[ch]]) best[ch] = g.result[i];
        });
      });
      $$('.key', kbEl).forEach(function (b) {
        var k = b.getAttribute('data-key');
        b.classList.remove('exact', 'present', 'absent');
        if (best[k]) b.classList.add(best[k]);
      });
      var newBtn = $('#newGame');
      if (newBtn) newBtn.disabled = modeKey === 'daily';
    }

    function setMessage(text) { if (msgEl) msgEl.textContent = text; }

    function handleKey(key) {
      if (!state || state.status !== 'playing') return;
      if (mode.timed && !timerRunning && timeLeft > 0) startTimer();
      if (key === 'enter') { submitGuess(); return; }
      if (key === 'backspace') {
        state.current = state.current.slice(0, -1);
        persist(); render(); return;
      }
      if (/^[a-z]$/.test(key) && state.current.length < mode.len) {
        state.current += key;
        persist(); render();
      }
    }

    function shakeRow() {
      var row = $$('.row', boardEl)[state.guesses.length];
      if (!row) return;
      row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
    }

    function submitGuess() {
      var guess = state.current;
      if (guess.length < mode.len) { setMessage('Not enough letters.'); shakeRow(); return; }
      if (dict.guesses.indexOf(guess) === -1) { setMessage('“' + guess.toUpperCase() + '” is not in the word list.'); shakeRow(); return; }
      if (mode.hard) {
        var check = WG.validateHard(guess, state.guesses);
        if (!check.ok) { setMessage(check.reason); shakeRow(); return; }
      }
      var result = WG.evaluate(guess, state.answer);
      state.guesses.push({ guess: guess, result: result });
      state.current = '';
      var won = guess === state.answer;
      if (won) state.status = 'won';
      else if (state.guesses.length >= mode.attempts) state.status = 'lost';
      persist();
      render(state.guesses.length - 1);
      if (state.status !== 'playing') {
        stopTimer();
        finishGame(won);
      } else {
        setMessage(mode.attempts - state.guesses.length + ' attempts left.');
      }
    }

    function finishGame(won, timedOut) {
      if (!state.recorded) {
        state.recorded = true; persist();
        var stats = WG.recordResult(getStats(), modeKey, won, state.guesses.length, modeKey === 'daily' ? state.date : null);
        save('wg_stats', stats);
      }
      var title = won ? '🎉 You got it in ' + state.guesses.length + '!' :
        (timedOut ? '⏰ Time up!' : 'Out of attempts.');
      setMessage(title + (won ? '' : ' The word was ' + state.answer.toUpperCase() + '.'));
      boardEl.classList.add(won ? 'win' : 'lose');
      var dlg = $('#resultDialog');
      if (dlg) {
        $('#resultTitle').textContent = title;
        $('#resultBody').textContent = won
          ? 'Solved in ' + state.guesses.length + ' of ' + mode.attempts + ' attempts.'
          : 'The word was ' + state.answer.toUpperCase() + '. ' +
            (modeKey === 'daily' ? 'Come back tomorrow for a new daily puzzle.' : 'Try another puzzle!');
        var again = $('#playAgain');
        if (again) again.style.display = modeKey === 'daily' ? 'none' : '';
        setTimeout(function () { openDialog('resultDialog'); }, 900);
      }
    }

    /* timer */
    function renderTimer() {
      var el = $('#timerDisplay');
      if (el) el.textContent = '⏱ ' + timeLeft + 's';
    }
    function startTimer() {
      if (timerRunning) return;
      timerRunning = true;
      timerId = setInterval(function () {
        timeLeft--; renderTimer();
        if (timeLeft <= 0) {
          stopTimer();
          if (state.status === 'playing') { state.status = 'lost'; persist(); render(); finishGame(false, true); }
        }
      }, 1000);
    }
    function stopTimer() { timerRunning = false; if (timerId) clearInterval(timerId); timerId = null; }

    /* countdown for daily */
    function startCountdown() {
      var el = $('#dailyCountdown');
      if (!el) return;
      function tick() {
        var ms = WG.msUntilNextUtcMidnight();
        var h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000);
        el.textContent = 'Next daily puzzle in ' + h + 'h ' + m + 'm ' + s + 's (UTC)';
      }
      tick(); setInterval(tick, 1000);
    }

    function startNewGame() {
      if (modeKey === 'daily') return;
      stopTimer(); timeLeft = mode.timed || 0; renderTimer();
      state = freshState(); persist();
      boardEl.classList.remove('win', 'lose');
      setMessage('Guess the ' + mode.len + '-letter word.');
      render();
    }

    function loadDict(attempt) {
      setMessage('Loading dictionary…');
      fetch(base + 'data/words-' + mode.len + '.json')
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          dict = data;
          var saved = load(stateKey(), null);
          if (saved && saved.answer && dict.guesses.indexOf(saved.answer) !== -1 &&
              (modeKey !== 'daily' || saved.date === WG.utcDateString())) {
            state = saved;
          } else {
            state = freshState(); persist();
          }
          buildBoard(); buildKeyboard(); render(); renderTimer(); startCountdown();
          if (state.status === 'won') setMessage('🎉 Solved in ' + state.guesses.length + ' attempts.');
          else if (state.status === 'lost') setMessage('The word was ' + state.answer.toUpperCase() + '.');
          else setMessage('Guess the ' + mode.len + '-letter word. ' + (mode.attempts - state.guesses.length) + ' attempts left.');
        })
        .catch(function () {
          setMessage('Dictionary failed to load.');
          var retry = $('#retryLoad');
          if (retry) {
            retry.style.display = '';
            retry.onclick = function () { retry.style.display = 'none'; loadDict((attempt || 0) + 1); };
          }
        });
    }

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Enter') { e.preventDefault(); handleKey('enter'); }
      else if (e.key === 'Backspace') { e.preventDefault(); handleKey('backspace'); }
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toLowerCase());
    });

    var newBtn = $('#newGame');
    if (newBtn) newBtn.addEventListener('click', startNewGame);
    var again = $('#playAgain');
    if (again) again.addEventListener('click', function () {
      var dlg = $('#resultDialog'); if (dlg) dlg.close();
      startNewGame();
    });
    var share = $('#shareResult');
    if (share) share.addEventListener('click', function () {
      if (!state || state.status === 'playing') { toast('Finish the game first, then share your result.'); return; }
      shareOrCopy(WG.shareText(mode.label, state.status === 'won', state.guesses.length, mode.attempts,
        state.guesses, modeKey === 'daily' ? state.date : null));
    });
    var pauseBtn = $('#pauseTimer');
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      if (timerRunning) { stopTimer(); pauseBtn.textContent = '▶ Resume timer'; }
      else if (state && state.status === 'playing' && timeLeft > 0) { startTimer(); pauseBtn.textContent = '⏸ Pause timer'; }
    });
    var restartBtn = $('#restartTimer');
    if (restartBtn) restartBtn.addEventListener('click', startNewGame);

    loadDict(0);
  }
})();
