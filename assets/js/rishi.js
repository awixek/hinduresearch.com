/* Rishi AI: guests get 3 free questions, then Google sign-in. */
(function () {
  const SUPABASE_URL = 'https://xuugdcdcdtcpwldquzzf.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_ffB7Re6-IeBak4C_7UuTrw_dqcqSHau'; // public key, safe in the browser
  const GUEST_LIMIT = 3;
  const USED_KEY = 'rishiGuestUsed';
  const PENDING_KEY = 'rishiPendingQuestion';

  HRP.add({
    rishi_name:        { en: 'Rishi AI', hi: 'ऋषि AI' },
    rishi_open:        { en: 'Open Rishi AI', hi: 'ऋषि AI खोलें' },
    rishi_modal_title: { en: 'Sign in to keep chatting', hi: 'बातचीत जारी रखने के लिए लॉगिन करें' },
    rishi_sub_limit:   { en: 'You have used your 3 free questions. Sign in with Google to continue.', hi: 'आपके 3 निःशुल्क प्रश्न पूरे हो गए हैं। आगे पूछने के लिए Google से लॉगिन करें।' },
    rishi_sub_guest:   { en: 'Guest chat is not available right now. Please sign in with Google.', hi: 'अतिथि चैट अभी उपलब्ध नहीं है। कृपया Google से लॉगिन करें।' },
    rishi_sub_error:   { en: 'Sign-in did not complete. Please try again.', hi: 'लॉगिन पूरा नहीं हुआ। कृपया दोबारा प्रयास करें।' },
    rishi_google_btn:  { en: 'Continue with Google', hi: 'Google से आगे बढ़ें' },
    rishi_chat_sub:    { en: 'An AI assistant for exploring the Vedas, Puranas and Upanishads. Responses may contain errors, so check important claims against original texts.', hi: 'वेद, पुराण और उपनिषद जानने में सहायता करने वाला AI सहायक। उत्तरों में त्रुटि हो सकती है, इसलिए महत्वपूर्ण बातें मूल ग्रंथों से अवश्य जाँचें।' },
    rishi_chat_placeholder: { en: 'Ask about the Vedas, Puranas or ancient science…', hi: 'वेद, पुराण या प्राचीन विज्ञान के बारे में पूछें…' },
    rishi_left:        { en: 'Free questions left: {n}', hi: 'शेष निःशुल्क प्रश्न: {n}' },
    rishi_typing:      { en: 'Rishi AI is writing…', hi: 'ऋषि AI लिख रहे हैं…' },
    rishi_fail:        { en: 'Something went wrong. Please try again.', hi: 'कुछ त्रुटि हो गई। कृपया दोबारा प्रयास करें।' },
    send:              { en: 'Send message', hi: 'संदेश भेजें' },
    account_menu:      { en: 'Account menu', hi: 'खाता मेनू' },
    logout:            { en: 'Logout', hi: 'लॉगआउट' }
  });

  const $ = id => document.getElementById(id);
  const rishiWidget = $('rishiWidget');
  const overlay = $('rishiChatOverlay');
  const modal = $('rishiModalOverlay');
  const input = $('rishiChatInput');
  const sendBtn = $('rishiChatSendBtn');
  const body = $('rishiChatBody');
  const note = $('rishiGuestNote');
  const authMessage = $('rishiAuthMessage');
  const accountMenu = $('accountMenu');
  const accountDropdown = $('accountDropdown');

  let client = null;
  try { client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); } catch (e) { console.warn('Supabase unavailable', e); }

  let member = null; // a signed-in (non-anonymous) user
  let sending = false;
  let history = [];

  const used = () => parseInt(HRP.store.get(USED_KEY), 10) || 0;

  function renderNote() {
    note.hidden = !!member;
    note.textContent = HRP.t('rishi_left', { n: Math.max(0, GUEST_LIMIT - used()) });
  }

  function setUser(user) {
    member = user && !user.is_anonymous ? user : null;
    renderNote();
    accountMenu.style.display = member ? 'flex' : 'none';
    if (!member) { accountDropdown.classList.remove('open'); return; }
    const meta = member.user_metadata || {};
    const name = meta.full_name || meta.name || member.email || 'User';
    const photo = meta.avatar_url || meta.picture;
    $('accountDropdownName').textContent = name;
    if (photo) {
      const img = new Image();
      img.src = photo;
      img.alt = name;
      $('accountAvatarBtn').replaceChildren(img);
    } else {
      $('accountAvatarBtn').textContent = name.charAt(0).toUpperCase();
    }
    closeModal();
    let pending = null;
    try { pending = sessionStorage.getItem(PENDING_KEY); sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
    if (pending !== null) openChat(pending);
  }

  const lockScroll = () => {
    const open = overlay.classList.contains('open') || modal.classList.contains('visible');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  function openChat(prefill) {
    overlay.classList.add('open');
    lockScroll();
    renderNote();
    if (prefill) input.value = prefill;
    setTimeout(() => input.focus(), 350);
  }
  function closeChat() { overlay.classList.remove('open'); lockScroll(); }
  function openModal(reason) {
    const sub = modal.querySelector('.rishi-modal p');
    sub.dataset.i18n = 'rishi_sub_' + reason;
    sub.textContent = HRP.t(sub.dataset.i18n);
    modal.classList.add('visible');
    lockScroll();
  }
  function closeModal() { modal.classList.remove('visible'); lockScroll(); }

  function bubble(role, text) {
    body.classList.add('has-messages');
    const node = document.createElement('div');
    node.className = `rishi-chat-msg ${role}`;
    node.textContent = text;
    body.appendChild(node);
    body.scrollTop = body.scrollHeight;
    return node;
  }

  // The rishi-chat function needs a session, so guests get an anonymous one.
  async function ensureSession() {
    const { data } = await client.auth.getSession();
    if (data.session) return true;
    const { error } = await client.auth.signInAnonymously();
    return !error;
  }

  async function errorBody(error) {
    try { return await error.context.json(); } catch (e) { return null; }
  }

  async function send() {
    const value = input.value.trim();
    if (sending || !value) return;
    if (!member && used() >= GUEST_LIMIT) { openModal('limit'); return; }
    if (!client) { bubble('assistant', HRP.t('rishi_fail')); return; }

    sending = true;
    sendBtn.disabled = true;
    let question = null;
    let reply = null;
    try {
      if (!member && !(await ensureSession())) { openModal('guest'); return; }
      input.value = '';
      question = bubble('user', value);
      reply = bubble('assistant', HRP.t('rishi_typing'));
      reply.classList.add('loading');

      const { data, error } = await client.functions.invoke('rishi-chat', { body: { message: value, history: history.slice(-10) } });
      const failure = error ? await errorBody(error) : (data && data.error ? data : null);

      if (failure && failure.code === 'GUEST_LIMIT') {
        HRP.store.set(USED_KEY, String(GUEST_LIMIT));
        question.remove();
        reply.remove();
        input.value = value;
        openModal('limit');
        return;
      }
      if (error || failure) {
        reply.textContent = (failure && failure.error) || HRP.t('rishi_fail');
        return;
      }
      reply.textContent = data.reply;
      history.push({ role: 'user', content: value }, { role: 'assistant', content: data.reply });
      if (!member) HRP.store.set(USED_KEY, String(used() + 1));
    } catch (e) {
      if (reply) reply.textContent = HRP.t('rishi_fail');
      else bubble('assistant', HRP.t('rishi_fail'));
    } finally {
      if (reply) reply.classList.remove('loading');
      sending = false;
      sendBtn.disabled = false;
      renderNote();
    }
  }

  // ===== RISHI AI WIDGET — DRAGGABLE (touch only, mobile) =====
  // Pure touch events; does not interfere with the existing click handler below.
  // A tap (very small movement) still opens chat as before; only real drags reposition it.
  (function enableRishiWidgetDrag() {
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;
    let widgetWidth = 0;
    let widgetHeight = 0;
    let isDragging = false;
    let dragMoved = false;
    let pendingLeft = 0;
    let pendingTop = 0;
    let dragTicking = false;
    const DRAG_THRESHOLD = 8; // px of finger movement before it counts as a drag, not a tap

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function getWidgetRect() {
      return rishiWidget.getBoundingClientRect();
    }

    rishiWidget.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      const rect = getWidgetRect();

      // Lock current visual position AND size into local vars once, up front —
      // touchmove below never re-measures the DOM, only reads these cached
      // numbers. Calling getBoundingClientRect() on every touchmove forces a
      // synchronous layout recalculation each time (since the previous
      // frame's style write just invalidated layout), which is exactly what
      // was causing the glitch while dragging the widget around.
      originLeft = rect.left;
      originTop = rect.top;
      widgetWidth = rect.width;
      widgetHeight = rect.height;

      startX = touch.clientX;
      startY = touch.clientY;
      isDragging = true;
      dragMoved = false;
    }, { passive: true });

    rishiWidget.addEventListener('touchmove', (e) => {
      if (!isDragging) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (!dragMoved && (Math.abs(deltaX) > DRAG_THRESHOLD || Math.abs(deltaY) > DRAG_THRESHOLD)) {
        dragMoved = true;
        rishiWidget.classList.add('dragging');
        // Switch from bottom/left CSS positioning to explicit left/top pixel
        // positioning so it can be freely placed anywhere on screen.
        rishiWidget.style.bottom = 'auto';
        rishiWidget.style.right = 'auto';
      }

      if (!dragMoved) return;

      const maxLeft = window.innerWidth - widgetWidth;
      const maxTop = window.innerHeight - widgetHeight;

      pendingLeft = clamp(originLeft + deltaX, 0, maxLeft);
      pendingTop = clamp(originTop + deltaY, 0, maxTop);

      // Batch the actual style write into the next animation frame instead of
      // writing on every single touchmove event (a finger drag can fire far
      // more touchmove events than the screen can actually paint).
      if (!dragTicking) {
        dragTicking = true;
        requestAnimationFrame(() => {
          rishiWidget.style.left = `${pendingLeft}px`;
          rishiWidget.style.top = `${pendingTop}px`;
          dragTicking = false;
        });
      }
    }, { passive: true });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      rishiWidget.classList.remove('dragging');

      // If the finger barely moved, this was a tap — let the existing
      // 'click' listener handle opening the chat/modal as normal.
      // If it was a real drag, suppress the synthetic click that follows touchend
      // so the widget doesn't also pop open the chat right after being moved.
      if (dragMoved) {
        const suppressClick = (e) => {
          e.stopPropagation();
          e.preventDefault();
          rishiWidget.removeEventListener('click', suppressClick, true);
        };
        rishiWidget.addEventListener('click', suppressClick, true);
      }
    }

    rishiWidget.addEventListener('touchend', endDrag, { passive: true });
    rishiWidget.addEventListener('touchcancel', endDrag, { passive: true });

    // Keep the widget inside screen bounds if the viewport is resized/rotated
    window.addEventListener('resize', () => {
      if (rishiWidget.style.left === '' || rishiWidget.style.left === 'auto') return;
      const rect = getWidgetRect();
      const maxLeft = window.innerWidth - rect.width;
      const maxTop = window.innerHeight - rect.height;
      rishiWidget.style.left = `${clamp(rect.left, 0, maxLeft)}px`;
      rishiWidget.style.top = `${clamp(rect.top, 0, maxTop)}px`;
    });
  })();

  rishiWidget.addEventListener('click', () => openChat());
  const handleScroll = () => rishiWidget.classList.toggle('compact', window.scrollY > 60);
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  $('rishiChatClose').addEventListener('click', closeChat);
  $('rishiModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('visible')) closeModal();
    else if (overlay.classList.contains('open')) closeChat();
  });
  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });

  $('rishiGoogleBtn').addEventListener('click', async () => {
    authMessage.textContent = '';
    if (!client) { authMessage.textContent = HRP.t('rishi_fail'); return; }
    try { sessionStorage.setItem(PENDING_KEY, input.value.trim()); } catch (e) {}
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: 'https://hinduresearch.com/', scopes: 'https://www.googleapis.com/auth/userinfo.email' }
    });
    if (error) authMessage.textContent = error.message;
  });

  $('accountAvatarBtn').addEventListener('click', () => accountDropdown.classList.toggle('open'));
  document.addEventListener('click', e => { if (!accountMenu.contains(e.target)) accountDropdown.classList.remove('open'); });
  $('accountLogoutBtn').addEventListener('click', async () => {
    if (client) await client.auth.signOut();
    history = [];
    closeChat();
  });

  if (client) {
    client.auth.getSession().then(({ data }) => setUser(data.session && data.session.user));
    client.auth.onAuthStateChange((event, session) => setUser(session && session.user));
  }

  // Google sign-in errors come back in the URL.
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const query = new URLSearchParams(window.location.search);
  const oauthError = hash.get('error_description') || query.get('error_description') || hash.get('error') || query.get('error');
  if (oauthError) {
    authMessage.textContent = oauthError;
    openModal('error');
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  HRP.onLang(renderNote);
  window.Rishi = { open: openChat };
})();
