// «Знайди помилку»: торкнутися хибного слова. Одна спроба на речення.
Games.mistake = function (task, C) {
  var T = CONTENT.mistake, part = C.part(task, { marks: [] });
  C.view('task');
  function ask() {
    var i = part.marks.length; if (i >= T.list.length) { C.finish(task); return C.next(); }
    var it = T.list[i], u = C.put('bottom'), p = C.make('div', 'plate'), line = C.make('p', 'words'), over = false, words = [], bad = null;
    p.appendChild(C.dots(part.marks, T.list.length));
    it.s.split(' ').forEach(function (w) {
      var wrong = w.indexOf('*') >= 0, b = C.make('button', 'word', w.replace(/\*/g, '')); if (wrong) bad = b; words.push(b); line.appendChild(b); line.appendChild(document.createTextNode(' '));
      b.onclick = function () {
        if (over || b.classList.contains('dim')) return; var ok = b === bad; if (!ok && C.rewind()) { b.classList.add('dim'); return; } over = true; hint.classList.add('hid');
        words.forEach(function (o) { if (o !== bad && o !== b) o.classList.add('dim'); }); bad.classList.add('found'); if (!ok) b.classList.add('miss');
        fix.textContent = T.fix + ' ' + it.fix; fix.classList.add('show');
        part.marks.push(ok ? 1 : 0); State.save();
        if (ok) { Sound.play('right'); C.earn(T.each, b); } else Sound.play('wrong');
        C.later(ok ? 2100 : 3000, ask);
      };
    });
    var fix = C.make('p', 'fix', '\u00a0'), row = C.make('div', 'row row-mid');
    // Підказка лишає три слова, серед них хибне
    var hint = C.hint(CONTENT.prices.hintTest, function () { if (over) return false; C.shuffle(words.filter(function (w) { return w !== bad; })).slice(2).forEach(function (w) { w.classList.add('dim'); }); hint.classList.add('hid'); });
    row.appendChild(hint); p.appendChild(line); p.appendChild(fix); p.appendChild(row); u.appendChild(p);
  }
  if (part.marks.length) ask(); else C.intro(T.intro, ask);
};
