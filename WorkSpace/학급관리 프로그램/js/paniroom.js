(function () {
  function findDecor(id) {
    return window.ClassStore.DECOR_ITEMS.find((i) => i.id === id);
  }

  function renderAvatarSVG(avatar, size = 100, gender = '') {
    const a = avatar || {};
    const skin = a.skin || '#ffd9b3';
    const hairColor = a.hair === 'hair_ribbon' ? '#4a3228' : a.hair === 'hair_spiky' ? '#2c2b3c' : '#3a2e2b';

    // 헤어 뒷부분
    let hairBack = '';
    if (a.hair === 'hair_ribbon') {
      hairBack = `
        <circle cx="24" cy="48" r="11" fill="${hairColor}" />
        <circle cx="76" cy="48" r="11" fill="${hairColor}" />
        <path d="M18 39 L26 43 L20 47 Z" fill="#ff6b9d" />
        <path d="M82 39 L74 43 L80 47 Z" fill="#ff6b9d" />
      `;
    } else if (a.hair === 'hair_spiky') {
      hairBack = `<path d="M24 38 Q30 14 50 14 Q70 14 76 38 Z" fill="${hairColor}" />`;
    }

    if (gender === '여') {
      hairBack = `<path d="M50 16 Q21 16 21 46 L17 72 Q30 84 50 73 Q70 84 83 72 L79 46 Q79 16 50 16Z" fill="${hairColor}"/>` + hairBack;
    } else if (gender === '남') {
      hairBack += `<path d="M25 49 Q18 16 50 16 Q82 16 75 49 L68 36 H32Z" fill="${hairColor}"/>`;
    }

    // 의상
    let outfitSVG = `<path d="M28 74 Q50 66 72 74 L76 102 L24 102 Z" fill="#60a5fa" />`; // 기본 티셔츠
    if (a.outfit === 'outfit_hoodie') {
      outfitSVG = `
        <path d="M26 74 Q50 65 74 74 L78 102 L22 102 Z" fill="#a78bfa" />
        <path d="M38 72 Q50 82 62 72" fill="none" stroke="#ede9fe" stroke-width="4" stroke-linecap="round" />
        <rect x="38" y="86" width="24" height="10" rx="4" fill="#8b5cf6" />
      `;
    } else if (a.outfit === 'outfit_sport') {
      outfitSVG = `
        <path d="M28 74 Q50 66 72 74 L76 102 L24 102 Z" fill="#ef4444" />
        <rect x="46" y="72" width="8" height="30" fill="#ffffff" />
      `;
    } else if (a.outfit === 'outfit_hanbok') {
      outfitSVG = `
        <path d="M26 74 Q50 66 74 74 L80 102 L20 102 Z" fill="#f472b6" />
        <path d="M32 72 L50 84 L68 72 L72 86 L28 86 Z" fill="#fde047" />
        <path d="M46 80 L54 80 L58 95 L48 95 Z" fill="#ec4899" />
      `;
    } else if (a.outfit === 'outfit_wizard') {
      outfitSVG = `
        <path d="M24 74 Q50 64 76 74 L82 102 L18 102 Z" fill="#312e81" />
        <text x="42" y="92" font-size="12" fill="#fde047">★</text>
        <text x="54" y="86" font-size="9" fill="#fde047">✦</text>
      `;
    }

    // 얼굴 표정
    let faceSVG = `
      <circle cx="40" cy="46" r="3.2" fill="#232742" />
      <circle cx="60" cy="46" r="3.2" fill="#232742" />
      <path d="M43 55 Q50 61 57 55" fill="none" stroke="#232742" stroke-width="2.5" stroke-linecap="round" />
    `;
    if (a.face === 'face_sparkle') {
      faceSVG = `
        <circle cx="40" cy="46" r="4.2" fill="#232742" />
        <circle cx="38.8" cy="44.5" r="1.4" fill="#ffffff" />
        <circle cx="60" cy="46" r="4.2" fill="#232742" />
        <circle cx="58.8" cy="44.5" r="1.4" fill="#ffffff" />
        <path d="M42 54 Q50 62 58 54" fill="none" stroke="#e11d48" stroke-width="2.5" stroke-linecap="round" />
      `;
    } else if (a.face === 'face_cool') {
      faceSVG = `
        <circle cx="40" cy="46" r="3.4" fill="#232742" />
        <path d="M55 46 Q60 42 64 46" fill="none" stroke="#232742" stroke-width="2.8" stroke-linecap="round" />
        <path d="M44 55 Q52 60 58 53" fill="none" stroke="#232742" stroke-width="2.5" stroke-linecap="round" />
      `;
    }

    // 액세서리
    let accSVG = '';
    if (a.acc === 'acc_glasses') {
      accSVG = `
        <circle cx="40" cy="46" r="7.5" fill="none" stroke="#334155" stroke-width="2.2" />
        <circle cx="60" cy="46" r="7.5" fill="none" stroke="#334155" stroke-width="2.2" />
        <line x1="47.5" y1="46" x2="52.5" y2="46" stroke="#334155" stroke-width="2.2" />
      `;
    } else if (a.acc === 'acc_star') {
      accSVG = `
        <circle cx="34" cy="52" r="3.5" fill="#fda4af" opacity="0.75" />
        <circle cx="66" cy="52" r="3.5" fill="#fda4af" opacity="0.75" />
        <text x="63" y="38" font-size="10" fill="#fbbf24">✨</text>
      `;
    }

    // 앞머리
    let hairFront = `<path d="M27 38 Q34 22 50 22 Q66 22 73 38 Q62 32 50 35 Q38 32 27 38 Z" fill="${hairColor}" />`;
    if (a.hair === 'hair_spiky') {
      hairFront = `<path d="M26 38 L33 23 L42 32 L50 18 L58 32 L67 23 L74 38 Q60 32 50 35 Q40 32 26 38 Z" fill="${hairColor}" />`;
    }

    // 모자
    if (gender === '여') {
      hairFront += `<path d="M25 35 Q23 60 34 64 Q28 48 33 32 M75 35 Q77 60 66 64 Q72 48 67 32" fill="${hairColor}"/>`;
    } else if (gender === '남' && a.hair !== 'hair_spiky') {
      hairFront = `<path d="M26 44 Q20 22 40 20 L36 14 L52 19 Q77 16 74 44 L65 33 L54 38 L57 31 L40 38 L42 32Z" fill="${hairColor}"/>`;
    }

    let hatSVG = '';
    if (a.hat === 'hat_cap') {
      hatSVG = `
        <path d="M28 30 Q50 14 72 30 Z" fill="#3b82f6" />
        <path d="M26 30 L78 30 Q74 35 50 33 L26 30 Z" fill="#1d4ed8" />
      `;
    } else if (a.hat === 'hat_beret') {
      hatSVG = `
        <ellipse cx="50" cy="23" rx="22" ry="9" fill="#f43f5e" transform="rotate(-8 50 23)" />
        <line x1="50" y1="12" x2="50" y2="16" stroke="#be123c" stroke-width="3" stroke-linecap="round" />
      `;
    } else if (a.hat === 'hat_crown') {
      hatSVG = `
        <path d="M34 26 L38 12 L46 20 L50 9 L54 20 L62 12 L66 26 Z" fill="#fbbf24" stroke="#d97706" stroke-width="1.5" />
      `;
    }

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 100 105" xmlns="http://www.w3.org/2000/svg">
        ${hairBack}
        ${outfitSVG}
        <rect x="44" y="62" width="12" height="12" rx="4" fill="${skin}" />
        <circle cx="50" cy="45" r="23" fill="${skin}" />
        ${faceSVG}
        ${accSVG}
        ${hairFront}
        ${hatSVG}
      </svg>
    `;
  }

  // Keep saved percentages, constraining the feet to the inset floor diamond.
  function floorPoint(x,y) {
    const left = Math.max(15, Math.min(85,x));
    const slope = Math.abs(left-50)*.6746;
    const top = Math.max(38+slope, Math.min(87-slope,y));
    return { x:+left.toFixed(2), y:+top.toFixed(2) };
  }

  function placeProp(room, id) {
    const taken = [room.avatarPos || {x:50,y:68}, ...room.items].map(p=>floorPoint(p.x,p.y));
    const spots = [[29,61],[71,61],[50,46],[38,76],[62,76],[18,62],[82,62],[40,53],[60,53],[50,84]];
    const space = ([x,y]) => Math.min(...taken.map(p => Math.hypot(x-p.x,(y-p.y)*.7)));
    const [x,y] = spots.find(p=>space(p)>18) || spots.sort((a,b)=>space(b)-space(a))[0];
    room.items.push({id,x,y});
  }

  function position(pos) {
    const {x,y} = floorPoint(pos.x,pos.y);
    return `left:${x}%;top:${y}%;z-index:${Math.round(y*10)}`;
  }

  function renderRoomStage(student, options = {}) {
    const room = options.previewRoom || student.room;
    const avatar = options.previewAvatar || student.avatar;
    const stageId = options.stageId || 'paniroom-stage';
    const editable = options.editable ? ' editable' : '';
    const items = (room.items || []).map((item,i) => {
      const def = findDecor(item.id);
      if (!def) return '';
      return `<div class="room-item-node${editable}" data-room-idx="${i}" style="${position(item)}"
        title="${def.name}${editable?' (드래그해서 이동, 더블클릭으로 치우기)':''}">
        ${window.RoomArt.prop(item.id)}</div>`;
    }).join('');
    return `<div class="paniroom-stage" id="${stageId}">
      ${window.RoomArt.room(room.wall,room.floor,stageId)}
      <div class="room-floor-layer">
      ${items}
      <div class="room-item-node is-avatar${editable}" data-room-avatar="true"
        style="${position(room.avatarPos || {x:50,y:68})}">
        ${options.hideSpeech?'':`<div class="room-avatar-speech">${escapeHTML(student.statusMsg || '안녕!')}</div>`}
        ${window.RoomArt.doll(avatar,student.gender,stageId)}
      </div>
      </div>
    </div>`;
  }

  function bindRoomDrag(stageEl, student, onSave) {
    if (!stageEl) return;
    stageEl.querySelectorAll('.room-item-node').forEach(node => {
      let drag;
      node.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        node.setPointerCapture(e.pointerId);
        drag = {x:parseFloat(node.style.left),y:parseFloat(node.style.top),cx:e.clientX,cy:e.clientY};
      };
      node.onpointermove = e => {
        if (!drag || !node.hasPointerCapture(e.pointerId)) return;
        const dx=e.clientX-drag.cx, dy=e.clientY-drag.cy;
        if (!drag.point && Math.hypot(dx,dy)<3) return;
        const floor = node.offsetParent;
        drag.point=floorPoint(drag.x+100*dx/floor.clientWidth,drag.y+100*dy/floor.clientHeight);
        node.style.cssText=position(drag.point);
      };
      node.onpointercancel = node.onlostpointercapture = () => {
        if (drag) node.style.cssText=position(drag);
        drag=null;
      };
      node.onpointerup = e => {
        if (!drag || !e.isPrimary) return;
        const point=drag.point;
        drag=null;
        if (!point) return;
        if (node.dataset.roomAvatar) student.room.avatarPos=point;
        else Object.assign(student.room.items[node.dataset.roomIdx],point);
        window.ClassStore.saveState();
        if (onSave) onSave();
      };
      if (node.dataset.roomIdx !== undefined) {
        node.ondblclick = () => {
          student.room.items.splice(Number(node.dataset.roomIdx),1);
          window.ClassStore.saveState();
          window.App.toast('가구를 보관함으로 치웠어요.');
          if (onSave) onSave();
          else stageEl.querySelectorAll('[data-room-idx]').forEach(item => {
            if (item===node) item.remove();
            else if (+item.dataset.roomIdx>+node.dataset.roomIdx) item.dataset.roomIdx--;
          });
        };
      }
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.Paniroom = {
    placeProp,
    renderAvatarSVG,
    renderRoomStage,
    bindRoomDrag,
    findDecor,
    escapeHTML
  };
})();
