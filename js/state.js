// Збереження прогресу.
var State = (function () {
  var KEY = 'chasovorot';
  var works = true;

  function fresh() {
    return {
      entered: false,   // карту розгорнуто
      chapter: 1,       // поточний розділ, 1–7
      coins: 0,
      faculty: null,
      notes: {},        // прочитані записки
      parts: {},        // частково виконані завдання
      tasks: {},        // виконані завдання, напр. { '1a': true }
      chests: {},       // відкриті скрині, напр. { 1: true }
      spells: [],       // номери розділів, чиї закляття введено
      used: [],         // уже показані питання
      bag: { hints: 0, candles: 0, sand: 0, luck: 0 },  // куплене в крамниці
      coupons: [],      // талони: { id, used }
      pages: {},        // знайдені сторінки: { 1: true }
      final: 0,         // фінал: 1 – північ настала, 2 – послання прочитано, 3 – усе пройдено
      muted: false
    };
  }

  function load() {
    var data = fresh();
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') {
        Object.keys(data).forEach(function (k) {
          var same = Array.isArray(saved[k]) === Array.isArray(data[k]) && typeof saved[k] === typeof data[k];
          if (k === 'faculty' ? typeof saved[k] === 'string' : saved[k] !== null && same) data[k] = saved[k];
        });
        data.chapter = Math.min(7, Math.max(1, Math.round(data.chapter) || 1));
        data.coins = Math.max(0, Math.round(data.coins) || 0);
      }
    } catch (e) { /* пошкоджений запис: починаємо спочатку */ }
    return data;
  }

  var api = {
    data: load(),
    save: function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(api.data));
        works = true;
      } catch (e) { works = false; }
    },
    works: function () { return works; },
    addCoins: function (n) {
      api.data.coins = Math.max(0, api.data.coins + n);
      api.save();
    },
    // Перехід Хранителя: усе до розділу n вважається пройденим, від n і далі чистим.
    jump: function (n) {
      var d = api.data, i;
      d.entered = true;
      d.chapter = n;
      d.spells = [];
      d.final = 0;
      for (i = 1; i < n; i++) { d.spells.push(i); d.chests[i] = true; }
      Object.keys(d.chests).forEach(function (k) { if (+k >= n) delete d.chests[k]; });
      ['tasks', 'parts', 'notes'].forEach(function (g) { Object.keys(d[g]).forEach(function (k) { if (parseInt(k, 10) >= n) delete d[g][k]; }); });
      api.save();
    },
    reset: function () {
      var muted = api.data.muted;
      api.data = fresh();
      api.data.muted = muted;
      api.save();
    }
  };
  api.save();
  return api;
})();
