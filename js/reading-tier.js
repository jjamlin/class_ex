window.ReadingTier = {
  board(students, activeId) {
    const store = window.ClassStore;
    const groups = new Map(store.READING_RANKS.map(rank => [rank, []]));
    for (const student of students) {
      const total = store.getTotalReadingCount(student.id);
      groups.get(store.getReadingRank(total)).push({ student, total });
    }
    const rows = [...groups].reverse().map(([rank, members]) => {
      const share = members.length / (students.length || 1);
      const names = members.map(({ student, total }) => {
        const me = student.id === activeId;
        return `<button type="button" aria-haspopup="dialog" data-reader="${encodeURIComponent(student.name)}"
          onclick="ReadingTier.open(event, ${total})" title="누적 ${total}권 · 계급도 보기"
          ${me ? 'aria-current="true"' : ''}>${me ? '나 · ' : ''}${window.Paniroom.escapeHTML(student.name)}</button>`;
      }).join('');
      return `<tr>
        <th scope="row"><span aria-hidden="true">${rank.icon}</span>${rank.name}<small>${rank.min}권부터</small></th>
        <td><div>${names || '—'}</div></td>
        <td>${members.length}명<i style="--share:${share * 100}%"></i></td>
      </tr>`;
    }).join('');
    return `<section class="tier-board">
      <h3>🏆 우리 반 독서 계급표 <small>총 ${students.length}명</small></h3>
      <p>누적 권수 기준 · 이름을 누르면 계급도가 열려요.</p>
      <table aria-label="우리 반 독서 계급별 친구와 인원"><tbody>${rows}</tbody></table>
    </section>`;
  },

  badge(student, total, detailed = false) {
    const rank = window.ClassStore.getReadingRank(total);
    return `<button type="button" class="badge tier-link ${rank.color}"
      aria-haspopup="dialog" title="독서 계급도 보기"
      data-reader="${encodeURIComponent(student.name)}" onclick="ReadingTier.open(event, ${total})">
      ${rank.icon} ${detailed ? '현재 독서 계급 · ' : ''}${rank.name}${detailed ? ' (누적 ' + total + '권)' : ''} ›
    </button>`;
  },

  open(event, total) {
    event.stopPropagation();
    const reader = decodeURIComponent(event.currentTarget.dataset.reader || '');
    const ranks = window.ClassStore.READING_RANKS;
    const current = window.ClassStore.getReadingRank(total);
    const index = ranks.indexOf(current);
    const next = ranks[index + 1];
    const progress = next ? (total - current.min) / (next.min - current.min) : 1;
    const dialog = document.createElement('dialog');
    dialog.className = 'tier-map';
    dialog.setAttribute('aria-labelledby', 'tier-title');
    dialog.innerHTML = `
      <header>
        <button type="button" aria-label="닫기" autofocus>✕</button>
        <h2 id="tier-title">독서 계급도</h2>
        <div class="tier-hero">${current.icon} ${current.name}</div>
        <div><span></span>누적 <strong>${total}권</strong></div>
        <progress aria-label="계급 진행률" value="${progress}" max="1"></progress>
        <b>${next ? next.name + '까지 ' + (next.min - total) + '권 남았어요!' : '최고 계급 달성! 모든 단계를 정복했어요!'}</b>
      </header>
      <ol>${ranks.map((rank, i) => `
        <li ${i === index ? 'aria-current="step"' : ''}>
          <small>${i < index ? '✓ 달성' : i === index ? '현재 계급' : '도전 ' + (i + 1)}</small>
          <div>${rank.icon}</div>
          <strong>${rank.name}</strong>
          ${rank.min}권부터
        </li>`).join('')}
      </ol>
      독서통장에 기록 1개를 쓰면 1권으로 쳐요.
    `;
    dialog.querySelector('span').textContent = reader ? reader + ' · ' : '';
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    document.body.appendChild(dialog);
    dialog.showModal();
  }
};
