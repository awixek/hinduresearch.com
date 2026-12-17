/* Daily quiz: one view at a time (name  ready  playing  result, or done). */
(function () {
  HRP.add({
    q_title:    { en: 'Sanatan Quiz', hi: 'सनातन प्रश्नोत्तरी' },
    q_doc:      { en: 'Daily Sanatan Dharma Quiz: Hindu Quiz on Scriptures & Ancient Science', hi: 'दैनिक सनातन धर्म प्रश्नोत्तरी: शास्त्र, इतिहास और प्राचीन विज्ञान' },
    q_sub:      { en: '10 questions · 15 seconds each · +3 correct, −1 wrong', hi: '10 प्रश्न · प्रत्येक के लिए 15 सेकंड · सही पर +3, गलत पर −1' },
    q_name_ask: { en: 'Enter your name to begin', hi: 'आरम्भ करने के लिए अपना नाम लिखें' },
    q_name_ph:  { en: 'Your name', hi: 'आपका नाम' },
    q_continue: { en: 'Continue', hi: 'आगे बढ़ें' },
    q_hello:    { en: 'Namaste, {name}! Ready for today’s quiz?', hi: 'नमस्ते, {name}! आज की प्रश्नोत्तरी के लिए तैयार हैं?' },
    q_start:    { en: 'Start Daily Quiz', hi: 'आज की प्रश्नोत्तरी आरम्भ करें' },
    q_progress: { en: 'Question {n} / {total}', hi: 'प्रश्न {n} / {total}' },
    q_right:    { en: 'Correct! +3', hi: 'सही उत्तर! +3' },
    q_wrong:    { en: 'Wrong answer. −1', hi: 'गलत उत्तर। −1' },
    q_timeup:   { en: 'Time is up. 0', hi: 'समय समाप्त। 0' },
    q_finished: { en: 'Quiz completed!', hi: 'प्रश्नोत्तरी पूरी हुई!' },
    q_newbest:  { en: 'New best score!', hi: 'नया सर्वोच्च अंक!' },
    q_correct:  { en: 'Correct', hi: 'सही' },
    q_incorrect:{ en: 'Wrong', hi: 'गलत' },
    q_skipped:  { en: 'Skipped', hi: 'छूटे' },
    q_share:    { en: 'Challenge friends on WhatsApp', hi: 'WhatsApp पर मित्रों को चुनौती दें' },
    q_share_msg:{ en: 'I scored {score}/30 in today’s Sanatan Quiz. Can you beat it? Play here: {url}', hi: 'आज की सनातन प्रश्नोत्तरी में मेरे अंक {score}/30 रहे। क्या आप इससे अधिक ला सकते हैं? यहाँ खेलें: {url}' },
    q_done:     { en: 'You have played today’s quiz.', hi: 'आप आज की प्रश्नोत्तरी खेल चुके हैं।' },
    q_today:    { en: 'Today’s score: {score} / 30', hi: 'आज के अंक: {score} / 30' },
    q_tomorrow: { en: 'Come back tomorrow to keep your streak', hi: 'अपना क्रम बनाए रखने के लिए कल फिर आएँ' },
    q_achieve:  { en: 'Your Achievements', hi: 'आपकी उपलब्धियाँ' },
    q_streak:   { en: 'Day streak', hi: 'लगातार दिन' },
    q_average:  { en: 'Average score', hi: 'औसत अंक' },
    q_perfect:  { en: 'Perfect 10/10', hi: 'पूरे 10/10' },
    q_high:     { en: '9/10 rounds', hi: '9/10 वाले दौर' },
    q_best:     { en: 'Best score: {score} / 30', hi: 'सर्वोच्च अंक: {score} / 30' },
    q_rank0:    { en: 'Not started', hi: 'आरम्भ शेष' },
    q_rank1:    { en: 'New player', hi: 'नया खिलाड़ी' },
    q_rank3:    { en: 'Rising star', hi: 'उभरता सितारा' },
    q_rank7:    { en: 'Brave warrior', hi: 'वीर योद्धा' },
    q_rank15:   { en: 'Maharathi', hi: 'महारथी' },
    q_rank30:   { en: 'Sanatan Samrat', hi: 'सनातन सम्राट' }
  });

  const PER_ROUND = 10;
  const SECONDS = 15;
  const KEY = {
    name: 'sanatanQuizUserName', streak: 'sanatanQuizStreak', last: 'sanatanQuizLastPlayedDate',
    total: 'sanatanQuizTotalScore', plays: 'sanatanQuizPlayCount', today: 'sanatanQuizTodayScore',
    best: 'sanatanQuizHighScore', perfect: 'sanatanQuizPerfectCount', high: 'sanatanQuizHighCount'
  };
  const panel = document.getElementById('quizPanel');
  const achievements = document.getElementById('quizAchievements');

  const num = key => parseInt(HRP.store.get(key), 10) || 0;
  const dayKey = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const playedToday = () => HRP.store.get(KEY.last) === dayKey();
  const streak = () => ([dayKey(), dayKey(-1)].includes(HRP.store.get(KEY.last)) ? num(KEY.streak) : 0);

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (cls, text, onClick) => {
    const b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  };

  let view = playedToday() ? 'done' : (HRP.store.get(KEY.name) ? 'ready' : 'name');
  let round = null;
  let timer = null;
  let newBest = false;
  let draftName = '';

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function go(next) {
    view = next;
    render();
  }

  function start() {
    if (playedToday()) { go('done'); return; }
    round = {
      items: shuffle(sanatanQuestionBank).slice(0, PER_ROUND).map(q => ({ q, order: shuffle([0, 1, 2, 3]) })),
      index: 0, picked: undefined, left: SECONDS, results: []
    };
    view = 'playing';
    render();
    startTimer();
  }

  function startTimer() {
    round.left = SECONDS;
    updateTimer();
    timer = setInterval(() => {
      round.left -= 1;
      updateTimer();
      if (round.left <= 0) answer(null);
    }, 1000);
  }

  function updateTimer() {
    const bar = document.getElementById('quizTimerBar');
    const label = document.getElementById('quizTimerLabel');
    if (!bar) return;
    bar.style.width = `${Math.max(0, round.left / SECONDS * 100)}%`;
    label.textContent = `${Math.max(0, round.left)}s`;
    bar.classList.toggle('urgent', round.left <= 5);
    label.classList.toggle('urgent', round.left <= 5);
  }

  function answer(choice) {
    if (round.picked !== undefined) return;
    clearInterval(timer);
    round.picked = choice; // original option index, or null when time ran out
    const item = round.items[round.index];
    round.results.push(choice === null ? 'skipped' : (choice === item.q.answer ? 'correct' : 'wrong'));
    render();
    setTimeout(() => {
      if (round.index + 1 >= round.items.length) { finish(); return; }
      round.index += 1;
      round.picked = undefined;
      round.left = SECONDS;
      render();
      startTimer();
    }, 1300);
  }

  const count = kind => round.results.filter(r => r === kind).length;

  function finish() {
    const correct = count('correct');
    const score = Math.max(0, correct * 3 - count('wrong'));
    const nextStreak = HRP.store.get(KEY.last) === dayKey(-1) ? num(KEY.streak) + 1 : 1;
    newBest = score > num(KEY.best);
    round.score = score;
    HRP.store.set(KEY.streak, String(nextStreak));
    HRP.store.set(KEY.last, dayKey());
    HRP.store.set(KEY.today, String(score));
    HRP.store.set(KEY.total, String(num(KEY.total) + score));
    HRP.store.set(KEY.plays, String(num(KEY.plays) + 1));
    if (newBest) HRP.store.set(KEY.best, String(score));
    if (correct === 10) HRP.store.set(KEY.perfect, String(num(KEY.perfect) + 1));
    if (correct === 9) HRP.store.set(KEY.high, String(num(KEY.high) + 1));
    go('result');
  }

  /* ----- Views ----- */
  const views = {
    name() {
      const field = el('input', 'quiz-name-input');
      field.maxLength = 30;
      field.placeholder = HRP.t('q_name_ph');
      field.setAttribute('aria-label', HRP.t('q_name_ph'));
      field.value = draftName;
      field.addEventListener('input', () => { draftName = field.value; });
      const save = () => {
        const name = field.value.trim();
        if (!name) { field.focus(); return; }
        HRP.store.set(KEY.name, name);
        draftName = name;
        go('ready');
      };
      field.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
      return [el('p', 'quiz-gate-text', HRP.t('q_name_ask')), field, button('quiz-gate-btn', HRP.t('q_continue'), save)];
    },

    ready() {
      const name = HRP.store.get(KEY.name) || draftName;
      return [el('p', 'quiz-gate-text', HRP.t('q_hello', { name })), button('quiz-gate-btn quiz-start-btn', HRP.t('q_start'), start)];
    },

    playing() {
      const { items, index, picked, results } = round;
      const item = items[index];
      const text = item.q[HRP.lang];
      const answered = picked !== undefined;

      const timerWrap = el('div', 'quiz-timer-bar-wrap');
      const bar = el('div', 'quiz-timer-bar');
      bar.id = 'quizTimerBar';
      timerWrap.append(bar);
      const label = el('div', 'quiz-timer-label');
      label.id = 'quizTimerLabel';

      const options = el('div', 'quiz-options');
      item.order.forEach(i => {
        const b = button('quiz-option', text.o[i], () => answer(i));
        b.disabled = answered;
        if (answered && i === item.q.answer) b.classList.add('correct');
        else if (answered && i === picked) b.classList.add('wrong');
        options.append(b);
      });

      const feedback = el('div', 'quiz-feedback');
      if (answered) feedback.textContent = HRP.t({ correct: 'q_right', wrong: 'q_wrong', skipped: 'q_timeup' }[results[index]]);

      const dots = el('div', 'quiz-carousel-dots');
      items.forEach((_, i) => {
        const dot = el('span', 'dot' + (i === index ? ' current' : ''));
        if (results[i]) dot.classList.add(results[i] === 'correct' ? 'answered-correct' : 'answered-wrong');
        dots.append(dot);
      });

      return [el('div', 'quiz-carousel-progress', HRP.t('q_progress', { n: index + 1, total: items.length })),
        timerWrap, label, el('p', 'quiz-slide-question', text.q), options, feedback, dots];
    },

    result() {
      const summary = el('div', 'quiz-result-summary');
      [['correct', 'q_correct'], ['wrong', 'q_incorrect'], ['skipped', 'q_skipped']].forEach(([kind, key]) => {
        const stat = el('div', 'quiz-result-stat ' + kind);
        stat.append(el('span', 'quiz-result-stat-num', String(count(kind))), el('span', 'quiz-result-stat-label', HRP.t(key)));
        summary.append(stat);
      });
      const share = button('quiz-share-challenge-btn', HRP.t('q_share'), () => {
        const message = HRP.t('q_share_msg', { score: round.score, url: 'https://hinduresearch.com/daily-quiz' });
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
      });
      return [
        el('h2', 'quiz-result-title', HRP.t(newBest ? 'q_newbest' : 'q_finished')),
        el('div', 'quiz-result-score', `${round.score} / 30`), summary, share,
        el('p', 'quiz-gate-subtext', HRP.t('q_tomorrow'))];
    },

    done() {
      return [el('p', 'quiz-gate-text', HRP.t('q_done')),
        el('div', 'quiz-locked-score', HRP.t('q_today', { score: num(KEY.today) })),
        el('p', 'quiz-gate-subtext', HRP.t('q_tomorrow'))];
    }
  };

  function renderAchievements() {
    achievements.hidden = view === 'playing' || view === 'name';
    if (achievements.hidden) return;
    const s = streak();
    const rank = HRP.t('q_rank' + [30, 15, 7, 3, 1, 0].find(min => s >= min));
    const plays = num(KEY.plays);
    const average = plays ? Math.round(num(KEY.total) / plays * 10) / 10 : 0;
    const row = entries => {
      const node = el('div', 'quiz-leaderboard-stats');
      entries.forEach(([cls, value, key]) => {
        const stat = el('div', 'quiz-leaderboard-stat ' + cls);
        stat.append(el('span', 'quiz-leaderboard-stat-num', String(value)), el('span', 'quiz-leaderboard-stat-label', HRP.t(key)));
        node.append(stat);
      });
      return node;
    };
    achievements.replaceChildren(
      el('div', 'quiz-leaderboard-title', HRP.t('q_achieve')),
      el('div', 'quiz-leaderboard-name', HRP.store.get(KEY.name) || ''),
      el('div', 'quiz-leaderboard-rank', HRP.t('q_best', { score: num(KEY.best) })),
      row([['streak', s, 'q_streak'], ['average', `${average} / 30`, 'q_average']]),
      row([['perfect', num(KEY.perfect), 'q_perfect'], ['high', num(KEY.high), 'q_high']]),
      el('div', 'quiz-leaderboard-badge', rank));
  }

  function render() {
    const nodes = views[view]();
    panel.dataset.view = view;
    panel.replaceChildren(...nodes);
    if (view === 'playing') updateTimer();
    renderAchievements();
  }

  HRP.onLang(render);
})();
