/* WordGuess Arena - core game logic (pure functions, testable in Node) */
(function (global) {
  'use strict';

  // Evaluate a guess against the answer.
  // Returns array of 'exact' | 'present' | 'absent'.
  // Exact matches are resolved first; remaining letters are then
  // matched against the leftover answer letters so repeated letters
  // are never marked more times than they occur in the answer.
  function evaluate(guess, answer) {
    guess = String(guess).toLowerCase();
    answer = String(answer).toLowerCase();
    var result = new Array(guess.length).fill('absent');
    var remaining = {};
    var i, ch;
    for (i = 0; i < answer.length; i++) {
      if (guess[i] === answer[i]) {
        result[i] = 'exact';
      } else {
        ch = answer[i];
        remaining[ch] = (remaining[ch] || 0) + 1;
      }
    }
    for (i = 0; i < guess.length; i++) {
      if (result[i] === 'exact') continue;
      ch = guess[i];
      if (remaining[ch] > 0) {
        result[i] = 'present';
        remaining[ch]--;
      }
    }
    return result;
  }

  // Hard mode: every revealed exact letter must stay in its position and
  // every revealed present letter must be reused (with multiplicity).
  // history = [{guess, result}] ; returns {ok:true} or {ok:false, reason}
  function validateHard(guess, history) {
    guess = String(guess).toLowerCase();
    var required = {}; // letter -> min count required in guess
    var i, j, entry;
    for (i = 0; i < history.length; i++) {
      entry = history[i];
      var counts = {};
      for (j = 0; j < entry.guess.length; j++) {
        var state = entry.result[j];
        var letter = entry.guess[j];
        if (state === 'exact') {
          if (guess[j] !== letter) {
            return { ok: false, reason: 'Hard mode: letter ' + letter.toUpperCase() + ' must stay in position ' + (j + 1) + '.' };
          }
          counts[letter] = (counts[letter] || 0) + 1;
        } else if (state === 'present') {
          counts[letter] = (counts[letter] || 0) + 1;
        }
      }
      for (var k in counts) {
        if (!required[k] || counts[k] > required[k]) required[k] = counts[k];
      }
    }
    var guessCounts = {};
    for (i = 0; i < guess.length; i++) {
      guessCounts[guess[i]] = (guessCounts[guess[i]] || 0) + 1;
    }
    for (var letter2 in required) {
      if ((guessCounts[letter2] || 0) < required[letter2]) {
        return { ok: false, reason: 'Hard mode: guess must include letter ' + letter2.toUpperCase() + '.' };
      }
    }
    return { ok: true };
  }

  // Deterministic daily index from a UTC date string (YYYY-MM-DD).
  function dailyIndex(dateStr, count) {
    var hash = 0;
    var s = 'wordguess-arena:' + dateStr;
    for (var i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
    }
    return Math.abs(hash) % count;
  }

  function utcDateString(date) {
    date = date || new Date();
    return date.toISOString().slice(0, 10);
  }

  function msUntilNextUtcMidnight(now) {
    now = now || new Date();
    var next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    return next - now.getTime();
  }

  function emptyStats() {
    return {
      played: 0, won: 0, currentStreak: 0, bestStreak: 0,
      distribution: {}, // attemptsUsed -> wins
      daily: {},        // dateStr -> {won, attempts}
      modes: {},        // mode -> {played, won}
      lastDailyDate: null, lastDailyWon: false
    };
  }

  function recordResult(stats, mode, won, attemptsUsed, dateStr) {
    stats = stats || emptyStats();
    stats.played++;
    if (!stats.modes[mode]) stats.modes[mode] = { played: 0, won: 0 };
    stats.modes[mode].played++;
    if (won) {
      stats.won++;
      stats.modes[mode].won++;
      stats.distribution[attemptsUsed] = (stats.distribution[attemptsUsed] || 0) + 1;
    }
    if (mode === 'daily' && dateStr) {
      if (!stats.daily[dateStr]) {
        stats.daily[dateStr] = { won: won, attempts: attemptsUsed };
        if (won) {
          var yesterday = new Date(dateStr + 'T00:00:00Z');
          yesterday.setUTCDate(yesterday.getUTCDate() - 1);
          var yStr = yesterday.toISOString().slice(0, 10);
          if (stats.lastDailyDate === yStr && stats.lastDailyWon) {
            stats.currentStreak++;
          } else {
            stats.currentStreak = 1;
          }
          if (stats.currentStreak > stats.bestStreak) stats.bestStreak = stats.currentStreak;
        } else {
          stats.currentStreak = 0;
        }
        stats.lastDailyDate = dateStr;
        stats.lastDailyWon = won;
      }
    }
    return stats;
  }

  function winPercent(stats) {
    if (!stats || !stats.played) return 0;
    return Math.round((stats.won / stats.played) * 100);
  }

  // Share text never reveals the answer.
  function shareText(modeLabel, won, attemptsUsed, maxAttempts, history, dateStr) {
    var icons = { exact: '🟪', present: '🟦', absent: '⬛' };
    var lines = ['WordGuess Arena — ' + modeLabel + (dateStr ? ' ' + dateStr : '')];
    lines.push((won ? attemptsUsed : 'X') + '/' + maxAttempts);
    history.forEach(function (entry) {
      lines.push(entry.result.map(function (r) { return icons[r]; }).join(''));
    });
    lines.push('https://huain12.github.io/wordguess/');
    return lines.join('\n');
  }

  var api = {
    evaluate: evaluate,
    validateHard: validateHard,
    dailyIndex: dailyIndex,
    utcDateString: utcDateString,
    msUntilNextUtcMidnight: msUntilNextUtcMidnight,
    emptyStats: emptyStats,
    recordResult: recordResult,
    winPercent: winPercent,
    shareText: shareText
  };

  global.WordGuess = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
