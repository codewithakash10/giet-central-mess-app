(function () {
  'use strict';

  const DATA = window.GIET_MESS_DATA;
  const TIMER = window.GIET_MESS_TIMER;
  const AUTH = window.GIET_MESS_AUTH;

  const MEAL_EMOJIS = {
    breakfast: '🌅',
    lunch: '🍛',
    snacks: '☕',
    dinner: '🌙',
  };

  const savedPrefDiet = localStorage.getItem('giet_mess_pref_diet') || 'all';

  const state = {
    selectedDayIndex: new Date().getDay(),
    holidayOverride: localStorage.getItem('giet_mess_holiday') === 'true',
    dietFilter: savedPrefDiet,
    weekDietFilter: savedPrefDiet,
    weekQuery: '',
    activeTab: 'today',
    deferredPrompt: null,
    user: AUTH.getSavedUser(),
  };

  // DOM References
  const el = {
    liveHeroCard: document.getElementById('liveHeroCard'),
    liveBadgeText: document.getElementById('liveBadgeText'),
    liveClock: document.getElementById('liveClock'),
    heroSubLabel: document.getElementById('heroSubLabel'),
    heroMealName: document.getElementById('heroMealName'),
    heroSlotTime: document.getElementById('heroSlotTime'),
    countdownCaption: document.getElementById('countdownCaption'),
    countdownClock: document.getElementById('countdownClock'),
    heroProgressWrap: document.getElementById('heroProgressWrap'),
    heroProgressBar: document.getElementById('heroProgressBar'),
    heroPreviewItems: document.getElementById('heroPreviewItems'),
    holidayCheckbox: document.getElementById('holidayCheckbox'),
    holidayLabel: document.getElementById('holidayLabel'),
    scheduleBadge: document.getElementById('scheduleBadge'),
    dayStrip: document.getElementById('dayStrip'),
    selectedDayTitle: document.getElementById('selectedDayTitle'),
    selectedDaySub: document.getElementById('selectedDaySub'),
    todayMealsGrid: document.getElementById('todayMealsGrid'),
    weekSearchInput: document.getElementById('weekSearchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    weekResultCount: document.getElementById('weekResultCount'),
    weekList: document.getElementById('weekList'),
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    installBtn: document.getElementById('installBtn'),
    manualInstallBtn: document.getElementById('manualInstallBtn'),
    authTriggerBtn: document.getElementById('authTriggerBtn'),
    authTriggerContent: document.getElementById('authTriggerContent'),
    authModal: document.getElementById('authModal'),
    closeAuthModalBtn: document.getElementById('closeAuthModalBtn'),
    authSignedOutView: document.getElementById('authSignedOutView'),
    authSignedInView: document.getElementById('authSignedInView'),
    gsiLiveSection: document.getElementById('gsiLiveSection'),
    gsiSetupSection: document.getElementById('gsiSetupSection'),
    gsiButtonContainer: document.getElementById('gsiButtonContainer'),
    googleActionBtn: document.getElementById('googleActionBtn'),
    clientIdConfigDetails: document.getElementById('clientIdConfigDetails'),
    currentOriginCode: document.getElementById('currentOriginCode'),
    googleClientIdInput: document.getElementById('googleClientIdInput'),
    saveClientIdBtn: document.getElementById('saveClientIdBtn'),
    localProfileForm: document.getElementById('localProfileForm'),
    localNameInput: document.getElementById('localNameInput'),
    localEmailInput: document.getElementById('localEmailInput'),
    profileAvatar: document.getElementById('profileAvatar'),
    profileName: document.getElementById('profileName'),
    profileEmail: document.getElementById('profileEmail'),
    profileProviderBadge: document.getElementById('profileProviderBadge'),
    resetClientWrap: document.getElementById('resetClientWrap'),
    clearClientIdBtn: document.getElementById('clearClientIdBtn'),
    signOutBtn: document.getElementById('signOutBtn'),
  };

  function initTheme() {
    const saved = localStorage.getItem('giet_mess_theme');
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    el.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('giet_mess_theme', theme);
  }

  function filterDishList(items, filter) {
    if (filter === 'all') {
      return items.map((item) => ({
        text: item,
        kind: DATA.classifyItem(item).type,
      }));
    }

    const result = [];
    for (const item of items) {
      const info = DATA.classifyItem(item);
      if (filter === 'veg') {
        if (info.type === 'veg') {
          result.push({ text: item, kind: 'veg' });
        } else if (info.type === 'choice') {
          result.push({ text: info.vegOption, kind: 'veg' });
        }
      } else if (filter === 'nonveg') {
        if (info.type === 'nonveg') {
          result.push({ text: item, kind: 'nonveg' });
        } else if (info.type === 'choice') {
          result.push({ text: info.nonVegOption, kind: 'nonveg' });
        }
      }
    }
    return result;
  }

  function createDishPill(dish) {
    const li = document.createElement('li');
    li.className = 'dish-pill';

    const mark = document.createElement('span');
    mark.className = `food-mark ${dish.kind === 'nonveg' ? 'nonveg' : dish.kind === 'choice' ? 'choice' : ''}`;
    mark.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = dish.text;

    li.appendChild(mark);
    li.appendChild(text);
    return li;
  }

  function renderDayStrip() {
    const todayIndex = new Date().getDay();
    el.dayStrip.innerHTML = '';

    DATA.DAYS.forEach((dayName, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `day-pill ${idx === state.selectedDayIndex ? 'active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === state.selectedDayIndex));

      const shortSpan = document.createElement('span');
      shortSpan.textContent = dayName.slice(0, 3);
      btn.appendChild(shortSpan);

      if (idx === todayIndex) {
        const tag = document.createElement('span');
        tag.className = 'today-tag';
        tag.textContent = 'Today';
        btn.appendChild(tag);
      }

      btn.addEventListener('click', () => {
        state.selectedDayIndex = idx;
        renderDayStrip();
        renderTodayMeals();
      });

      el.dayStrip.appendChild(btn);
    });
  }

  function renderHero() {
    const now = new Date();
    const todayIdx = now.getDay();
    const isSunday = todayIdx === 0;
    const effectiveHoliday = isSunday || state.holidayOverride;

    el.holidayCheckbox.checked = effectiveHoliday;
    el.holidayCheckbox.disabled = isSunday;
    el.holidayLabel.textContent = isSunday ? 'Sunday Timing (Auto)' : 'Holiday Timing';

    const status = TIMER.getMealStatus(now, state.holidayOverride);

    el.liveClock.textContent = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    el.liveHeroCard.classList.toggle('is-serving', status.mode === 'serving');
    el.liveBadgeText.textContent = status.mode === 'serving' ? 'Serving Now' : 'Next Meal';
    el.heroSubLabel.textContent =
      status.mode === 'serving'
        ? `${status.dayName} • Mess Open`
        : status.isTomorrow
          ? 'Mess Closed Today • Up Next'
          : `${status.dayName} • Upcoming`;

    el.heroMealName.textContent = status.mealName;
    el.heroSlotTime.textContent = status.slotLabel;
    el.countdownCaption.textContent = status.mode === 'serving' ? 'Closes in' : 'Starts in';
    el.countdownClock.textContent = status.countdown;

    el.scheduleBadge.textContent =
      status.scheduleType === 'holiday' ? 'Sunday / Holiday Slot' : 'Regular Slot';

    if (status.mode === 'serving') {
      el.heroProgressWrap.classList.remove('hidden');
      el.heroProgressBar.style.width = `${status.progressPercent}%`;
    } else {
      el.heroProgressWrap.classList.add('hidden');
    }

    el.heroPreviewItems.innerHTML = '';
    status.items.forEach((item) => {
      const span = document.createElement('span');
      span.className = 'hero-chip';
      span.textContent = item;
      el.heroPreviewItems.appendChild(span);
    });
  }

  function renderTodayMeals() {
    const now = new Date();
    const todayIdx = now.getDay();
    const isViewingToday = state.selectedDayIndex === todayIdx;
    const dayName = DATA.DAYS[state.selectedDayIndex];
    const daySchedule = TIMER.getDayTimings(
      state.selectedDayIndex,
      isViewingToday ? state.holidayOverride : false
    );
    const liveStatus = isViewingToday ? TIMER.getMealStatus(now, state.holidayOverride) : null;

    el.selectedDayTitle.textContent = isViewingToday ? `Today (${dayName})` : `${dayName} Menu`;
    el.selectedDaySub.textContent =
      daySchedule.type === 'holiday' ? 'Sunday / Holiday Timings' : 'Regular Timings';

    el.todayMealsGrid.innerHTML = '';

    DATA.MEAL_ORDER.forEach((mealKey) => {
      const card = document.createElement('article');
      card.className = 'meal-card';

      let badgeHtml = '';
      if (liveStatus && !liveStatus.isTomorrow && liveStatus.mealKey === mealKey) {
        if (liveStatus.mode === 'serving') {
          card.classList.add('highlight-serving');
          badgeHtml = '<span class="meal-state-tag tag-serving">Live Now</span>';
        } else {
          card.classList.add('highlight-next');
          badgeHtml = '<span class="meal-state-tag tag-next">Up Next</span>';
        }
      }

      const header = document.createElement('div');
      header.className = 'meal-card-header';
      header.innerHTML = `
        <div class="meal-title-wrap">
          <span class="meal-emoji" aria-hidden="true">${MEAL_EMOJIS[mealKey]}</span>
          <div>
            <div class="meal-title">${DATA.MEAL_LABELS[mealKey].name}</div>
            <div class="meal-time-sub">${daySchedule.slots[mealKey].label}</div>
          </div>
        </div>
        ${badgeHtml}
      `;
      card.appendChild(header);

      const ul = document.createElement('ul');
      ul.className = 'dish-list';
      const filtered = filterDishList(DATA.MENU[dayName][mealKey], state.dietFilter);

      if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'muted-text';
        empty.textContent = 'No matching items for this filter.';
        ul.appendChild(empty);
      } else {
        filtered.forEach((dish) => ul.appendChild(createDishPill(dish)));
      }

      card.appendChild(ul);
      el.todayMealsGrid.appendChild(card);
    });
  }

  function renderWeekList() {
    const query = state.weekQuery.trim().toLowerCase();
    const todayName = DATA.DAYS[new Date().getDay()];
    el.weekList.innerHTML = '';

    let matchedDays = 0;

    DATA.DAYS.forEach((dayName) => {
      const dayMeals = DATA.MENU[dayName];
      const mealBlocks = [];

      DATA.MEAL_ORDER.forEach((mealKey) => {
        let dishes = filterDishList(dayMeals[mealKey], state.weekDietFilter);
        if (query) {
          dishes = dishes.filter(
            (d) =>
              d.text.toLowerCase().includes(query) ||
              dayName.toLowerCase().includes(query) ||
              DATA.MEAL_LABELS[mealKey].name.toLowerCase().includes(query)
          );
        }
        if (dishes.length > 0) {
          mealBlocks.push({ mealKey, dishes });
        }
      });

      if (mealBlocks.length === 0) return;
      matchedDays++;

      const card = document.createElement('article');
      card.className = `week-day-card ${dayName === todayName ? 'is-today' : ''}`;

      const head = document.createElement('div');
      head.className = 'week-day-head';
      head.innerHTML = `
        <h4>${dayName}</h4>
        ${dayName === todayName ? '<span class="chip-orange">Today</span>' : `<span class="muted-text">${dayName === 'Sunday' ? 'Holiday Slot' : 'Regular Slot'}</span>`}
      `;
      card.appendChild(head);

      mealBlocks.forEach(({ mealKey, dishes }) => {
        const row = document.createElement('div');
        row.className = 'week-meal-row';

        const label = document.createElement('div');
        label.className = 'week-meal-label';
        label.textContent = DATA.MEAL_LABELS[mealKey].name;
        row.appendChild(label);

        const ul = document.createElement('ul');
        ul.className = 'dish-list';
        dishes.forEach((d) => ul.appendChild(createDishPill(d)));
        row.appendChild(ul);

        card.appendChild(row);
      });

      el.weekList.appendChild(card);
    });

    if (matchedDays === 0) {
      el.weekList.innerHTML =
        '<div class="empty-state">No dishes matched your search. Try "Paneer", "Chicken", "Idli", or clear the filter.</div>';
    }

    el.weekResultCount.textContent = query
      ? `${matchedDays} day${matchedDays === 1 ? '' : 's'} matched`
      : 'December 2026 • 7 Days';
  }

  function setupListeners() {
    // Bottom Navigation
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        state.activeTab = target;
        document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.id === `tab-${target}`);
        });
      });
    });

    // Today Diet Filter
    document
      .querySelectorAll('.diet-btn:not(.week-diet-btn):not(.pref-diet-btn)')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          state.dietFilter = btn.dataset.diet;
          syncDietButtons();
          renderTodayMeals();
        });
      });

    // Week Diet Filter
    document.querySelectorAll('.week-diet-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.weekDietFilter = btn.dataset.diet;
        syncDietButtons();
        renderWeekList();
      });
    });

    // Saved Preference Diet Filter
    document.querySelectorAll('.pref-diet-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const diet = btn.dataset.diet;
        localStorage.setItem('giet_mess_pref_diet', diet);
        state.dietFilter = diet;
        state.weekDietFilter = diet;
        syncDietButtons();
        renderTodayMeals();
        renderWeekList();
      });
    });

    // Week Search
    el.weekSearchInput.addEventListener('input', (e) => {
      state.weekQuery = e.target.value;
      el.clearSearchBtn.classList.toggle('hidden', !state.weekQuery);
      renderWeekList();
    });

    el.clearSearchBtn.addEventListener('click', () => {
      state.weekQuery = '';
      el.weekSearchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      renderWeekList();
    });

    // Holiday Toggle
    el.holidayCheckbox.addEventListener('change', (e) => {
      state.holidayOverride = e.target.checked;
      localStorage.setItem('giet_mess_holiday', String(state.holidayOverride));
      renderHero();
      renderTodayMeals();
    });

    // Theme Toggle
    el.themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      el.installBtn.classList.remove('hidden');
      el.manualInstallBtn.classList.remove('hidden');
    });

    async function triggerInstall() {
      if (!state.deferredPrompt) return;
      state.deferredPrompt.prompt();
      await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      el.installBtn.classList.add('hidden');
      el.manualInstallBtn.classList.add('hidden');
    }

    el.installBtn.addEventListener('click', triggerInstall);
    el.manualInstallBtn.addEventListener('click', triggerInstall);

    // Account & Google Sign-In Modal
    el.authTriggerBtn.addEventListener('click', openAuthModal);
    el.closeAuthModalBtn.addEventListener('click', closeAuthModal);
    el.authModal.addEventListener('click', (e) => {
      if (e.target === el.authModal) closeAuthModal();
    });

    el.googleActionBtn.addEventListener('click', () => {
      el.clientIdConfigDetails.open = true;
      el.googleClientIdInput.focus();
    });

    el.saveClientIdBtn.addEventListener('click', () => {
      const val = el.googleClientIdInput.value.trim();
      if (!val) return;
      AUTH.setClientId(val);
      renderAuthModal();
      initGoogleButton();
    });

    el.clearClientIdBtn.addEventListener('click', () => {
      AUTH.setClientId('');
      renderAuthModal();
    });

    el.localProfileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = AUTH.createGuestStudentProfile(
        el.localNameInput.value,
        el.localEmailInput.value
      );
      AUTH.saveUser(user);
      state.user = user;
      renderAuthTrigger();
      renderAuthModal();
    });

    el.signOutBtn.addEventListener('click', () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.disableAutoSelect();
      }
      AUTH.saveUser(null);
      state.user = null;
      renderAuthTrigger();
      renderAuthModal();
    });
  }

  function syncDietButtons() {
    const pref = localStorage.getItem('giet_mess_pref_diet') || 'all';
    document
      .querySelectorAll('.diet-btn:not(.week-diet-btn):not(.pref-diet-btn)')
      .forEach((b) => b.classList.toggle('active', b.dataset.diet === state.dietFilter));
    document
      .querySelectorAll('.week-diet-btn')
      .forEach((b) => b.classList.toggle('active', b.dataset.diet === state.weekDietFilter));
    document
      .querySelectorAll('.pref-diet-btn')
      .forEach((b) => b.classList.toggle('active', b.dataset.diet === pref));
  }

  function renderAuthTrigger() {
    if (!state.user) {
      el.authTriggerContent.innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/>
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/>
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/>
        </svg>
        <span>Sign in</span>
      `;
      return;
    }

    const firstName = state.user.name.split(' ')[0];
    const initial = firstName.charAt(0).toUpperCase();
    el.authTriggerContent.innerHTML = '';

    if (state.user.picture) {
      const img = document.createElement('img');
      img.src = state.user.picture;
      img.alt = state.user.name;
      img.className = 'mini-avatar';
      el.authTriggerContent.appendChild(img);
    } else {
      const badge = document.createElement('span');
      badge.className = 'mini-avatar';
      badge.textContent = initial;
      el.authTriggerContent.appendChild(badge);
    }

    const label = document.createElement('span');
    label.textContent = firstName;
    el.authTriggerContent.appendChild(label);
  }

  function renderAuthModal() {
    el.currentOriginCode.textContent = window.location.origin;
    const clientId = AUTH.getClientId();
    el.googleClientIdInput.value = clientId;

    if (state.user) {
      el.authSignedOutView.classList.add('hidden');
      el.authSignedInView.classList.remove('hidden');
      el.profileName.textContent = state.user.name;
      el.profileEmail.textContent = state.user.email;
      el.profileProviderBadge.textContent =
        state.user.provider === 'google' ? 'Google Account' : 'Student Profile';

      el.profileAvatar.innerHTML = '';
      if (state.user.picture) {
        const img = document.createElement('img');
        img.src = state.user.picture;
        img.alt = state.user.name;
        el.profileAvatar.appendChild(img);
      } else {
        el.profileAvatar.textContent = state.user.name.charAt(0).toUpperCase();
      }
      el.resetClientWrap.classList.toggle('hidden', !clientId);
      syncDietButtons();
      return;
    }

    el.authSignedInView.classList.add('hidden');
    el.authSignedOutView.classList.remove('hidden');
    el.gsiLiveSection.classList.toggle('hidden', !clientId);
    el.gsiSetupSection.classList.toggle('hidden', Boolean(clientId));
  }

  async function initGoogleButton() {
    const clientId = AUTH.getClientId();
    if (!clientId || state.user) return;
    try {
      const google = await AUTH.loadGoogleGsiScript();
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          const user = AUTH.userFromGoogleCredential(response.credential);
          if (!user) return;
          AUTH.saveUser(user);
          state.user = user;
          renderAuthTrigger();
          renderAuthModal();
        },
      });
      el.gsiButtonContainer.innerHTML = '';
      google.accounts.id.renderButton(el.gsiButtonContainer, {
        theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'filled_black' : 'outline',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 280,
      });
    } catch {
      el.gsiLiveSection.classList.add('hidden');
      el.gsiSetupSection.classList.remove('hidden');
    }
  }

  function openAuthModal() {
    renderAuthModal();
    el.authModal.classList.remove('hidden');
    initGoogleButton();
  }

  function closeAuthModal() {
    el.authModal.classList.add('hidden');
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  function init() {
    initTheme();
    setupListeners();
    syncDietButtons();
    renderAuthTrigger();
    renderDayStrip();
    renderHero();
    renderTodayMeals();
    renderWeekList();
    registerServiceWorker();

    // Update live countdown every second
    setInterval(() => {
      renderHero();
    }, 1000);
  }

  init();
})();
