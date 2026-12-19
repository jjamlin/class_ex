(function () {
  let currentRoute = 'home';

  const STUDENT_MENUS = [
    { id: 'home', icon: '🏠', label: '나의 파니룸' },
    { id: 'reading', icon: '📖', label: '독서통장' },
    { id: 'scores', icon: '📝', label: '점수형 과제' },
    { id: 'shop', icon: '🛍️', label: '꾸미기 · 상점' },
    { id: 'friends', icon: '👫', label: '우리반 친구들' },
    { id: 'roles', icon: '🧹', label: '1인 1역' }
  ];

  const TEACHER_MENUS = [
    { id: 't_home', icon: '🍎', label: '교사 홈' },
    { id: 't_scores', icon: '📝', label: '점수형 과제 관리' },
    { id: 't_reading', icon: '📖', label: '독서통장 관리' },
    { id: 't_shop', icon: '🎁', label: '상점 · 승인 관리' },
    { id: 't_roles', icon: '🧹', label: '1인 1역 관리' },
    { id: 'friends', icon: '👫', label: '우리반 친구들 보기' }
  ];

  function renderTopbar() {
    const st = window.ClassStore.getState();
    const bar = document.getElementById('user-status-bar');
    document.getElementById('class-name-label').textContent = st.className;

    if (st.currentUser.role === 'teacher') {
      bar.innerHTML = `
        <span class="status-pill teacher">🍎 선생님 모드 (관리자)</span>
      `;
    } else {
      const stu = window.ClassStore.getStudent(st.currentUser.id) || st.students[0];
      const lvl = window.ClassStore.getLevelInfo(stu.exp);
      bar.innerHTML = `
        <span class="status-pill">👋 ${stu.number}번 ${stu.name}</span>
        <span class="status-pill level">
          ⭐ Lv.${lvl.level}
          <span class="exp-mini-bar"><span class="exp-mini-fill" style="width:${lvl.progressPct}%"></span></span>
        </span>
        <span class="status-pill point">🪙 ${stu.points} P</span>
        ${ReadingTier.badge(stu, window.ClassStore.getTotalReadingCount(stu.id))}
      `;
    }
  }

  function renderSidebar() {
    const st = window.ClassStore.getState();
    const nav = document.getElementById('sidebar-nav');
    const isTeacher = st.currentUser.role === 'teacher';
    const menus = isTeacher ? TEACHER_MENUS : STUDENT_MENUS;

    // 교사 승인 대기 건수
    let pendingCount = 0;
    st.students.forEach((s) => {
      s.bag.forEach((b) => {
        if (b.status === 'requested') pendingCount++;
      });
    });

    nav.innerHTML = `
      <div class="nav-section-title">${isTeacher ? '교사 관리 메뉴' : '학생 메뉴'}</div>
      ${menus
        .map(
          (m) => `
        <button class="nav-item ${currentRoute === m.id ? 'active' : ''}" onclick="App.navigate('${m.id}')">
          <span>${m.icon}</span>
          <span>${m.label}</span>
          ${m.id === 't_shop' && pendingCount > 0 ? `<span class="nav-badge">${pendingCount}</span>` : ''}
        </button>
      `
        )
        .join('')}
    `;
  }

  function renderMain() {
    const container = document.getElementById('main-content');
    const st = window.ClassStore.getState();

    if (st.currentUser.role === 'teacher' && !currentRoute.startsWith('t_') && currentRoute !== 'friends') {
      currentRoute = 't_home';
    }
    if (st.currentUser.role === 'student' && currentRoute.startsWith('t_')) {
      currentRoute = 'home';
    }

    switch (currentRoute) {
      case 'home':
        window.StudentViews.renderHome(container);
        break;
      case 'reading':
        window.StudentViews.renderReading(container);
        break;
      case 'scores':
        window.StudentViews.renderScores(container);
        break;
      case 'shop':
        window.StudentViews.renderShop(container);
        break;
      case 'friends':
        window.StudentViews.renderFriends(container);
        break;
      case 'roles':
        window.StudentViews.renderRoles(container);
        break;
      case 't_home':
        window.TeacherViews.renderTeacherHome(container);
        break;
      case 't_scores':
        window.TeacherViews.renderTeacherScores(container);
        break;
      case 't_reading':
        window.TeacherViews.renderTeacherReading(container);
        break;
      case 't_shop':
        window.TeacherViews.renderTeacherShop(container);
        break;
      case 't_roles':
        window.TeacherViews.renderTeacherRoles(container);
        break;
      default:
        window.StudentViews.renderHome(container);
    }
  }

  function renderAll() {
    renderTopbar();
    renderSidebar();
    renderMain();
  }

  function navigate(route) {
    currentRoute = route;
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLoginModal() {
    const st = window.ClassStore.getState();
    const body = document.getElementById('login-modal-body');

    body.innerHTML = `
      <div style="margin-bottom:18px;">
        <button class="btn btn-green" style="width:100%; padding:14px; font-size:16px;" onclick="App.switchUser('teacher')">
          🍎 선생님(관리자) 모드로 입장하기
        </button>
      </div>
      <div style="font-weight:700; margin-bottom:10px; color:var(--text-sub);">👧 우리반 학생으로 입장하기</div>
      <div class="grid-3">
        ${st.students
          .map((s) => {
            const lvl = window.ClassStore.getLevelInfo(s.exp);
            const active = st.currentUser.role === 'student' && st.currentUser.id === s.id;
            return `
              <div class="card friend-card" style="${active ? 'border-color:var(--primary); background:var(--bg-soft);' : ''}"
                   onclick="App.switchUser('student', '${s.id}')">
                ${window.Paniroom.renderAvatarSVG(s.avatar, 64)}
                <div style="font-weight:700; margin-top:6px;">${s.number}번 ${s.name}</div>
                <div style="font-size:12px; color:var(--text-sub);">Lv.${lvl.level} · ${s.points}P</div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
    document.getElementById('login-modal').classList.remove('hidden');
  }

  function switchUser(role, studentId) {
    const st = window.ClassStore.getState();
    st.currentUser = role === 'teacher' ? { role: 'teacher', id: 'teacher' } : { role: 'student', id: studentId };
    window.ClassStore.saveState();
    closeModal('login-modal');
    currentRoute = role === 'teacher' ? 't_home' : 'home';
    renderAll();
    toast(role === 'teacher' ? '🍎 선생님 모드로 전환했어요.' : `👋 ${window.ClassStore.getStudent(studentId).name} 학생으로 입장했어요!`);
  }

  function openModal(modalId, title, htmlBody) {
    if (modalId === 'common-modal') {
      document.getElementById('common-modal-title').textContent = title;
      document.getElementById('common-modal-body').innerHTML = htmlBody;
    }
    document.getElementById(modalId).classList.remove('hidden');
  }

  function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
  }

  function toast(message, isLevelUp = false) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${isLevelUp ? 'levelup' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function renderEntryScreen(mode = 'role') {
    const st = window.ClassStore.getState();
    const titleEl = document.getElementById('entry-class-name');
    if (titleEl) titleEl.textContent = st.className;

    const body = document.getElementById('entry-body');
    if (!body) return;

    if (mode === 'student') {
      body.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
          <button class="btn btn-outline btn-sm" onclick="App.showEntry('role')">← 뒤로 가기</button>
          <strong style="color:var(--text-sub); font-size:14px;">내 이름을 눌러 입장하세요!</strong>
          <span style="width:76px;"></span>
        </div>
        <div class="entry-student-grid">
          ${st.students
            .map((s) => {
              const lvl = window.ClassStore.getLevelInfo(s.exp);
              return `
                <button type="button" class="card friend-card" style="padding:12px 8px; width:100%;"
                        onclick="App.enterAs('student', '${s.id}')">
                  ${window.Paniroom.renderAvatarSVG(s.avatar, 56, s.gender)}
                  <div style="font-weight:700; margin-top:4px; font-size:13.5px;">${s.number}번 ${s.name}</div>
                  <div style="font-size:11px; color:var(--text-sub);">Lv.${lvl.level}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="entry-choice-grid">
          <button type="button" class="entry-role-btn teacher" onclick="App.enterAs('teacher')">
            <span class="entry-role-icon">🍎</span>
            <span class="entry-role-label">교사 입장</span>
            <span class="entry-role-desc">과제 · 독서통장 · 상점 · 1인 1역 관리</span>
          </button>
          <button type="button" class="entry-role-btn student" onclick="App.showEntry('student')">
            <span class="entry-role-icon">👧</span>
            <span class="entry-role-label">학생 입장</span>
            <span class="entry-role-desc">나의 파니룸 · 독서통장 · 상점 · 친구들</span>
          </button>
        </div>
      `;
    }
  }

  function showEntry(mode = 'role') {
    document.getElementById('entry-screen').classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
    renderEntryScreen(mode);
  }

  function enterAs(role, studentId) {
    document.getElementById('entry-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    switchUser(role, studentId);
  }

  window.App = {
    navigate,
    renderAll,
    renderMain,
    openLoginModal,
    switchUser,
    showEntry,
    enterAs,
    openModal,
    closeModal,
    toast
  };

  document.addEventListener('DOMContentLoaded', () => {
    showEntry('role');
  });
})();
