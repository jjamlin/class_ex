(function () {
  let shopSubTab = 'decor'; // decor | snack | coupon | closet | bag
  let friendSort = 'number'; // number | level
  let studentRoleMonthOffset = 0; // 0: 이번 달
  let previewOverride = null; // { avatar, room } 미리보기용

  function getActiveStudent() {
    const st = window.ClassStore.getState();
    return window.ClassStore.getStudent(st.currentUser.id) || st.students[0];
  }

  // 1. 홈 (나의 파니룸)
  function renderHome(container) {
    const stu = getActiveStudent();
    const st = window.ClassStore.getState();
    const lvl = window.ClassStore.getLevelInfo(stu.exp);
    const weeklyCnt = window.ClassStore.getWeeklyReadingCount(stu.id);
    const totalRead = window.ClassStore.getTotalReadingCount(stu.id);
    const readRank = window.ClassStore.getReadingRank(totalRead);
    const myRole = window.ClassStore.getStudentRole(stu.id);
    const myLogs = st.logs.filter((l) => l.studentId === stu.id).slice(0, 6);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🏠 ${stu.name}의 파니룸</h2>
          <p class="page-desc">아이템과 캐릭터를 드래그해서 내 방을 자유롭게 꾸며보세요! (가구 더블클릭: 치우기)</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="App.navigate('shop')">🛍️ 포인트 상점 가기</button>
          <button class="btn btn-pink" onclick="App.navigate('reading')">📖 독서통장 쓰기</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:18px;">
        <div class="card stat-card">
          <div class="stat-icon" style="background:#eef0ff;">⭐</div>
          <div>
            <div class="stat-value">Lv.${lvl.level}</div>
            <div class="stat-label">${lvl.title} (${lvl.exp}/${lvl.nextExp} EXP)</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:#fff7e0;">🪙</div>
          <div>
            <div class="stat-value">${stu.points} P</div>
            <div class="stat-label">사용 가능한 포인트</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:#dcfce7;">${readRank.icon}</div>
          <div>
            <button class="stat-value tier-link" onclick="ReadingTier.open(event, ${totalRead})">${readRank.name} ›</button>
            <div class="stat-label">이번 주 독서 ${Math.min(weeklyCnt, 5)} / 5회</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:#ffe8f1;">🧹</div>
          <div>
            <div class="stat-value" style="font-size:18px;">${myRole ? myRole.title : '배정 대기'}</div>
            <div class="stat-label">나의 1인 1역</div>
          </div>
        </div>
      </div>

      <div class="grid-2 student-room-layout">
        <div class="card">
          <div class="card-title">
            <span>✨ 나만의 공간</span>
            <select class="select" style="width:auto; padding:5px 10px; font-size:12.5px;" id="status-preset-select">
              ${window.ClassStore.STATUS_PRESETS.map(
                (msg) => `<option value="${window.Paniroom.escapeHTML(msg)}" ${stu.statusMsg === msg ? 'selected' : ''}>${window.Paniroom.escapeHTML(msg)}</option>`
              ).join('')}
            </select>
          </div>
          ${window.Paniroom.renderRoomStage(stu, { editable: true, stageId: 'home-room-stage' })}
          <div style="margin-top:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <span style="font-size:12.5px; color:var(--text-sub);">
              받은 칭찬 스티커: ${stu.stickers.length ? stu.stickers.map((s) => `<span class="badge badge-pink">${s}</span>`).join(' ') : '아직 없어요'}
            </span>
            <button class="btn btn-outline btn-sm" onclick="App.navigate('friends')">👫 우리반 친구들 놀러가기</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>📜 최근 포인트 · 경험치 기록</span></div>
          ${
            myLogs.length === 0
              ? '<p style="color:var(--text-muted); font-size:14px;">아직 활동 기록이 없어요.</p>'
              : myLogs
                  .map(
                    (l) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border);">
                    <div>
                      <div style="font-weight:700; font-size:13.5px;">${window.Paniroom.escapeHTML(l.reason)}</div>
                      <div style="font-size:11.5px; color:var(--text-muted);">${l.date}</div>
                    </div>
                    <div style="text-align:right; font-weight:700; font-size:13px;">
                      <span style="color:${l.points >= 0 ? '#b46900' : '#e11d48'};">${l.points >= 0 ? '+' : ''}${l.points}P</span>
                      ${l.exp ? `<span style="color:var(--primary); margin-left:6px;">+${l.exp}EXP</span>` : ''}
                    </div>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </div>
    `;

    const stage = document.getElementById('home-room-stage');
    window.Paniroom.bindRoomDrag(stage, stu);

    document.getElementById('status-preset-select').addEventListener('change', (e) => {
      stu.statusMsg = e.target.value;
      window.ClassStore.saveState();
      window.App.toast('상태 메시지가 변경되었어요!');
      renderHome(container);
    });
  }

  // 2. 독서통장
  function openJournal(logs) {
    const store = window.ClassStore;
    const escape = window.Paniroom.escapeHTML;
    const dialog = document.createElement('dialog');
    dialog.className = 'modal-card journal';
    dialog.setAttribute('aria-labelledby', 'journal-title');
    dialog.innerHTML = `
      <div class="modal-header">
        <h2 id="journal-title">📚 내가 쓴 독서통장</h2>
        <button class="btn-close" aria-label="닫기" autofocus>✕</button>
      </div>
      <div class="modal-body">
        <div class="journal-nav">
          <button class="btn btn-sm btn-outline" data-prev>‹ 이전 주</button>
          <button class="btn btn-sm btn-primary" data-now>이번 주</button>
          <button class="btn btn-sm btn-outline" data-next>다음 주 ›</button>
        </div>
        <div class="journal-records" aria-live="polite"></div>
      </div>`;
    const records = dialog.querySelector('.journal-records');
    const next = dialog.querySelector('[data-next]');
    let week = 0;
    const size = 5;
    function show(offset, page = 0) {
      week = offset;
      next.disabled = week === 0;
      const { start, end } = store.getWeekBounds(store.offsetDateISO(week * 7));
      const entries = logs.filter(r => r.date >= start && r.date <= end)
        .reverse().sort((a, b) => b.date.localeCompare(a.date));
      const pages = Math.ceil(entries.length / size);
      records.innerHTML = `
        <p>${start} ~ ${end} · ${entries.length}개</p>
        ${entries.slice(page * size, (page + 1) * size).map(r => `
          <details>
            <summary>
              <time datetime="${r.date}">${r.date.slice(5).replace('-', '/')}</time>
              <strong>${escape(r.bookTitle)}</strong>
              <span class="badge ${r.stamped ? 'badge-green' : 'badge-gray'}">${r.stamped ? '💮 확인' : '대기 중'}</span>
            </summary>
            <div><b>문장</b> ${escape(r.sentence)}</div>
            <div><b>감상</b> ${escape(r.thought)}</div>
            <div><b>질문</b> ${escape(r.question)}</div>
          </details>`).join('') || '<p>이 주에 쓴 독서통장이 없어요.</p>'}
        ${pages > 1 ? `<div class="journal-nav">
          <button class="btn btn-sm btn-outline" data-newer ${page === 0 ? 'disabled' : ''}>이전 목록</button>
          ${page + 1} / ${pages}
          <button class="btn btn-sm btn-outline" data-older ${page + 1 === pages ? 'disabled' : ''}>다음 목록</button>
        </div>` : ''}`;
      if (pages > 1) {
        records.querySelector('[data-newer]').onclick = () => show(week, page - 1);
        records.querySelector('[data-older]').onclick = () => show(week, page + 1);
      }
      dialog.scrollTop = 0;
    }
    dialog.querySelector('[data-prev]').onclick = () => show(week - 1);
    dialog.querySelector('[data-now]').onclick = () => show(0);
    next.onclick = () => show(week + 1);
    dialog.querySelector('.btn-close').onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    show(0);
    document.body.appendChild(dialog);
    dialog.showModal();
  }

  function renderReading(container) {
    const stu = getActiveStudent();
    const st = window.ClassStore.getState();
    const { start, end } = window.ClassStore.getWeekBounds();
    const weeklyLogs = st.readingLogs.filter(
      (r) => r.studentId === stu.id && r.date >= start && r.date <= end
    );
    const totalLogs = st.readingLogs.filter((r) => r.studentId === stu.id);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">📖 나의 독서통장</h2>
          <p class="page-desc">일주일에 5번! 오늘의 문장, 감상, 질문을 기록하고 독서 계급을 올려보세요.</p>
        </div>
        ${ReadingTier.badge(stu, totalLogs.length, true)}
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-title">
          <span>🗓️ 이번 주 독서 목표 (${start} ~ ${end})</span>
          <span class="badge ${weeklyLogs.length >= 5 ? 'badge-green' : 'badge-blue'}">
            ${weeklyLogs.length} / 5 완료 ${weeklyLogs.length >= 5 ? '🎉 주간 목표 달성!' : ''}
          </span>
        </div>
        <div class="week-tracker">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `
            <div class="week-dot ${weeklyLogs.length >= n ? 'done' : ''}">
              ${weeklyLogs.length >= n ? '✅' : '📘'} ${n}회차
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="grid-2 reading-layout">
        <div class="card">
          <div class="card-title"><span>✍️ 새 독서통장 작성하기 (+25P, +30EXP)</span></div>
          <form id="reading-form">
            <div class="grid-2" style="gap:10px;">
              <div class="form-group">
                <label class="form-label">책 제목 *</label>
                <input class="input" id="rd-book" required placeholder="예: 어린 왕자" />
              </div>
              <div class="form-group">
                <label class="form-label">지은이</label>
                <input class="input" id="rd-author" placeholder="예: 생텍쥐페리" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">1. 오늘의 문장 (기억에 남는 구절) *</label>
              <textarea class="textarea" id="rd-sentence" required placeholder="책에서 가장 인상 깊었던 문장을 적어보세요."></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">2. 오늘의 감상 (느낀 점) *</label>
              <textarea class="textarea" id="rd-thought" required placeholder="책을 읽고 어떤 생각이 들었나요?"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">3. 오늘의 질문 (궁금한 점) *</label>
              <textarea class="textarea" id="rd-question" required placeholder="친구들이나 선생님과 이야기해보고 싶은 질문을 적어보세요."></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">💾 독서통장 제출하고 포인트 받기</button>
          </form>
        </div>

        ${ReadingTier.board(st.students, stu.id)}
      </div>
      <button type="button" class="card journal-open" aria-haspopup="dialog">
        <strong>📚 내가 쓴 독서통장 (${totalLogs.length})</strong>
        <span>주별 목록 보기 ›</span>
      </button>
    `;

    container.querySelector('.journal-open').onclick = () => openJournal(totalLogs);

    document.getElementById('reading-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const bookTitle = document.getElementById('rd-book').value.trim();
      const author = document.getElementById('rd-author').value.trim();
      const sentence = document.getElementById('rd-sentence').value.trim();
      const thought = document.getElementById('rd-thought').value.trim();
      const question = document.getElementById('rd-question').value.trim();

      st.readingLogs.push({
        id: 'read_' + Date.now(),
        studentId: stu.id,
        date: window.ClassStore.getTodayISO(),
        bookTitle,
        author,
        sentence,
        thought,
        question,
        stamped: false,
        bonusGiven: false
      });

      const res1 = window.ClassStore.awardStudent(stu.id, 25, 30, `독서통장 작성 (${bookTitle})`);
      const newWeekly = window.ClassStore.getWeeklyReadingCount(stu.id);
      let msg = '독서통장 제출 완료! +25P, +30EXP 획득!';

      if (newWeekly === 5) {
        window.ClassStore.awardStudent(stu.id, 60, 60, '주간 독서통장 5회 개근 보너스!');
        msg = '🎉 주 5회 독서 달성! 보너스 +60P 포함 총 +85P 획득!';
      }
      window.App.toast(msg);
      if (res1.leveledUp) window.App.toast(`🎊 축하합니다! Lv.${res1.newLevel}로 레벨업했어요!`, true);
      window.App.renderAll();
    });
  }

  // 3. 점수형 과제 (받아쓰기, 단원평가 등)
  function renderScores(container) {
    const stu = getActiveStudent();
    const st = window.ClassStore.getState();
    const escape = window.Paniroom.escapeHTML;
    const dictation = [], math = [], other = [];
    for (const asg of st.assignments.slice().reverse()) {
      if (asg.type === '받아쓰기') dictation.push(asg);
      else if (asg.type === '수학 단원평가') math.push(asg);
      else other.push(asg);
    }

    function scoreCard(asg) {
      const entries = Object.entries(asg.scores)
        .filter(([, sc]) => sc !== null && sc !== '' && sc !== undefined)
        .map(([sid, sc]) => ({ student: window.ClassStore.getStudent(sid), score: Number(sc) }))
        .filter((x) => x.student)
        .sort((a, b) => b.score - a.score);

      // 동점자 순위 계산
      let currentRank = 1;
      entries.forEach((item, i) => {
        if (i > 0 && item.score < entries[i - 1].score) currentRank = i + 1;
        item.rank = currentRank;
        item.reward =
          item.rank <= 3 ? asg.rewardRule.top3 : item.rank <= 6 ? asg.rewardRule.top6 : asg.rewardRule.base;
      });

      const myEntry = entries.find((e) => e.student.id === stu.id);
      const score = myEntry ? `${myEntry.score} / ${asg.maxScore}점` : '미응시';
      const reward = myEntry ? `${myEntry.rank}등 · ${asg.settled ? '획득' : '예상'} +${myEntry.reward}P` : '';
      const summary = `<span class="score-info">
          <strong>${escape(asg.title)}</strong>
          <small>${asg.date} · ${asg.settled ? '정산 완료' : '정산 대기'}</small>
        </span>
        <span class="score-result"><strong>${score}</strong><small>${reward}</small></span>`;
      if (!st.settings.showFullRanking) return `<div class="score-row">${summary}</div>`;
      return `<details>
        <summary class="score-row" title="전체 순위 보기">${summary}</summary>
        <div class="table-wrap">
          <table aria-label="${escape(asg.title)} 전체 순위">
            <thead><tr><th>순위</th><th>이름</th><th>점수</th><th>순위 보상</th></tr></thead>
            <tbody>${entries.map(e => `<tr class="${e.student.id === stu.id ? 'score-me' : ''}">
              <td>${['🥇','🥈','🥉'][e.rank-1] || e.rank+'등'}</td>
              <td>${escape(e.student.name)}</td><td>${e.score}점</td><td>+${e.reward}P</td>
            </tr>`).join('') || '<tr><td colspan="4">아직 등록된 점수가 없어요.</td></tr>'}</tbody>
          </table>
        </div>
      </details>`;
    }

    function column(title, list) {
      return `<section class="card score-column">
        <h3 class="card-title">${title} <span class="badge badge-blue">${list.length}개</span></h3>
        ${list.map(scoreCard).join('') || '<p class="page-desc">아직 등록된 과제가 없어요.</p>'}
      </section>`;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">📝 나의 점수형 과제</h2>
          <p class="page-desc">${st.settings.showFullRanking
            ? '과제를 누르면 우리 반 전체 순위와 보상을 볼 수 있어요.'
            : '내 점수와 보상을 확인하세요. 전체 순위는 비공개예요.'}</p>
        </div>
      </div>
      <div class="grid-2 score-columns">
        ${column('✏️ 받아쓰기', dictation)}
        ${column('📐 수학 단원평가', math)}
        ${other.length ? column('📝 기타 퀴즈·평가', other) : ''}
      </div>
    `;
  }

  // 4. 꾸미기 & 학급 상점
  const decorCategories = { theme: '테마', avatar: '아바타', wall: '벽지', furniture: '가구', prop: '소품' };
  const furnitureIds = new Set(['prop_bed', 'prop_desk', 'prop_bookshelf', 'prop_piano', 'prop_sofa', 'prop_table', 'prop_cabinet', 'prop_aquarium', 'prop_campfire', 'prop_espresso', 'prop_vanity', 'prop_oven']);
  let decorCategory = 'theme';

  function categoryOf(item) {
    if (item.category === 'theme') return 'theme';
    if (item.category === 'avatar') return 'avatar';
    if (item.slot === 'wall' || item.slot === 'floor') return 'wall';
    return furnitureIds.has(item.id) ? 'furniture' : 'prop';
  }

  function renderShop(container) {
    const stu = getActiveStudent();
    const st = window.ClassStore.getState();

    const previewAvatar = previewOverride ? previewOverride.avatar : stu.avatar;
    const previewRoom = previewOverride ? previewOverride.room : stu.room;

    const shopping = shopSubTab === 'decor';
    const hasRoomLayout = shopping || shopSubTab === 'closet';
    const scrollTop = container.querySelector('.decor-products')?.scrollTop || 0;
    const decorShopItems = window.ClassStore.DECOR_ITEMS.filter(i => !i.starter && categoryOf(i) === decorCategory);
    const ownedDecorItems = window.ClassStore.DECOR_ITEMS.filter((i) => stu.ownedItems.includes(i.id) && categoryOf(i) === decorCategory);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🛍️ 파니룸 꾸미기 & 학급 상점</h2>
          <p class="page-desc">모은 포인트로 아바타·마이룸 아이템을 사고, 간식과 쿠폰도 구매해 보세요!</p>
        </div>
        <span class="status-pill point" style="font-size:15px;">🪙 내 포인트: ${stu.points} P</span>
      </div>

      <div class="tabs">
        <button class="tab-btn ${shopping ? 'active' : ''}" onclick="StudentViews.setShopTab('decor')">✨ 꾸미기 상점</button>
        <button class="tab-btn ${shopSubTab === 'closet' ? 'active' : ''}" onclick="StudentViews.setShopTab('closet')">👕 내 옷장 · 가구함</button>
        <button class="tab-btn ${shopSubTab === 'snack' ? 'active' : ''}" onclick="StudentViews.setShopTab('snack')">🍬 간식 상점</button>
        <button class="tab-btn ${shopSubTab === 'coupon' ? 'active' : ''}" onclick="StudentViews.setShopTab('coupon')">🎟️ 쿠폰 상점</button>
        <button class="tab-btn ${shopSubTab === 'bag' ? 'active' : ''}" onclick="StudentViews.setShopTab('bag')">🎒 내 가방 (${stu.bag.length})</button>
      </div>

      <div class="${hasRoomLayout ? 'decor-layout' : ''}">
      ${
        hasRoomLayout
          ? `
        <div class="card room-preview">
          <div class="card-title">
            <span>🪞 ${previewOverride ? '미리보기 · ' + previewOverride.name : '내 파니룸 실시간 모습'}</span>
            ${
              previewOverride
                ? `<button class="btn btn-outline btn-sm" onclick="StudentViews.clearPreview()">미리보기 초기화</button>`
                : `<span style="font-size:12px; color:var(--text-sub);">가구를 드래그해 이동 / 더블클릭으로 치우기</span>`
            }
          </div>
          ${window.Paniroom.renderRoomStage(stu, {
            editable: !previewOverride,
            stageId: 'shop-room-stage',
            previewAvatar,
            previewRoom
          })}
        </div>
      `
          : ''
      }

      <div id="shop-tab-body"></div>
      </div>
    `;

    if (shopSubTab === 'decor' || shopSubTab === 'closet') {
      if (!previewOverride) {
        window.Paniroom.bindRoomDrag(document.getElementById('shop-room-stage'), stu);
      }
    }

    const bodyEl = document.getElementById('shop-tab-body');

    if (shopping) {
      bodyEl.innerHTML = `
        <div class="decor-tabs" role="group" aria-label="꾸미기 상품 분류">
          ${Object.entries(decorCategories).map(([key,label]) => `
            <button class="tab-btn ${key === decorCategory ? 'active' : ''}" aria-pressed="${key === decorCategory}"
              data-category="${key}">${label}</button>`).join('')}
        </div>
        <div class="decor-products">
          ${decorShopItems
            .map((item) => {
              const owned = stu.ownedItems.includes(item.id);
              return `
                <div class="card shop-item-card ${previewOverride?.id === item.id ? 'previewed' : ''}">
                  <div class="decor-info">
                    <div class="shop-preview-box" ${item.css ? `style="background:${item.css}"` : ''}>${item.icon}</div>
                    <div>
                      <strong>${item.name}</strong>
                      <span class="price-tag">${item.price} P</span>
                      ${item.desc ? `<div style="font-size:11.5px; color:var(--text-sub); margin-top:4px;">${item.desc}</div>` : ''}
                    </div>
                  </div>
                  <div class="decor-actions">
                    <button class="btn btn-outline btn-sm" onclick="StudentViews.previewDecor('${item.id}')">미리보기</button>
                    ${
                      owned
                        ? `<button class="btn btn-green btn-sm" style="flex:1;" disabled>보유중</button>`
                        : `<button class="btn btn-primary btn-sm" style="flex:1;" onclick="StudentViews.buyDecor('${item.id}')">구매</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
      bodyEl.querySelector('.decor-products').scrollTop = scrollTop;
      bodyEl.querySelectorAll('[data-category]').forEach(button => {
        button.onclick = () => {
          if (decorCategory === button.dataset.category) return;
          decorCategory = button.dataset.category;
          previewOverride = null;
          bodyEl.querySelector('.decor-products').scrollTop = 0;
          renderShop(container);
          container.querySelector('.decor-tabs .active').focus({preventScroll:true});
        };
      });
    } else if (shopSubTab === 'closet') {
      bodyEl.innerHTML = `
        <div class="decor-tabs" role="group" aria-label="내 보유 아이템 분류">
          ${Object.entries(decorCategories).map(([key,label]) => `
            <button class="tab-btn ${key === decorCategory ? 'active' : ''}" aria-pressed="${key === decorCategory}"
              data-category="${key}">${label}</button>`).join('')}
        </div>
        <div class="decor-products">
          ${
            ownedDecorItems.length === 0
              ? `<div class="card" style="grid-column:1 / -1; text-align:center; color:var(--text-muted); padding:28px 16px;">
                   아직 보유한 ${decorCategories[decorCategory]} 아이템이 없어요. 꾸미기 상점에서 포인트를 모아 구매해 보세요!
                 </div>`
              : ownedDecorItems
                  .map((item) => {
                    let isEquipped = false;
                    if (item.category === 'avatar') isEquipped = stu.avatar[item.slot] === item.id;
                    else if (item.slot === 'wall' || item.slot === 'floor') isEquipped = stu.room[item.slot] === item.id;

                    return `
                      <div class="card shop-item-card">
                        <div class="decor-info">
                          <div class="shop-preview-box" ${item.css ? `style="background:${item.css}"` : ''}>${item.icon}</div>
                          <div>
                            <strong>${item.name}</strong>
                            ${item.desc ? `<div style="font-size:11.5px; color:var(--text-sub); margin-top:4px;">${item.desc}</div>` : ''}
                          </div>
                        </div>
                        <div class="decor-actions">
                          <button class="btn ${isEquipped ? 'btn-green' : 'btn-primary'} btn-sm" style="flex:1;" onclick="StudentViews.equipDecor('${item.id}')">
                            ${item.category === 'theme' ? '✨ 테마 전체 적용' : item.slot === 'prop' ? '➕ 방에 놓기' : isEquipped ? '✅ 착용중' : '적용하기'}
                          </button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      `;
      bodyEl.querySelector('.decor-products').scrollTop = scrollTop;
      bodyEl.querySelectorAll('[data-category]').forEach(button => {
        button.onclick = () => {
          if (decorCategory === button.dataset.category) return;
          decorCategory = button.dataset.category;
          bodyEl.querySelector('.decor-products').scrollTop = 0;
          renderShop(container);
          container.querySelector('.decor-tabs .active').focus({preventScroll:true});
        };
      });
    } else if (shopSubTab === 'snack' || shopSubTab === 'coupon') {
      const list = st.shopRewards.filter((r) => r.kind === shopSubTab);
      bodyEl.innerHTML = `
        <div class="grid-3">
          ${list
            .map(
              (rew) => `
            <div class="card shop-item-card">
              <div>
                <div class="shop-preview-box">${rew.icon}</div>
                <div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;">
                  <span class="badge ${rew.stock > 0 ? 'badge-green' : 'badge-gray'}">남은 수량: ${rew.stock}개</span>
                  <span class="price-tag">${rew.price} P</span>
                </div>
                <div style="font-weight:700; font-size:16px; margin-top:6px;">${window.Paniroom.escapeHTML(rew.name)}</div>
                <div style="font-size:12.5px; color:var(--text-sub); margin-top:4px;">${window.Paniroom.escapeHTML(rew.desc)}</div>
              </div>
              <button class="btn btn-primary" ${rew.stock <= 0 ? 'disabled' : ''} onclick="StudentViews.buyReward('${rew.id}')">
                ${rew.stock <= 0 ? '품절되었어요' : '포인트로 구매하기'}
              </button>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } else if (shopSubTab === 'bag') {
      bodyEl.innerHTML =
        stu.bag.length === 0
          ? `<div class="card"><p style="color:var(--text-muted);">내 가방이 비어있어요. 간식이나 쿠폰을 구매해 보세요!</p></div>`
          : `
        <div class="grid-3">
          ${stu.bag
            .map(
              (b) => `
            <div class="card shop-item-card">
              <div>
                <div class="shop-preview-box">${b.icon}</div>
                <div style="font-weight:700; font-size:16px; margin-top:10px;">${window.Paniroom.escapeHTML(b.name)}</div>
                <div style="font-size:12px; color:var(--text-muted);">구매일: ${b.boughtAt}</div>
              </div>
              ${
                b.status === 'owned'
                  ? `<button class="btn btn-pink" onclick="StudentViews.requestUseBag('${b.uid}')">🙋 선생님께 사용 요청하기</button>`
                  : b.status === 'requested'
                  ? `<button class="btn btn-yellow" disabled>⏳ 선생님 확인 대기중</button>`
                  : `<button class="btn btn-outline" disabled>✅ 사용 완료</button>`
              }
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }
  }

  // 5. 우리반 친구들
  function renderFriends(container) {
    const st = window.ClassStore.getState();
    const list = st.students.slice().sort((a, b) => {
      if (friendSort === 'level') return b.exp - a.exp;
      return a.number - b.number;
    });

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">👫 우리반 친구들</h2>
          <p class="page-desc">친구 카드를 눌러 방에 놀러 가고 칭찬 스티커도 남겨 보세요!</p>
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn btn-sm ${friendSort === 'number' ? 'btn-primary' : 'btn-outline'}" onclick="StudentViews.setFriendSort('number')">번호순</button>
          <button class="btn btn-sm ${friendSort === 'level' ? 'btn-primary' : 'btn-outline'}" onclick="StudentViews.setFriendSort('level')">레벨순</button>
        </div>
      </div>

      <div class="friends-panel"><div class="friends-grid">
        ${list
          .map((s) => {
            const lvl = window.ClassStore.getLevelInfo(s.exp);
            return `
              <button type="button" class="card friend-card" onclick="StudentViews.visitFriend('${s.id}')">
                <span class="friend-meta">${s.number}번</span>
                ${window.Paniroom.renderAvatarSVG(s.avatar, 64, s.gender)}
                <span class="friend-name">${window.Paniroom.escapeHTML(s.name)} <b>Lv.${lvl.level}</b></span>
                <span class="friend-msg">${window.Paniroom.escapeHTML(s.statusMsg)}</span>
              </button>
            `;
          })
          .join('')}
      </div></div>
    `;
  }

  // 6. 1인 1역
  function renderRoles(container) {
    const monthInfo = window.ClassStore.getMonthInfo(studentRoleMonthOffset);
    const roles = window.ClassStore.getRolesForMonth(monthInfo.key);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🧹 우리반 1인 1역</h2>
          <p class="page-desc">적용 월: <strong>${monthInfo.label}</strong> — 모두가 함께 가꾸는 우리 반!</p>
        </div>
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn" onclick="StudentViews.changeRoleMonth(${studentRoleMonthOffset - 1})">◀ ${window.ClassStore.getMonthInfo(studentRoleMonthOffset - 1).shortLabel}</button>
          <button class="tab-btn active" onclick="StudentViews.changeRoleMonth(${studentRoleMonthOffset})">${monthInfo.shortLabel}</button>
          <button class="tab-btn" onclick="StudentViews.changeRoleMonth(${studentRoleMonthOffset + 1})">${window.ClassStore.getMonthInfo(studentRoleMonthOffset + 1).shortLabel} ▶</button>
        </div>
      </div>

      <div class="grid-3" style="gap:10px;">
        ${roles
          .map((r) => {
            const stu = window.ClassStore.getStudent(r.studentId);
            return `
              <div class="card" style="padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <span class="badge badge-pink" style="font-size:12.5px;">${window.Paniroom.escapeHTML(r.title)}</span>
                <div style="display:flex; align-items:center; gap:6px;">
                  ${stu ? window.Paniroom.renderAvatarSVG(stu.avatar, 32) : ''}
                  <strong style="font-size:14px;">${stu ? `${stu.number}번 ${stu.name}` : '미배정'}</strong>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  // 인터랙션 액션들
  function previewDecor(itemId) {
    const stu = getActiveStudent();
    const item = window.Paniroom.findDecor(itemId);
    if (!item) return;

    const av = JSON.parse(JSON.stringify(stu.avatar));
    const rm = JSON.parse(JSON.stringify(stu.room));

    if (item.category === 'theme') {
      rm.wall = item.wall;
      rm.floor = item.floor;
      rm.items = JSON.parse(JSON.stringify(item.items || []));
    } else if (item.category === 'avatar') av[item.slot] = item.id;
    else if (item.slot === 'wall' || item.slot === 'floor') rm[item.slot] = item.id;
    else if (item.slot === 'prop') window.Paniroom.placeProp(rm, item.id);

    previewOverride = { avatar: av, room: rm, id: item.id, name: item.name };
    window.App.toast(`👀 '${item.name}' 미리보기 중!`);
    window.App.renderMain();
  }

  function clearPreview() {
    previewOverride = null;
    window.App.renderMain();
  }

  function buyDecor(itemId) {
    const stu = getActiveStudent();
    const item = window.Paniroom.findDecor(itemId);
    if (!item || stu.ownedItems.includes(itemId)) return;
    if (stu.points < item.price) {
      window.App.toast(`포인트가 부족해요! (필요: ${item.price}P)`);
      return;
    }

    window.ClassStore.awardStudent(stu.id, -item.price, 0, `꾸미기 구매: ${item.name}`);
    stu.ownedItems.push(itemId);
    if (item.category === 'theme') {
      const bundleIds = [item.wall, item.floor, ...(item.items || []).map((p) => p.id)];
      bundleIds.forEach((bid) => {
        if (bid && !stu.ownedItems.includes(bid)) stu.ownedItems.push(bid);
      });
    }
    previewOverride = null;
    equipDecor(itemId, true);
    window.App.toast(`🎉 '${item.name}'을(를) 구매하고 바로 적용했어요!`);
    window.App.renderAll();
  }

  function equipDecor(itemId, silent = false) {
    const stu = getActiveStudent();
    const item = window.Paniroom.findDecor(itemId);
    if (!item) return;

    if (item.category === 'theme') {
      stu.room.wall = item.wall;
      stu.room.floor = item.floor;
      stu.room.items = JSON.parse(JSON.stringify(item.items || []));
    } else if (item.category === 'avatar') {
      stu.avatar[item.slot] = item.id;
    } else if (item.slot === 'wall' || item.slot === 'floor') {
      stu.room[item.slot] = item.id;
    } else if (item.slot === 'prop') {
      window.Paniroom.placeProp(stu.room, item.id);
    }
    window.ClassStore.saveState();
    if (!silent) {
      window.App.toast(`✨ '${item.name}' 적용 완료!`);
      window.App.renderMain();
    }
  }

  function buyReward(rewardId) {
    const stu = getActiveStudent();
    const st = window.ClassStore.getState();
    const rew = st.shopRewards.find((r) => r.id === rewardId);
    if (!rew || rew.stock <= 0) return;
    if (stu.points < rew.price) {
      window.App.toast(`포인트가 부족해요! (필요: ${rew.price}P)`);
      return;
    }
    rew.stock -= 1;
    window.ClassStore.awardStudent(stu.id, -rew.price, 0, `상점 구매: ${rew.name}`);
    stu.bag.unshift({
      uid: 'bag_' + Date.now(),
      rewardId: rew.id,
      name: rew.name,
      icon: rew.icon,
      kind: rew.kind,
      status: 'owned',
      boughtAt: window.ClassStore.getTodayISO()
    });
    window.ClassStore.saveState();
    window.App.toast(`🎒 '${rew.name}' 구매 완료! 내 가방에서 사용 요청할 수 있어요.`);
    window.App.renderAll();
  }

  function requestUseBag(uid) {
    const stu = getActiveStudent();
    const item = stu.bag.find((b) => b.uid === uid);
    if (!item || item.status !== 'owned') return;
    item.status = 'requested';
    window.ClassStore.saveState();
    window.App.toast('🙋 선생님께 사용 요청을 보냈어요!');
    window.App.renderMain();
  }

  function visitFriend(studentId) {
    const friend = window.ClassStore.getStudent(studentId);
    if (!friend) return;
    const lvl = window.ClassStore.getLevelInfo(friend.exp);

    const body = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
        <div>
          <span class="badge badge-blue">Lv.${lvl.level} ${lvl.title}</span>
        </div>
        <span style="font-size:13px; color:var(--text-sub);">${window.Paniroom.escapeHTML(friend.statusMsg)}</span>
      </div>
      ${window.Paniroom.renderRoomStage(friend, { editable: false, stageId: 'visit-room-stage' })}
      <div style="margin-top:14px;">
        <div style="font-weight:700; font-size:13.5px; margin-bottom:8px;">💌 친구 방에 칭찬 스티커 남기기:</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${['멋져요! 👍', '독서왕! 📚', '방이 예뻐요! ✨', '최고예요! 🌟']
            .map(
              (stkr) => `<button class="btn btn-outline btn-sm" onclick="StudentViews.sendSticker('${friend.id}', '${stkr}')">${stkr}</button>`
            )
            .join('')}
        </div>
      </div>
    `;
    window.App.openModal('common-modal', `🏡 ${friend.name}의 파니룸`, body);
  }

  function sendSticker(friendId, sticker) {
    const friend = window.ClassStore.getStudent(friendId);
    if (!friend) return;
    if (!friend.stickers.includes(sticker)) friend.stickers.push(sticker);
    window.ClassStore.saveState();
    window.App.toast(`${friend.name}에게 '${sticker}' 스티커를 붙였어요!`);
    window.App.closeModal('common-modal');
    window.App.renderMain();
  }

  window.StudentViews = {
    renderHome,
    renderReading,
    renderScores,
    renderShop,
    renderFriends,
    renderRoles,
    changeRoleMonth: (offset) => {
      studentRoleMonthOffset = offset;
      window.App.renderMain();
    },
    setShopTab: (t) => {
      shopSubTab = t;
      previewOverride = null;
      window.App.renderMain();
    },
    setFriendSort: (s) => {
      friendSort = s;
      window.App.renderMain();
    },
    previewDecor,
    clearPreview,
    buyDecor,
    equipDecor,
    buyReward,
    requestUseBag,
    visitFriend,
    sendSticker
  };
})();
