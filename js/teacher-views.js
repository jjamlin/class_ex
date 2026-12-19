(function () {
  let selectedAssignmentId = null;
  let readingWeekOffset = 0; // 0: 이번 주, -1: 저번 주, +1: 다음 주
  let roleMonthOffset = 0; // 0: 이번 달, -1: 이전 달, +1: 다음 달

  function getWeekBoundsByOffset(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset * 7);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return window.ClassStore.getWeekBounds(iso);
  }

  function getWeekLabel(offset) {
    if (offset === 0) return '이번 주';
    if (offset === -1) return '저번 주';
    if (offset === 1) return '다음 주';
    return offset < 0 ? `${Math.abs(offset)}주 전` : `${offset}주 후`;
  }

  function getPendingRequests() {
    const st = window.ClassStore.getState();
    const list = [];
    st.students.forEach((stu) => {
      stu.bag.forEach((b) => {
        if (b.status === 'requested') {
          list.push({ student: stu, item: b });
        }
      });
    });
    return list;
  }

  // 1. 교사 홈
  function renderTeacherHome(container) {
    const st = window.ClassStore.getState();
    const pending = getPendingRequests();
    const weeklyGoalMet = st.students.filter((s) => window.ClassStore.getWeeklyReadingCount(s.id) >= 5).length;
    const unsettledAsg = st.assignments.filter((a) => !a.settled).length;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🍎 선생님 학급 경영 대시보드</h2>
          <p class="page-desc">과제 정산, 독서통장 확인, 상점 승인, 1인 1역을 한 곳에서 관리하세요.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="TeacherViews.exportBackup()">💾 데이터 백업</button>
          <button class="btn btn-outline btn-sm" onclick="TeacherViews.resetDemo()">🔄 초기 샘플 복원</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:20px;">
        <div class="card stat-card">
          <div class="stat-icon" style="background:#eef0ff;">👧🏻</div>
          <div>
            <div class="stat-value">${st.students.length}명</div>
            <div class="stat-label">우리반 학생</div>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon" style="background:#dcfce7;">📖</div>
          <div>
            <div class="stat-value">${weeklyGoalMet} / ${st.students.length}명</div>
            <div class="stat-label">이번 주 독서 5회 달성</div>
          </div>
        </div>
        <button class="card stat-card home-list" aria-haspopup="dialog" data-pending>
          <span class="stat-icon" style="background:#ffe8f1;">🎟️</span>
          <span><span class="stat-value">${pending.length}건</span>
            <span class="stat-label">간식·쿠폰 승인 대기</span></span>
        </button>
        <button class="card stat-card home-list" aria-haspopup="dialog" data-scores>
          <span class="stat-icon" style="background:#fff7e0;">📝</span>
          <span><span class="stat-value">미정산 ${unsettledAsg}건</span>
            <span class="stat-label">점수형 과제 현황</span></span>
        </button>
      </div>
      ${studentManagement(st)}
    `;
    container.querySelector('[data-pending]').onclick = openPending;
    container.querySelector('[data-scores]').onclick = openScoreStatus;
    container.querySelectorAll('[data-student-gender]').forEach(select => {
      select.onchange = () => {
        const student = window.ClassStore.getStudent(select.dataset.studentGender);
        if (!student) return;
        student.gender = select.value;
        window.ClassStore.saveState();
      };
    });
  }

  function openPending() {
    const pending = getPendingRequests();
    const escape = window.Paniroom.escapeHTML;
    const rows = pending.map(({ student, item }, index) => `
      <div class="home-status-row">
        <div><strong>${student.number}번 ${escape(student.name)}</strong> · ${item.icon} ${escape(item.name)}</div>
        <button class="btn btn-green btn-sm" data-request="${index}">지급 완료</button>
      </div>`).join('');
    window.App.openModal('common-modal', `간식·쿠폰 승인 대기 (${pending.length}건)`, `
      ${rows || '<p>현재 대기 중인 사용 요청이 없습니다.</p>'}
      <button class="btn btn-outline status-manage" onclick="App.closeModal('common-modal'); App.navigate('t_shop')">상점 · 승인 관리 →</button>
    `);
    document.querySelectorAll('#common-modal-body [data-request]').forEach(button => {
      button.onclick = () => {
        const { student, item } = pending[button.dataset.request];
        approveBag(student.id, item.uid);
        openPending();
      };
    });
  }

  function openScoreStatus() {
    const assignments = window.ClassStore.getState().assignments.slice().reverse();
    const escape = window.Paniroom.escapeHTML;
    const rows = assignments.map(a => `
      <div class="home-status-row">
        <div><span class="badge badge-blue">${escape(a.type)}</span> <strong>${escape(a.title)}</strong></div>
        <span class="badge ${a.settled ? 'badge-green' : 'badge-yellow'}">${a.settled ? '정산 완료' : '미정산'}</span>
      </div>`).join('');
    window.App.openModal('common-modal', `점수형 과제 현황 (${assignments.length}건)`, `
      ${rows || '<p>등록된 점수형 과제가 없습니다.</p>'}
      <button class="btn btn-outline status-manage">점수형 과제 관리 →</button>
    `);
    document.querySelector('#common-modal-body .status-manage').onclick = () => {
      selectedAssignmentId = null;
      window.App.closeModal('common-modal');
      window.App.navigate('t_scores');
    };
  }

  // 2. 점수형 과제 관리 (목록 → 제목 클릭 시 점수 입력 상세)
  function renderTeacherScores(container) {
    const st = window.ClassStore.getState();

    if (selectedAssignmentId) {
      const asg = st.assignments.find((a) => a.id === selectedAssignmentId);
      if (!asg) {
        selectedAssignmentId = null;
      } else {
        container.innerHTML = `
          <div class="page-header">
            <div>
              <button class="btn btn-outline btn-sm" style="margin-bottom:8px;" onclick="TeacherViews.selectAssignment(null)">← 시험 목록으로</button>
              <h2 class="page-title">
                <span class="badge badge-blue" style="font-size:14px;">${window.Paniroom.escapeHTML(asg.type)}</span>
                ${window.Paniroom.escapeHTML(asg.title)}
              </h2>
              <p class="page-desc">${asg.date} · 만점 ${asg.maxScore}점 · 보상: 1~3등 +${asg.rewardRule.top3}P / 4~6등 +${asg.rewardRule.top6}P / 기본 +${asg.rewardRule.base}P</p>
            </div>
            <span class="badge ${asg.settled ? 'badge-green' : 'badge-yellow'}" style="font-size:14px; padding:7px 14px;">
              ${asg.settled ? '✅ 정산 완료' : '⏳ 미정산'}
            </span>
          </div>

          <div class="card">
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>번호</th><th>이름</th><th>점수 입력 (빈칸: 미응시)</th></tr>
                </thead>
                <tbody>
                  ${st.students
                    .map(
                      (s) => `
                    <tr>
                      <td>${s.number}</td>
                      <td><strong>${s.name}</strong></td>
                      <td>
                        <input type="number" class="input score-input" data-asg="${asg.id}" data-stu="${s.id}"
                               style="max-width:130px; padding:6px 10px;"
                               min="0" max="${asg.maxScore}"
                               value="${asg.scores[s.id] !== undefined && asg.scores[s.id] !== null ? asg.scores[s.id] : ''}" />
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px; flex-wrap:wrap;">
              <button class="btn btn-outline" onclick="TeacherViews.saveScores('${asg.id}')">💾 점수 임시저장</button>
              <button class="btn btn-primary" ${asg.settled ? 'disabled' : ''} onclick="TeacherViews.settleAssignment('${asg.id}')">
                ${asg.settled ? '정산 완료됨' : '🏆 순위 계산 및 포인트 일괄 지급'}
              </button>
            </div>
          </div>
        `;
        return;
      }
    }

    const renderAsgCard = (asg) => {
      const enteredCount = st.students.filter(
        (s) => asg.scores[s.id] !== undefined && asg.scores[s.id] !== null && asg.scores[s.id] !== ''
      ).length;
      return `
        <div class="card" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding:14px 16px;"
             onclick="TeacherViews.selectAssignment('${asg.id}')">
          <div>
            <strong style="font-size:16px; color:var(--text-main); display:block;">${window.Paniroom.escapeHTML(asg.title)}</strong>
            <span style="font-size:12px; color:var(--text-muted);">${asg.date} · 입력 ${enteredCount}/${st.students.length}명</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="badge ${asg.settled ? 'badge-green' : 'badge-yellow'}">${asg.settled ? '✅ 정산 완료' : '⏳ 미정산'}</span>
            <span style="color:var(--primary); font-weight:700; font-size:13px;">입력 →</span>
          </div>
        </div>
      `;
    };

    const reversedAsgs = st.assignments.slice().reverse();
    const dictationList = reversedAsgs.filter((a) => a.type === '받아쓰기');
    const mathList = reversedAsgs.filter((a) => a.type === '수학 단원평가');
    const otherList = reversedAsgs.filter((a) => a.type !== '받아쓰기' && a.type !== '수학 단원평가');

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">📝 점수형 과제 관리</h2>
          <p class="page-desc">시험 제목을 클릭하면 학생별 점수를 입력하고 순위 포인트를 지급할 수 있어요.</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <label style="display:flex; align-items:center; gap:6px; font-size:13.5px; font-weight:700; cursor:pointer;">
            <input type="checkbox" id="toggle-full-ranking" ${st.settings.showFullRanking ? 'checked' : ''} />
            학생에게 전체 순위표 공개
          </label>
          <button class="btn btn-primary" onclick="TeacherViews.openNewAssignmentModal()">➕ 새 과제 만들기</button>
        </div>
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="card" style="background:#fafbff;">
          <div class="card-title">
            <span>✏️ 받아쓰기 (${dictationList.length})</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${
              dictationList.length === 0
                ? '<p style="color:var(--text-muted); font-size:13.5px;">등록된 받아쓰기가 없습니다.</p>'
                : dictationList.map(renderAsgCard).join('')
            }
          </div>
        </div>

        <div class="card" style="background:#fafbff;">
          <div class="card-title">
            <span>📐 수학 단원평가 (${mathList.length})</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${
              mathList.length === 0
                ? '<p style="color:var(--text-muted); font-size:13.5px;">등록된 수학 단원평가가 없습니다.</p>'
                : mathList.map(renderAsgCard).join('')
            }
          </div>
        </div>
      </div>

      ${
        otherList.length > 0
          ? `
        <div class="card" style="margin-top:18px; background:#fafbff;">
          <div class="card-title"><span>📌 기타 퀴즈 · 평가 (${otherList.length})</span></div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${otherList.map(renderAsgCard).join('')}
          </div>
        </div>
      `
          : ''
      }
    `;

    document.getElementById('toggle-full-ranking').addEventListener('change', (e) => {
      st.settings.showFullRanking = e.target.checked;
      window.ClassStore.saveState();
      window.App.toast(e.target.checked ? '전체 순위표가 학생에게 공개됩니다.' : '본인 점수와 순위만 표시됩니다.');
    });
  }

  // 3. 독서통장 관리
  function renderReadingLogCardHTML(r, stu, fromModalStudentId) {
    return `
      <div style="border:1.5px solid var(--border); border-radius:12px; padding:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <div>
            <strong>${stu ? stu.name : '학생'}</strong>
            <span class="badge badge-blue" style="margin-left:6px;">📘 ${window.Paniroom.escapeHTML(r.bookTitle)}</span>
            <span style="font-size:12px; color:var(--text-muted); margin-left:6px;">${r.date}</span>
          </div>
          ${
            r.stamped
              ? `<span class="badge badge-green">💮 도장 완료</span>`
              : `<button class="btn btn-pink btn-sm" onclick="TeacherViews.stampReading('${r.id}', '${fromModalStudentId || ''}')">💮 도장 찍기 (+15P 보너스)</button>`
          }
        </div>
        <div style="font-size:13px; color:var(--text-sub);">
          <div><strong>오늘의 문장:</strong> ${window.Paniroom.escapeHTML(r.sentence)}</div>
          <div><strong>오늘의 감상:</strong> ${window.Paniroom.escapeHTML(r.thought)}</div>
          <div><strong>오늘의 질문:</strong> ${window.Paniroom.escapeHTML(r.question)}</div>
        </div>
      </div>
    `;
  }

  function renderTeacherReading(container) {
    const st = window.ClassStore.getState();
    const { start, end } = getWeekBoundsByOffset(readingWeekOffset);
    const weekLabel = getWeekLabel(readingWeekOffset);
    const weekLogs = st.readingLogs.filter((r) => r.date >= start && r.date <= end);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">📖 독서통장 관리</h2>
          <p class="page-desc">주간을 이동하고 학생 이름을 눌러 새 창에서 독서통장을 확인하세요.</p>
        </div>
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn" onclick="TeacherViews.changeReadingWeek(${readingWeekOffset - 1})">◀ 저번 주</button>
          <button class="tab-btn ${readingWeekOffset === 0 ? 'active' : ''}" onclick="TeacherViews.changeReadingWeek(0)">이번 주</button>
          <button class="tab-btn" onclick="TeacherViews.changeReadingWeek(${readingWeekOffset + 1})">다음 주 ▶</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px; padding:12px 18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--bg-soft);">
        <div>
          <span class="badge badge-blue" style="font-size:13px;">🗓️ ${weekLabel}</span>
          <strong style="margin-left:8px; font-size:15px;">${start} ~ ${end}</strong>
        </div>
        <span style="font-size:13px; color:var(--text-sub); font-weight:700;">해당 주 전체 제출: ${weekLogs.length}건</span>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-title">
          <span>📊 학생별 주간 달성 현황 (목표: 주 5회)</span>
          <span style="font-size:12.5px; color:var(--text-sub);">※ 학생 이름을 클릭하면 새 창에서 독서통장을 볼 수 있어요</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>번호</th><th>이름 (클릭)</th><th>${weekLabel} 달성</th><th>누적 권수</th><th>독서 계급</th></tr>
            </thead>
            <tbody>
              ${st.students
                .map((s) => {
                  const w = weekLogs.filter((r) => r.studentId === s.id).length;
                  const t = window.ClassStore.getTotalReadingCount(s.id);
                  return `
                    <tr>
                      <td>${s.number}</td>
                      <td>
                        <button type="button"
                                onclick="TeacherViews.openStudentReadingModal('${s.id}')"
                                style="background:none; border:none; padding:0; font-family:inherit; font-size:14px; font-weight:700; color:var(--primary-dark); cursor:pointer; text-decoration:underline;">
                          ${s.name}
                        </button>
                      </td>
                      <td>
                        <span class="badge ${w >= 5 ? 'badge-green' : 'badge-yellow'}">${w} / 5회</span>
                      </td>
                      <td>${t}권</td>
                      <td>${ReadingTier.badge(s, t)}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function openStudentReadingModal(studentId) {
    const st = window.ClassStore.getState();
    const stu = window.ClassStore.getStudent(studentId);
    if (!stu) return;

    const { start, end } = getWeekBoundsByOffset(readingWeekOffset);
    const weekLabel = getWeekLabel(readingWeekOffset);
    const logs = st.readingLogs
      .filter((r) => r.studentId === stu.id && r.date >= start && r.date <= end)
      .slice()
      .reverse();

    const total = window.ClassStore.getTotalReadingCount(stu.id);

    const body = `
      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:14px; padding:10px 14px; background:var(--bg-soft); border-radius:12px;">
        <div>
          <span class="badge badge-blue">${weekLabel} (${start} ~ ${end})</span>
          ${ReadingTier.badge(stu, total)}
        </div>
        <strong style="font-size:13.5px;">이번 주 ${logs.length} / 5회 · 누적 ${total}권</strong>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        ${
          logs.length === 0
            ? `<p style="color:var(--text-muted); font-size:14px; text-align:center; padding:20px 0;">${stu.name} 학생이 ${weekLabel}에 제출한 독서통장이 없습니다.</p>`
            : logs.map((r) => renderReadingLogCardHTML(r, stu, stu.id)).join('')
        }
      </div>
    `;

    window.App.openModal('common-modal', `📖 ${stu.number}번 ${stu.name}의 독서통장`, body);
  }

  // 4. 상점 & 보상 승인 관리
  function renderTeacherShop(container) {
    const pending = getPendingRequests();
    const snackPending = pending.filter((p) => p.item.kind === 'snack');
    const couponPending = pending.filter((p) => p.item.kind !== 'snack');

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🎁 상점 & 보상 승인 관리</h2>
          <p class="page-desc">학생들의 간식·쿠폰 사용 요청을 확인하고 승인 완료 처리하세요.</p>
        </div>
        <button class="btn btn-primary" onclick="TeacherViews.openRewardCatalogModal()">📋 간식 · 쿠폰 목록</button>
      </div>

      <div class="grid-2" style="align-items:start;">
        ${[
          { title: '🍬 간식 승인 대기', list: snackPending, empty: '대기 중인 간식 요청이 없습니다.' },
          { title: '🎟️ 쿠폰 승인 대기', list: couponPending, empty: '대기 중인 쿠폰 요청이 없습니다.' }
        ]
          .map(
            (group) => `
          <div class="card" style="background:#fafbff;">
            <div class="card-title"><span>${group.title} (${group.list.length}건)</span></div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${
                group.list.length === 0
                  ? `<p style="color:var(--text-muted); font-size:13.5px;">${group.empty}</p>`
                  : group.list
                      .map(
                        ({ student, item }) => `
                      <div class="card" style="padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                        <div>
                          <div><strong>${student.number}번 ${student.name}</strong></div>
                          <div style="font-size:14px; margin-top:2px;">${item.icon} ${window.Paniroom.escapeHTML(item.name)}</div>
                          <div style="font-size:11.5px; color:var(--text-muted);">구매일: ${item.boughtAt}</div>
                        </div>
                        <button class="btn btn-green btn-sm" onclick="TeacherViews.approveBag('${student.id}', '${item.uid}')">✅ 지급/사용 완료</button>
                      </div>
                    `
                      )
                      .join('')
              }
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function openRewardCatalogModal(showAddForm = false) {
    const st = window.ClassStore.getState();
    const snacks = st.shopRewards.filter((r) => r.kind === 'snack');
    const coupons = st.shopRewards.filter((r) => r.kind === 'coupon');

    const body = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
        <span style="font-size:13.5px; color:var(--text-sub);">등록된 간식(${snacks.length}) · 쿠폰(${coupons.length}) 재고를 관리하거나 새 상품을 추가할 수 있어요.</span>
        <button class="btn btn-primary btn-sm" onclick="TeacherViews.openRewardCatalogModal(${!showAddForm})">
          ${showAddForm ? '▲ 등록 창 닫기' : '➕ 새 간식/쿠폰 등록'}
        </button>
      </div>

      ${
        showAddForm
          ? `
        <form id="modal-new-rew-form" style="background:var(--bg-soft); padding:14px; border-radius:14px; margin-bottom:16px; border:1.5px solid var(--border);">
          <div class="grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label">종류</label>
              <select class="select" id="rew-kind">
                <option value="snack">🍬 간식</option>
                <option value="coupon">🎟️ 쿠폰</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">아이콘 이모지</label>
              <input class="input" id="rew-icon" value="🍭" />
            </div>
            <div class="form-group">
              <label class="form-label">상품명 *</label>
              <input class="input" id="rew-name" required placeholder="예: 츄파춥스 1개" />
            </div>
            <div class="form-group">
              <label class="form-label">설명</label>
              <input class="input" id="rew-desc" placeholder="간단한 설명" />
            </div>
            <div class="form-group">
              <label class="form-label">가격 (포인트)</label>
              <input type="number" class="input" id="rew-price" value="120" required />
            </div>
            <div class="form-group">
              <label class="form-label">재고 수량</label>
              <input type="number" class="input" id="rew-stock" value="10" required />
            </div>
          </div>
          <button type="submit" class="btn btn-green" style="width:100%;">💾 상점에 등록하기</button>
        </form>
      `
          : ''
      }

      <div class="grid-2" style="align-items:start;">
        ${[
          { title: '🍬 간식 목록', items: snacks, empty: '등록된 간식이 없습니다.' },
          { title: '🎟️ 쿠폰 목록', items: coupons, empty: '등록된 쿠폰이 없습니다.' }
        ]
          .map(
            (group) => `
          <div style="background:#fafbff; border:1.5px solid var(--border); border-radius:14px; padding:14px;">
            <div style="font-weight:700; font-size:15px; margin-bottom:10px;">${group.title} (${group.items.length})</div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${
                group.items.length === 0
                  ? `<p style="color:var(--text-muted); font-size:13px;">${group.empty}</p>`
                  : group.items
                      .map(
                        (r) => `
                      <div style="background:#fff; border:1.5px solid var(--border); border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                        <div>
                          <div style="font-weight:700; font-size:14px;">${r.icon} ${window.Paniroom.escapeHTML(r.name)}</div>
                          <div style="font-size:12px; color:var(--text-sub);">
                            <strong style="color:#b46900;">${r.price} P</strong> · 재고 <strong>${r.stock}개</strong>
                          </div>
                        </div>
                        <div style="display:flex; gap:5px;">
                          <button class="btn btn-outline btn-sm" onclick="TeacherViews.restockReward('${r.id}', 5)">+5</button>
                          <button class="btn btn-outline btn-sm" onclick="TeacherViews.deleteReward('${r.id}')">삭제</button>
                        </div>
                      </div>
                    `
                      )
                      .join('')
              }
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    window.App.openModal('common-modal', '📋 간식 · 쿠폰 목록 관리', body);

    const form = document.getElementById('modal-new-rew-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        st.shopRewards.push({
          id: 'rew_' + Date.now(),
          kind: document.getElementById('rew-kind').value,
          name: document.getElementById('rew-name').value.trim(),
          icon: document.getElementById('rew-icon').value.trim() || '🎁',
          price: Number(document.getElementById('rew-price').value),
          stock: Number(document.getElementById('rew-stock').value),
          desc: document.getElementById('rew-desc').value.trim()
        });
        window.ClassStore.saveState();
        window.App.toast('새 상점 상품이 등록되었습니다!');
        openRewardCatalogModal(false);
      });
    }
  }

  // 5. 1인 1역 관리
  function renderTeacherRoles(container) {
    const st = window.ClassStore.getState();
    const monthInfo = window.ClassStore.getMonthInfo(roleMonthOffset);
    const roles = window.ClassStore.getRolesForMonth(monthInfo.key);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">🧹 1인 1역 관리</h2>
          <p class="page-desc">매달 바뀌는 우리반 1인 1역 담당자를 배정하고 보너스를 지급할 수 있습니다.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-yellow" onclick="TeacherViews.rewardAllRoles()">✨ 성실 보너스 (+30P)</button>
          <button class="btn btn-primary" onclick="TeacherViews.openNewRoleModal()">➕ 새 역할 추가</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px; padding:12px 18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--bg-soft);">
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="badge badge-blue" style="font-size:13px;">🗓️ 적용 월</span>
          <strong style="font-size:16px;">${monthInfo.label}</strong>
        </div>
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn" onclick="TeacherViews.changeRoleMonth(${roleMonthOffset - 1})">◀ ${window.ClassStore.getMonthInfo(roleMonthOffset - 1).shortLabel}</button>
          <button class="tab-btn active" onclick="TeacherViews.changeRoleMonth(${roleMonthOffset})">${monthInfo.shortLabel}</button>
          <button class="tab-btn" onclick="TeacherViews.changeRoleMonth(${roleMonthOffset + 1})">${window.ClassStore.getMonthInfo(roleMonthOffset + 1).shortLabel} ▶</button>
        </div>
      </div>

      <div class="grid-3" style="gap:10px;">
        ${roles
          .map(
            (r) => `
          <div class="card" style="padding:10px 12px; display:flex; align-items:center; justify-content:space-between; gap:6px;">
            <strong style="font-size:13.5px; white-space:nowrap;">${window.Paniroom.escapeHTML(r.title)}</strong>
            <div style="display:flex; align-items:center; gap:4px;">
              <select class="select" style="width:108px; padding:5px 6px; font-size:12.5px;" onchange="TeacherViews.assignRole('${monthInfo.key}', '${r.id}', this.value)">
                <option value="">-- 미배정 --</option>
                ${st.students
                  .map(
                    (s) => `<option value="${s.id}" ${r.studentId === s.id ? 'selected' : ''}>${s.number}번 ${s.name}</option>`
                  )
                  .join('')}
              </select>
              <button class="btn btn-outline btn-sm" style="padding:5px 7px; font-size:11px;" onclick="TeacherViews.deleteRole('${r.id}')" title="삭제">✕</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  // 6. 학생 및 포인트 관리
  function studentManagement(st) {
    return `
      <div class="page-header">
        <div>
          <h2 class="page-title">👧🏻 학생 · 포인트 관리</h2>
          <p class="page-desc">학생 명단을 관리하고 칭찬 포인트/경험치를 직접 지급할 수 있습니다.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-green" onclick="TeacherViews.openExcelImportModal()">📥 엑셀 명단 넣기</button>
          <button class="btn btn-primary" onclick="TeacherViews.openAddStudentModal()">➕ 학생 추가</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>번호</th><th>이름</th><th>성별</th><th>레벨 (EXP)</th><th>보유 포인트</th><th>독서 계급</th><th>포인트 지급/차감</th></tr>
            </thead>
            <tbody>
              ${st.students
                .map((s) => {
                  const lvl = window.ClassStore.getLevelInfo(s.exp);
                  return `
                    <tr>
                      <td>${s.number}</td>
                      <td><strong>${window.Paniroom.escapeHTML(s.name)}</strong></td>
                      <td><select class="select gender-select" data-student-gender="${s.id}" aria-label="${s.number}번 성별">
                        ${genderOptions(s.gender)}
                      </select></td>
                      <td>Lv.${lvl.level} (${s.exp})</td>
                      <td><strong>${s.points} P</strong></td>
                      <td>${ReadingTier.badge(s, window.ClassStore.getTotalReadingCount(s.id))}</td>
                      <td>
                        <div style="display:flex; gap:6px;">
                          <button class="btn btn-primary btn-sm" onclick="TeacherViews.quickPoint('${s.id}', 30, 20, '선생님 칭찬 포인트')">+30P</button>
                          <button class="btn btn-outline btn-sm" onclick="TeacherViews.quickPoint('${s.id}', -20, 0, '포인트 조정')">-20P</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 교사 액션들
  function saveScores(asgId, silent = false) {
    const st = window.ClassStore.getState();
    const asg = st.assignments.find((a) => a.id === asgId);
    if (!asg) return;
    document.querySelectorAll(`.score-input[data-asg="${asgId}"]`).forEach((inp) => {
      const sid = inp.dataset.stu;
      asg.scores[sid] = inp.value === '' ? null : Number(inp.value);
    });
    window.ClassStore.saveState();
    if (!silent) window.App.toast('점수가 저장되었습니다.');
  }

  function settleAssignment(asgId) {
    saveScores(asgId, true);
    const st = window.ClassStore.getState();
    const asg = st.assignments.find((a) => a.id === asgId);
    if (!asg || asg.settled) return;

    const entries = Object.entries(asg.scores)
      .filter(([, sc]) => sc !== null && sc !== '' && sc !== undefined)
      .map(([sid, sc]) => ({ studentId: sid, score: Number(sc) }))
      .sort((a, b) => b.score - a.score);

    let rank = 1;
    entries.forEach((item, i) => {
      if (i > 0 && item.score < entries[i - 1].score) rank = i + 1;
      const pts = rank <= 3 ? asg.rewardRule.top3 : rank <= 6 ? asg.rewardRule.top6 : asg.rewardRule.base;
      const exp = Math.round(pts * 0.8);
      window.ClassStore.awardStudent(item.studentId, pts, exp, `${asg.title} (${rank}등)`);
    });

    asg.settled = true;
    window.ClassStore.saveState();
    window.App.toast(`🏆 '${asg.title}' 순위 정산 및 포인트 지급 완료!`);
    window.App.renderAll();
  }

  function openNewAssignmentModal() {
    const body = `
      <form id="new-asg-form">
        <div class="form-group">
          <label class="form-label">과제 유형</label>
          <select class="select" id="asg-type">
            <option value="받아쓰기">받아쓰기</option>
            <option value="수학 단원평가">수학 단원평가</option>
            <option value="퀴즈/평가">기타 퀴즈/평가</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">과제명 *</label>
          <input class="input" id="asg-title" required placeholder="예: 4단원 받아쓰기" />
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="form-group">
            <label class="form-label">만점 기준</label>
            <input type="number" class="input" id="asg-max" value="100" required />
          </div>
          <div class="form-group">
            <label class="form-label">1~3등 포인트</label>
            <input type="number" class="input" id="asg-top3" value="100" required />
          </div>
          <div class="form-group">
            <label class="form-label">4~6등 포인트</label>
            <input type="number" class="input" id="asg-top6" value="70" required />
          </div>
          <div class="form-group">
            <label class="form-label">참여 기본 포인트</label>
            <input type="number" class="input" id="asg-base" value="40" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">과제 생성하기</button>
      </form>
    `;
    window.App.openModal('common-modal', '➕ 새 점수형 과제 만들기', body);
    document.getElementById('new-asg-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const st = window.ClassStore.getState();
      st.assignments.push({
        id: 'asg_' + Date.now(),
        type: document.getElementById('asg-type').value,
        title: document.getElementById('asg-title').value.trim(),
        date: window.ClassStore.getTodayISO(),
        maxScore: Number(document.getElementById('asg-max').value),
        rewardRule: {
          top3: Number(document.getElementById('asg-top3').value),
          top6: Number(document.getElementById('asg-top6').value),
          base: Number(document.getElementById('asg-base').value)
        },
        settled: false,
        scores: {}
      });
      window.ClassStore.saveState();
      window.App.closeModal('common-modal');
      window.App.toast('새 점수형 과제가 생성되었어요!');
      window.App.renderMain();
    });
  }

  function stampReading(readId, fromModalStudentId) {
    const st = window.ClassStore.getState();
    const log = st.readingLogs.find((r) => r.id === readId);
    if (!log || log.stamped) return;
    log.stamped = true;
    log.bonusGiven = true;
    window.ClassStore.awardStudent(log.studentId, 15, 15, `독서통장 선생님 도장 (${log.bookTitle})`);
    window.App.toast('💮 도장 찍기 및 보너스 +15P 지급 완료!');
    window.App.renderAll();
    if (fromModalStudentId) {
      openStudentReadingModal(fromModalStudentId);
    }
  }

  function approveBag(studentId, uid) {
    const stu = window.ClassStore.getStudent(studentId);
    if (!stu) return;
    const item = stu.bag.find((b) => b.uid === uid);
    if (!item) return;
    item.status = 'used';
    window.ClassStore.saveState();
    window.App.toast(`✅ ${stu.name} 학생의 '${item.name}' 지급/사용 완료 처리!`);
    window.App.renderAll();
  }

  function openNewRewardModal() {
    const body = `
      <form id="new-rew-form">
        <div class="form-group">
          <label class="form-label">종류</label>
          <select class="select" id="rew-kind">
            <option value="snack">🍬 간식</option>
            <option value="coupon">🎟️ 쿠폰</option>
          </select>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="form-group">
            <label class="form-label">상품명 *</label>
            <input class="input" id="rew-name" required placeholder="예: 츄파춥스 1개" />
          </div>
          <div class="form-group">
            <label class="form-label">아이콘 이모지</label>
            <input class="input" id="rew-icon" value="🍭" />
          </div>
          <div class="form-group">
            <label class="form-label">가격 (포인트)</label>
            <input type="number" class="input" id="rew-price" value="120" required />
          </div>
          <div class="form-group">
            <label class="form-label">재고 수량</label>
            <input type="number" class="input" id="rew-stock" value="10" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">설명</label>
          <input class="input" id="rew-desc" placeholder="상품에 대한 간단한 설명" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">상점에 등록하기</button>
      </form>
    `;
    window.App.openModal('common-modal', '➕ 새 간식/쿠폰 등록', body);
    document.getElementById('new-rew-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const st = window.ClassStore.getState();
      st.shopRewards.push({
        id: 'rew_' + Date.now(),
        kind: document.getElementById('rew-kind').value,
        name: document.getElementById('rew-name').value.trim(),
        icon: document.getElementById('rew-icon').value.trim() || '🎁',
        price: Number(document.getElementById('rew-price').value),
        stock: Number(document.getElementById('rew-stock').value),
        desc: document.getElementById('rew-desc').value.trim()
      });
      window.ClassStore.saveState();
      window.App.closeModal('common-modal');
      window.App.toast('새 상점 상품이 등록되었습니다!');
      window.App.renderMain();
    });
  }

  function restockReward(id, delta) {
    const st = window.ClassStore.getState();
    const rew = st.shopRewards.find((r) => r.id === id);
    if (rew) {
      rew.stock += delta;
      window.ClassStore.saveState();
      openRewardCatalogModal(false);
    }
  }

  function deleteReward(id) {
    const st = window.ClassStore.getState();
    st.shopRewards = st.shopRewards.filter((r) => r.id !== id);
    window.ClassStore.saveState();
    openRewardCatalogModal(false);
  }

  function saveRolesPeriod() {
    const st = window.ClassStore.getState();
    st.rolesPeriod = document.getElementById('roles-period-input').value.trim() || st.rolesPeriod;
    window.ClassStore.saveState();
    window.App.toast('적용 기간이 저장되었습니다.');
  }

  function assignRole(monthKey, roleId, studentId) {
    window.ClassStore.setRoleAssignee(monthKey, roleId, studentId);
    window.App.toast('담당 학생이 변경되었습니다.');
  }

  function deleteRole(roleId) {
    const st = window.ClassStore.getState();
    st.roles = st.roles.filter((r) => r.id !== roleId);
    window.ClassStore.saveState();
    window.App.renderMain();
  }

  function openNewRoleModal() {
    const body = `
      <form id="new-role-form">
        <div class="form-group">
          <label class="form-label">역할명 *</label>
          <input class="input" id="role-title" required placeholder="예: 체육 부장" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">역할 추가</button>
      </form>
    `;
    window.App.openModal('common-modal', '➕ 새 1인 1역 추가', body);
    document.getElementById('new-role-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const st = window.ClassStore.getState();
      st.roles.push({
        id: 'role_' + Date.now(),
        title: document.getElementById('role-title').value.trim(),
        desc: '',
        studentId: ''
      });
      window.ClassStore.saveState();
      window.App.closeModal('common-modal');
      window.App.toast('새 역할이 추가되었습니다.');
      window.App.renderMain();
    });
  }

  function rewardAllRoles() {
    const monthInfo = window.ClassStore.getMonthInfo(roleMonthOffset);
    const roles = window.ClassStore.getRolesForMonth(monthInfo.key);
    let count = 0;
    roles.forEach((r) => {
      if (r.studentId) {
        window.ClassStore.awardStudent(r.studentId, 30, 25, `${monthInfo.label} 1인 1역 성실 수행 (${r.title})`);
        count++;
      }
    });
    window.App.toast(`✨ ${monthInfo.label} 담당 학생 ${count}명에게 +30P, +25EXP를 지급했습니다!`);
    window.App.renderAll();
  }

  function genderOptions(current = '') {
    return ['', '남', '여'].map(value =>
      `<option value="${value}" ${value === current ? 'selected' : ''}>${value || '미입력'}</option>`
    ).join('');
  }

  function createStudentRecord(number, name, gender = '') {
    return {
      id: 'stu_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      number: Number(number),
      name: String(name).trim(),
      gender,
      points: 100,
      exp: 0,
      statusMsg: '오늘도 즐겁게 화이팅! ✨',
      avatar: { skin: '#ffd9b3', face: 'face_smile', hair: 'hair_basic', outfit: 'outfit_basic', hat: '', acc: '' },
      room: { wall: 'wall_cream', floor: 'floor_wood', avatarPos: { x: 50, y: 68 }, items: [] },
      ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood'],
      bag: [],
      stickers: []
    };
  }

  function openAddStudentModal() {
    const st = window.ClassStore.getState();
    const nextNum = st.students.length ? Math.max(...st.students.map((s) => s.number)) + 1 : 1;
    const body = `
      <form id="add-stu-form">
        <div class="grid-2" style="gap:10px;">
          <div class="form-group">
            <label class="form-label">출석번호</label>
            <input type="number" class="input" id="stu-num" value="${nextNum}" required />
          </div>
          <div class="form-group">
            <label class="form-label">이름 *</label>
            <input class="input" id="stu-name" required placeholder="예: 홍길동" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stu-gender">성별</label>
          <select class="select" id="stu-gender">${genderOptions()}</select>
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">학생 추가하기</button>
      </form>
    `;
    window.App.openModal('common-modal', '➕ 새 학생 추가', body);
    document.getElementById('add-stu-form').addEventListener('submit', (e) => {
      e.preventDefault();
      st.students.push(
        createStudentRecord(
          document.getElementById('stu-num').value,
          document.getElementById('stu-name').value.trim(),
          document.getElementById('stu-gender').value
        )
      );
      window.ClassStore.saveState();
      window.App.closeModal('common-modal');
      window.App.toast('새 학생이 등록되었습니다! (웰컴 100P 지급)');
      window.App.renderAll();
    });
  }

  function downloadStudentTemplate() {
    const csv = '\uFEFF번호,이름,성별\n1,김민준,남\n2,이서연,여\n3,박지호,\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '우리반_학생명단_양식.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function parseRowsToStudents(rows) {
    if (!rows || !rows.length) return [];
    let startIdx = 0;
    let numCol = 0;
    let nameCol = 1;
    let genderCol = 2;

    const firstRow = rows[0].map((c) => String(c ?? '').trim());
    const hasHeader = firstRow.some((c) => c.includes('이름') || c.includes('성명') || c.includes('번호'));
    if (hasHeader) {
      startIdx = 1;
      const foundNum = firstRow.findIndex((c) => c.includes('번호'));
      const foundName = firstRow.findIndex((c) => c.includes('이름') || c.includes('성명'));
      numCol = foundNum;
      genderCol = firstRow.findIndex(c => c.includes('성별'));
      if (foundName >= 0) nameCol = foundName;
    } else if (firstRow.length === 1) {
      numCol = -1;
      nameCol = 0;
    }

    const result = [];
    let autoNum = 1;
    for (let i = startIdx; i < rows.length; i++) {
      const r = rows[i];
      if (!r || !r.length) continue;
      const rawName = String(r[nameCol] ?? '').trim();
      if (!rawName) continue;
      const rawNum = numCol >= 0 ? Number(r[numCol]) : NaN;
      const num = !Number.isNaN(rawNum) && rawNum > 0 ? rawNum : autoNum;
      autoNum = num + 1;
      const rawGender = String(r[genderCol] ?? '').trim();
      const gender = /^남(자|성|학생)?$/.test(rawGender) ? '남' : /^여(자|성|학생)?$/.test(rawGender) ? '여' : '';
      result.push({ number: num, name: rawName, gender });
    }
    return result;
  }

  function openExcelImportModal() {
    const body = `
      <div style="background:var(--bg-soft); padding:12px 14px; border-radius:12px; font-size:13px; margin-bottom:14px;">
        <strong>📌 안내:</strong> 엑셀 파일(<code>.xlsx</code>, <code>.xls</code>) 또는 <code>.csv</code> 파일을 올리면 학생 명단을 한 번에 등록할 수 있습니다.<br/>
        <strong>번호, 이름, 성별</strong> 순서로 입력하세요. 성별은 남 또는 여로 적거나 비워 두세요.
      </div>
      <div style="margin-bottom:14px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="TeacherViews.downloadStudentTemplate()">📄 샘플 양식 다운로드 (.csv)</button>
      </div>
      <form id="excel-import-form">
        <div class="form-group">
          <label class="form-label">적용 방식</label>
          <select class="select" id="excel-import-mode">
            <option value="replace">기존 명단을 지우고 새 명단으로 교체하기</option>
            <option value="append">기존 명단 뒤에 이어서 추가하기</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">엑셀/CSV 파일 선택 *</label>
          <input type="file" class="input" id="excel-file-input" accept=".xlsx,.xls,.csv" required />
        </div>
        <button type="submit" class="btn btn-green" style="width:100%;">📥 명단 불러오기</button>
      </form>
    `;
    window.App.openModal('common-modal', '📥 엑셀 파일로 학생 명단 넣기', body);

    document.getElementById('excel-import-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const file = document.getElementById('excel-file-input').files[0];
      const mode = document.getElementById('excel-import-mode').value;
      if (!file) return;

      const applyImported = (parsedList) => {
        if (!parsedList.length) {
          window.App.toast('불러올 학생 데이터를 찾지 못했습니다. 양식을 확인해 주세요.');
          return;
        }
        const st = window.ClassStore.getState();
        const newRecords = parsedList.map((p) => createStudentRecord(p.number, p.name, p.gender));
        if (mode === 'replace') {
          st.students = newRecords;
          st.roles.forEach((r) => { r.studentId = ''; });
          if (st.currentUser.role === 'student' && st.students[0]) {
            st.currentUser.id = st.students[0].id;
          }
        } else {
          st.students.push(...newRecords);
        }
        window.ClassStore.saveState();
        window.App.closeModal('common-modal');
        window.App.toast(`🎉 ${newRecords.length}명의 학생 명단을 불러왔습니다!`);
        window.App.renderAll();
      };

      const reader = new FileReader();
      if (typeof window.XLSX !== 'undefined') {
        reader.onload = (ev) => {
          try {
            const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1 });
            applyImported(parseRowsToStudents(rows));
          } catch (err) {
            window.App.toast('엑셀 파일을 읽는 중 오류가 발생했습니다.');
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        // 오프라인 CSV 폴백
        reader.onload = (ev) => {
          const lines = ev.target.result.split(/\r?\n/).filter((l) => l.trim());
          const rows = lines.map((l) => l.split(',').map((c) => c.trim().replace(/^"|"$/g, '')));
          applyImported(parseRowsToStudents(rows));
        };
        reader.readAsText(file, 'utf-8');
      }
    });
  }

  function quickPoint(studentId, pts, exp, reason) {
    window.ClassStore.awardStudent(studentId, pts, exp, reason);
    window.App.toast(`${pts >= 0 ? '+' : ''}${pts}P 적용 완료`);
    window.App.renderAll();
  }

  function exportBackup() {
    const dataStr = JSON.stringify(window.ClassStore.getState(), null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `class_paniroom_backup_${window.ClassStore.getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    window.App.toast('백업 파일(JSON)을 다운로드했어요.');
  }

  function resetDemo() {
    if (!confirm('모든 데이터를 초기 샘플 상태로 되돌릴까요?')) return;
    window.ClassStore.resetState();
    window.App.navigate('t_home');
    window.App.toast('초기 샘플 데이터로 복원되었습니다.');
  }

  window.TeacherViews = {
    renderTeacherHome,
    renderTeacherScores,
    selectAssignment: (id) => {
      selectedAssignmentId = id;
      window.App.renderMain();
    },
    renderTeacherReading,
    changeReadingWeek: (offset) => {
      readingWeekOffset = offset;
      window.App.renderMain();
    },
    openStudentReadingModal,
    renderTeacherShop,
    renderTeacherRoles,
    changeRoleMonth: (offset) => {
      roleMonthOffset = offset;
      window.App.renderMain();
    },
    saveScores,
    settleAssignment,
    openNewAssignmentModal,
    stampReading,
    approveBag,
    openNewRewardModal,
    openRewardCatalogModal,
    restockReward,
    deleteReward,
    saveRolesPeriod,
    assignRole,
    deleteRole,
    openNewRoleModal,
    rewardAllRoles,
    openAddStudentModal,
    openExcelImportModal,
    downloadStudentTemplate,
    quickPoint,
    exportBackup,
    resetDemo
  };
})();
