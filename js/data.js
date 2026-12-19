(function () {
  const STORAGE_KEY = 'class_paniroom_v1';

  // 레벨 테이블 (누적 EXP 기준)
  const LEVEL_THRESHOLDS = [
    { level: 1, exp: 0, title: '새내기' },
    { level: 2, exp: 100, title: '호기심 탐험가' },
    { level: 3, exp: 250, title: '성실한 배움꾼' },
    { level: 4, exp: 450, title: '반짝이는 별' },
    { level: 5, exp: 700, title: '우리반 에이스' },
    { level: 6, exp: 1000, title: '지식 모험왕' },
    { level: 7, exp: 1400, title: '슈퍼 챌린저' },
    { level: 8, exp: 1900, title: '전설의 학급 히어로' }
  ];

  // 독서 계급 테이블 (누적 독서통장 개수 기준)
  const READING_RANKS = [
    { min: 0, name: '브론즈', icon: '🛡️', color: 'badge-yellow' },
    { min: 3, name: '실버', icon: '🪙', color: 'badge-gray' },
    { min: 6, name: '골드', icon: '🏅', color: 'badge-yellow' },
    { min: 11, name: '플래티넘', icon: '🔷', color: 'badge-blue' },
    { min: 18, name: '에메랄드', icon: '💚', color: 'badge-green' },
    { min: 26, name: '다이아몬드', icon: '💎', color: 'badge-blue' },
    { min: 36, name: '마스터', icon: '🔮', color: 'badge-purple' },
    { min: 50, name: '그랜드마스터', icon: '🔥', color: 'badge-pink' },
    { min: 75, name: '챌린저', icon: '👑', color: 'badge-yellow' }
  ];

  // 상태 메시지 프리셋 (초등학생 건전성 유지)
  const STATUS_PRESETS = [
    '오늘도 즐겁게 화이팅! ✨',
    '책 읽는 시간이 제일 좋아 📚',
    '포인트 모아서 내 방 꾸미기 🏠',
    '받아쓰기 100점 도전! 💯',
    '친구들아 오늘도 사이좋게 지내자 😊',
    '1인 1역 열심히 하는 중! 💪'
  ];

  // 아바타 & 마이룸 꾸미기 상점 카탈로그
  const DECOR_ITEMS = [
    // 기본 무료 아이템
    { id: 'face_smile', category: 'avatar', slot: 'face', name: '기본 미소', price: 0, icon: '😊', starter: true },
    { id: 'hair_basic', category: 'avatar', slot: 'hair', name: '단정 단발/숏컷', price: 0, icon: '💇', starter: true },
    { id: 'outfit_basic', category: 'avatar', slot: 'outfit', name: '기본 티셔츠', price: 0, icon: '👕', starter: true },
    { id: 'wall_cream', category: 'room', slot: 'wall', name: '크림 벽지', price: 0, icon: '🟨', css: 'linear-gradient(180deg, #fff9e6 0%, #fef3c7 100%)', starter: true },
    { id: 'floor_wood', category: 'room', slot: 'floor', name: '원목 마루', price: 0, icon: '🟫', css: 'repeating-linear-gradient(90deg, #e7c697 0px, #e7c697 48px, #ddb884 48px, #ddb884 50px)', starter: true },

    // 아바타 - 표정/헤어/의상/모자/액세서리 (포인트 구매)
    { id: 'face_sparkle', category: 'avatar', slot: 'face', name: '초롱초롱 눈빛', price: 70, icon: '🤩' },
    { id: 'face_cool', category: 'avatar', slot: 'face', name: '여유로운 윙크', price: 80, icon: '😉' },
    { id: 'face_happy', category: 'avatar', slot: 'face', name: '활짝 웃는 눈', price: 70, icon: '😄' },
    { id: 'face_shy', category: 'avatar', slot: 'face', name: '수줍은 표정', price: 80, icon: '☺️' },
    { id: 'face_cat', category: 'avatar', slot: 'face', name: '고양이 입 표정', price: 90, icon: '😺' },
    { id: 'hair_ribbon', category: 'avatar', slot: 'hair', name: '리본 양갈래', price: 110, icon: '🎀' },
    { id: 'hair_spiky', category: 'avatar', slot: 'hair', name: '멋쟁이 웨이브', price: 100, icon: '✨' },
    { id: 'hair_bob', category: 'avatar', slot: 'hair', name: '상큼 단발', price: 110, icon: '👩' },
    { id: 'hair_ponytail', category: 'avatar', slot: 'hair', name: '발랄 포니테일', price: 120, icon: '👱' },
    { id: 'hair_curly', category: 'avatar', slot: 'hair', name: '몽글 파마머리', price: 130, icon: '🦱' },
    { id: 'outfit_hoodie', category: 'avatar', slot: 'outfit', name: '파스텔 후드티', price: 130, icon: '🧥' },
    { id: 'outfit_sport', category: 'avatar', slot: 'outfit', name: '체육대회 유니폼', price: 140, icon: '⚽' },
    { id: 'outfit_school', category: 'avatar', slot: 'outfit', name: '단정 교복', price: 150, icon: '👔' },
    { id: 'outfit_pajama', category: 'avatar', slot: 'outfit', name: '구름 잠옷', price: 160, icon: '🛌' },
    { id: 'outfit_chef', category: 'avatar', slot: 'outfit', name: '꼬마 요리사복', price: 180, icon: '👨‍🍳' },
    { id: 'outfit_dress', category: 'avatar', slot: 'outfit', name: '별빛 원피스', price: 190, icon: '👗' },
    { id: 'outfit_hanbok', category: 'avatar', slot: 'outfit', name: '곱고 예쁜 한복', price: 220, icon: '👘' },
    { id: 'outfit_wizard', category: 'avatar', slot: 'outfit', name: '별빛 마법사 망토', price: 260, icon: '🧙' },
    { id: 'outfit_astronaut', category: 'avatar', slot: 'outfit', name: '반짝 우주복', price: 280, icon: '🧑‍🚀' },
    { id: 'hat_cap', category: 'avatar', slot: 'hat', name: '스냅백 모자', price: 90, icon: '🧢' },
    { id: 'hat_bucket', category: 'avatar', slot: 'hat', name: '벙거지 모자', price: 95, icon: '👒' },
    { id: 'hat_beret', category: 'avatar', slot: 'hat', name: '화가 베레모', price: 120, icon: '🎨' },
    { id: 'hat_bunny', category: 'avatar', slot: 'hat', name: '토끼 귀 머리띠', price: 140, icon: '🐰' },
    { id: 'hat_cat', category: 'avatar', slot: 'hat', name: '고양이 귀 머리띠', price: 140, icon: '🐱' },
    { id: 'hat_flower', category: 'avatar', slot: 'hat', name: '봄꽃 화관', price: 150, icon: '🌸' },
    { id: 'hat_wizard', category: 'avatar', slot: 'hat', name: '마법사 고깔모자', price: 190, icon: '🎩' },
    { id: 'hat_crown', category: 'avatar', slot: 'hat', name: '반짝 왕관', price: 300, icon: '👑' },
    { id: 'acc_glasses', category: 'avatar', slot: 'acc', name: '똑똑이 동글안경', price: 85, icon: '👓' },
    { id: 'acc_ribbon_bow', category: 'avatar', slot: 'acc', name: '대형 넥리본', price: 90, icon: '🎀' },
    { id: 'acc_star', category: 'avatar', slot: 'acc', name: '별빛 볼터치', price: 95, icon: '🌟' },
    { id: 'acc_heart', category: 'avatar', slot: 'acc', name: '하트 볼터치', price: 95, icon: '💗' },
    { id: 'acc_sunglasses', category: 'avatar', slot: 'acc', name: '멋쟁이 선글라스', price: 110, icon: '🕶️' },
    { id: 'acc_headphones', category: 'avatar', slot: 'acc', name: '파스텔 헤드셋', price: 130, icon: '🎧' },

    // 마이룸 - 벽지 & 바닥
    { id: 'wall_sky', category: 'room', slot: 'wall', name: '하늘구름 벽지', price: 100, icon: '☁️', css: 'linear-gradient(180deg, #dbeafe 0%, #eff6ff 100%)' },
    { id: 'wall_pink', category: 'room', slot: 'wall', name: '딸기우유 벽지', price: 100, icon: '🍓', css: 'linear-gradient(180deg, #ffe4e6 0%, #fff1f2 100%)' },
    { id: 'wall_mint', category: 'room', slot: 'wall', name: '민트초코 벽지', price: 110, icon: '🌿', css: 'linear-gradient(180deg, #d1fae5 0%, #ecfdf5 100%)' },
    { id: 'wall_lavender', category: 'room', slot: 'wall', name: '라벤더 보라 벽지', price: 120, icon: '💜', css: 'linear-gradient(180deg, #ede9fe 0%, #f5f3ff 100%)' },
    { id: 'wall_stripe', category: 'room', slot: 'wall', name: '파스텔 줄무늬 벽지', price: 115, icon: '🎀', css: 'repeating-linear-gradient(90deg, #ffe4e6 0px, #ffe4e6 16px, #fff7ed 16px, #fff7ed 32px)' },
    { id: 'wall_forest', category: 'room', slot: 'wall', name: '초록 숲속 벽지', price: 130, icon: '🌲', css: 'linear-gradient(180deg, #bbf7d0 0%, #dcfce7 100%)' },
    { id: 'wall_cafe', category: 'room', slot: 'wall', name: '따뜻한 카페 벽지', price: 130, icon: '☕', css: 'linear-gradient(180deg, #f5e6d3 0%, #e7ccb2 100%)' },
    { id: 'wall_bakery', category: 'room', slot: 'wall', name: '달콤 빵집 벽지', price: 130, icon: '🥐', css: 'linear-gradient(180deg, #fef08a 0%, #fde68a 100%)' },
    { id: 'wall_brick', category: 'room', slot: 'wall', name: '아늑한 벽돌 벽지', price: 135, icon: '🧱', css: 'linear-gradient(180deg, #fed7aa 0%, #fdba74 100%)' },
    { id: 'wall_ocean', category: 'room', slot: 'wall', name: '시원한 바닷속 벽지', price: 140, icon: '🌊', css: 'linear-gradient(180deg, #7dd3fc 0%, #0ea5e9 100%)' },
    { id: 'wall_cherry', category: 'room', slot: 'wall', name: '벚꽃 흩날림 벽지', price: 145, icon: '🌸', css: 'linear-gradient(180deg, #fce7f3 0%, #fbcfe8 100%)' },
    { id: 'wall_sunset', category: 'room', slot: 'wall', name: '노을빛 감성 벽지', price: 150, icon: '🌅', css: 'linear-gradient(180deg, #fed7aa 0%, #fda4af 100%)' },
    { id: 'wall_rainbow', category: 'room', slot: 'wall', name: '무지개 하늘 벽지', price: 155, icon: '🌈', css: 'linear-gradient(180deg, #bae6fd 0%, #fde68a 50%, #fbcfe8 100%)' },
    { id: 'wall_night', category: 'room', slot: 'wall', name: '밤하늘 별빛 벽지', price: 160, icon: '🌙', css: 'radial-gradient(circle at 20% 30%, #312e81, #1e1b4b)' },
    { id: 'wall_space', category: 'room', slot: 'wall', name: '은하수 우주 벽지', price: 180, icon: '🪐', css: 'linear-gradient(180deg, #0f172a 0%, #312e81 100%)' },
    { id: 'floor_check', category: 'room', slot: 'floor', name: '체크 타일 바닥', price: 95, icon: '🏁', css: 'repeating-conic-gradient(#f1f5f9 0% 25%, #cbd5e1 0% 50%) 50% / 36px 36px' },
    { id: 'floor_carpet', category: 'room', slot: 'floor', name: '포근 핑크 카펫', price: 120, icon: '🩷', css: 'linear-gradient(180deg, #fbcfe8 0%, #f9a8d4 100%)' },
    { id: 'floor_grass', category: 'room', slot: 'floor', name: '초록 잔디 바닥', price: 120, icon: '🌿', css: 'linear-gradient(180deg, #a7f3d0 0%, #6ee7b7 100%)' },
    { id: 'floor_sand', category: 'room', slot: 'floor', name: '바다 모래사장 바닥', price: 120, icon: '🏖️', css: 'linear-gradient(180deg, #fde68a 0%, #fcd34d 100%)' },
    { id: 'floor_marble', category: 'room', slot: 'floor', name: '크림 대리석 바닥', price: 130, icon: '🤍', css: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)' },
    { id: 'floor_darkwood', category: 'room', slot: 'floor', name: '진한 원목 마루', price: 125, icon: '🪵', css: 'linear-gradient(180deg, #b45309 0%, #78350f 100%)' },
    { id: 'floor_tatami', category: 'room', slot: 'floor', name: '포근 다다미 바닥', price: 125, icon: '🟩', css: 'linear-gradient(180deg, #d9f99d 0%, #bef264 100%)' },
    { id: 'floor_cloud', category: 'room', slot: 'floor', name: '몽글 구름 바닥', price: 140, icon: '☁️', css: 'linear-gradient(180deg, #ffffff 0%, #e0f2fe 100%)' },
    { id: 'floor_star', category: 'room', slot: 'floor', name: '별빛 남색 카펫', price: 150, icon: '🌌', css: 'linear-gradient(180deg, #312e81 0%, #1e1b4b 100%)' },

    // 마이룸 - 배치 가구 (20종)
    { id: 'prop_desk', category: 'room', slot: 'prop', name: '공부 책상', price: 110, icon: '🪑' },
    { id: 'prop_table', category: 'room', slot: 'prop', name: '원형 티테이블', price: 140, icon: '🪵' },
    { id: 'prop_bookshelf', category: 'room', slot: 'prop', name: '튼튼 책장', price: 150, icon: '📚' },
    { id: 'prop_chair_bean', category: 'room', slot: 'prop', name: '말랑 빈백 소파', price: 150, icon: '🛋️' },
    { id: 'prop_bed', category: 'room', slot: 'prop', name: '포근 침대', price: 170, icon: '🛏️' },
    { id: 'prop_sofa', category: 'room', slot: 'prop', name: '포근 소파', price: 180, icon: '🛋️' },
    { id: 'prop_wardrobe', category: 'room', slot: 'prop', name: '튼튼 옷장', price: 185, icon: '🚪' },
    { id: 'prop_easel', category: 'room', slot: 'prop', name: '화가 이젤', price: 190, icon: '🎨' },
    { id: 'prop_shelf_wall', category: 'room', slot: 'prop', name: '아기자기 장식 선반', price: 195, icon: '🗄️' },
    { id: 'prop_fridge', category: 'room', slot: 'prop', name: '파스텔 미니 냉장고', price: 200, icon: '🧊' },
    { id: 'prop_cabinet', category: 'room', slot: 'prop', name: '디저트 진열장', price: 210, icon: '🥐' },
    { id: 'prop_campfire', category: 'room', slot: 'prop', name: '아늑한 미니 텐트', price: 210, icon: '⛺' },
    { id: 'prop_cat_tower', category: 'room', slot: 'prop', name: '고양이 캣타워', price: 215, icon: '🐾' },
    { id: 'prop_espresso', category: 'room', slot: 'prop', name: '카페 에스프레소 머신', price: 220, icon: '⚙️' },
    { id: 'prop_tv', category: 'room', slot: 'prop', name: '거실 TV & 거실장', price: 225, icon: '📺' },
    { id: 'prop_aquarium', category: 'room', slot: 'prop', name: '반짝 어항', price: 230, icon: '🐠' },
    { id: 'prop_oven', category: 'room', slot: 'prop', name: '따끈한 벽돌 빵 오븐', price: 230, icon: '🔥' },
    { id: 'prop_vanity', category: 'room', slot: 'prop', name: '공주님 하트 화장대', price: 240, icon: '🪞' },
    { id: 'prop_piano', category: 'room', slot: 'prop', name: '미니 피아노', price: 250, icon: '🎹' },
    { id: 'prop_arcade', category: 'room', slot: 'prop', name: '레트로 미니 게임기', price: 270, icon: '🕹️' },

    // 마이룸 - 소품 (28종)
    { id: 'prop_plant', category: 'room', slot: 'prop', name: '초록 화분', price: 80, icon: '🪴' },
    { id: 'prop_cactus', category: 'room', slot: 'prop', name: '귀여운 선인장', price: 85, icon: '🌵' },
    { id: 'prop_icecream', category: 'room', slot: 'prop', name: '콘 아이스크림', price: 85, icon: '🍦' },
    { id: 'prop_clock', category: 'room', slot: 'prop', name: '탁상 알람시계', price: 90, icon: '⏰' },
    { id: 'prop_coffee', category: 'room', slot: 'prop', name: '아이스 라떼', price: 95, icon: '☕' },
    { id: 'prop_bread', category: 'room', slot: 'prop', name: '갓 구운 크루아상', price: 95, icon: '🥐' },
    { id: 'prop_soccer', category: 'room', slot: 'prop', name: '축구공', price: 95, icon: '⚽' },
    { id: 'prop_flower', category: 'room', slot: 'prop', name: '꽃다발 화병', price: 100, icon: '💐' },
    { id: 'prop_sunflower', category: 'room', slot: 'prop', name: '해바라기 화분', price: 105, icon: '🌻' },
    { id: 'prop_cake', category: 'room', slot: 'prop', name: '딸기 케이크', price: 110, icon: '🍰' },
    { id: 'prop_duck', category: 'room', slot: 'prop', name: '노란 오리 인형', price: 110, icon: '🐥' },
    { id: 'prop_gift', category: 'room', slot: 'prop', name: '선물 상자', price: 115, icon: '🎁' },
    { id: 'prop_lamp', category: 'room', slot: 'prop', name: '무드 스탠드', price: 120, icon: '💡' },
    { id: 'prop_balloon', category: 'room', slot: 'prop', name: '하트 풍선 다발', price: 125, icon: '🎈' },
    { id: 'prop_globe', category: 'room', slot: 'prop', name: '반짝 지구본', price: 130, icon: '🌍' },
    { id: 'prop_teddy', category: 'room', slot: 'prop', name: '곰돌이 인형', price: 130, icon: '🧸' },
    { id: 'prop_shell', category: 'room', slot: 'prop', name: '진주 조개 쿠션', price: 130, icon: '🐚' },
    { id: 'prop_laptop', category: 'room', slot: 'prop', name: '공부 노트북', price: 145, icon: '💻' },
    { id: 'prop_coral', category: 'room', slot: 'prop', name: '바다 산호초 장식', price: 150, icon: '🪸' },
    { id: 'prop_guitar', category: 'room', slot: 'prop', name: '통기타', price: 155, icon: '🎸' },
    { id: 'prop_chandelier', category: 'room', slot: 'prop', name: '2단 디저트 스탠드', price: 160, icon: '🧁' },
    { id: 'prop_hamster', category: 'room', slot: 'prop', name: '볼빵빵 햄스터', price: 175, icon: '🐹' },
    { id: 'prop_tree', category: 'room', slot: 'prop', name: '싱그러운 실내 나무', price: 190, icon: '🌳' },
    { id: 'prop_trophy', category: 'room', slot: 'prop', name: '황금 트로피', price: 200, icon: '🏆' },
    { id: 'prop_rabbit', category: 'room', slot: 'prop', name: '아기 토끼', price: 210, icon: '🐰' },
    { id: 'prop_cat', category: 'room', slot: 'prop', name: '아기 고양이', price: 220, icon: '🐱' },
    { id: 'prop_puppy', category: 'room', slot: 'prop', name: '귀여운 강아지', price: 220, icon: '🐶' },
    { id: 'prop_treasure', category: 'room', slot: 'prop', name: '황금 보물상자', price: 240, icon: '💎' }
  ];

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function offsetDateISO(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // 이번 주 월~일 날짜 범위 반환
  function getWeekBounds(dateStr) {
    const d = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
    const day = d.getDay(); // 0=일, 1=월...
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(d);
    mon.setDate(d.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const fmt = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    return { start: fmt(mon), end: fmt(sun) };
  }

  function getLevelInfo(exp) {
    let current = LEVEL_THRESHOLDS[0];
    let next = LEVEL_THRESHOLDS[1];
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      if (exp >= LEVEL_THRESHOLDS[i].exp) {
        current = LEVEL_THRESHOLDS[i];
        next = LEVEL_THRESHOLDS[i + 1] || null;
      }
    }
    const progressPct = next
      ? Math.min(100, Math.round(((exp - current.exp) / (next.exp - current.exp)) * 100))
      : 100;
    return {
      level: current.level,
      title: current.title,
      exp,
      nextExp: next ? next.exp : current.exp,
      progressPct
    };
  }

  function getReadingRank(totalCount) {
    let rank = READING_RANKS[0];
    for (const r of READING_RANKS) {
      if (totalCount >= r.min) rank = r;
    }
    return rank;
  }

  function createDefaultRoles(students) {
    const sId = (idx) => (students && students[idx] ? students[idx].id : '');
    return [
      { id: 'role_1', title: '쓸기 (1분단)', desc: '1분단 바닥 깨끗이 쓸기', studentId: sId(0) },
      { id: 'role_2', title: '쓸기 (2분단)', desc: '2분단 바닥 깨끗이 쓸기', studentId: sId(1) },
      { id: 'role_3', title: '쓸기 (3분단)', desc: '3분단 바닥 깨끗이 쓸기', studentId: sId(2) },
      { id: 'role_4', title: '쓸기 (4분단)', desc: '4분단 바닥 깨끗이 쓸기', studentId: sId(3) },
      { id: 'role_5', title: '쓸기 (교실 앞)', desc: '교실 앞쪽 바닥 깨끗이 쓸기', studentId: sId(4) },
      { id: 'role_6', title: '쓸기 (교실 뒤)', desc: '교실 뒤쪽 바닥 깨끗이 쓸기', studentId: sId(5) },
      { id: 'role_7', title: '쓸기 (복도)', desc: '교실 복도 바닥 깨끗이 쓸기', studentId: '' },
      { id: 'role_8', title: '닦기 (사물함 위)', desc: '사물함 위 먼지 깨끗이 닦기', studentId: '' },
      { id: 'role_9', title: '닦기 (창틀)', desc: '교실 창틀 깨끗이 닦기', studentId: '' },
      { id: 'role_10', title: '사서 (1)', desc: '독서통장 검사 및 학급 문고 정리', studentId: '' },
      { id: 'role_11', title: '사서 (2)', desc: '독서통장 검사 및 학급 문고 정리', studentId: '' },
      { id: 'role_12', title: '사서 (3)', desc: '독서통장 검사 및 학급 문고 정리', studentId: '' },
      { id: 'role_13', title: '나누미 (1)', desc: '유인물 배부 도와주기', studentId: '' },
      { id: 'role_14', title: '나누미 (2)', desc: '유인물 배부 도와주기', studentId: '' },
      { id: 'role_15', title: '텃밭 요정 (1)', desc: '텃밭에 물주기', studentId: '' },
      { id: 'role_16', title: '텃밭 요정 (2)', desc: '텃밭에 물주기', studentId: '' },
      { id: 'role_17', title: '중재자', desc: '친구들 사이 갈등 중재 및 대화 돕기', studentId: '' },
      { id: 'role_18', title: '위험 알리미', desc: '교실·복도 위험 요소 살피고 알리기', studentId: '' },
      { id: 'role_19', title: '날짜 요정', desc: '칠판에 매일 날짜 적기', studentId: '' },
      { id: 'role_20', title: '급식 요정', desc: '칠판에 그날의 급식 적기', studentId: '' }
    ];
  }

  function getInitialState() {
    const today = getTodayISO();
    const { start: weekStart } = getWeekBounds(today);

    // 이번 주 내 날짜 생성 도우미
    const addDays = (iso, n) => {
      const d = new Date(iso + 'T00:00:00');
      d.setDate(d.getDate() + n);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    return {
      className: '잼린 선생님과 함께하는 5반',
      currentUser: { role: 'student', id: 'stu_1' }, // 기본 체험용 학생 로그인
      settings: {
        showFullRanking: true // 점수형 과제 전체 순위 공개 여부
      },
      students: [
        {
          id: 'stu_1',
          number: 1,
          name: '김민준',
          points: 340,
          exp: 280,
          statusMsg: '책 읽는 시간이 제일 좋아 📚',
          avatar: { skin: '#ffd9b3', face: 'face_sparkle', hair: 'hair_spiky', outfit: 'outfit_hoodie', hat: 'hat_cap', acc: 'acc_glasses' },
          room: {
            wall: 'wall_sky',
            floor: 'floor_wood',
            avatarPos: { x: 48, y: 68 },
            items: [
              { id: 'prop_bookshelf', x: 22, y: 58 },
              { id: 'prop_plant', x: 78, y: 62 },
              { id: 'prop_cat', x: 64, y: 78 }
            ]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'face_sparkle', 'hair_spiky', 'outfit_hoodie', 'hat_cap', 'acc_glasses', 'wall_sky', 'prop_bookshelf', 'prop_plant', 'prop_cat'],
          bag: [
            { uid: 'bag_1', rewardId: 'rew_snack_1', name: '새콤달콤 1개', icon: '🍬', kind: 'snack', status: 'owned', boughtAt: today }
          ],
          stickers: ['멋져요! 👍', '독서왕! 📚']
        },
        {
          id: 'stu_2',
          number: 2,
          name: '이서연',
          points: 420,
          exp: 470,
          statusMsg: '포인트 모아서 내 방 꾸미기 🏠',
          avatar: { skin: '#ffe0bd', face: 'face_smile', hair: 'hair_ribbon', outfit: 'outfit_hanbok', hat: '', acc: 'acc_star' },
          room: {
            wall: 'wall_pink',
            floor: 'floor_carpet',
            avatarPos: { x: 52, y: 68 },
            items: [
              { id: 'prop_bed', x: 24, y: 66 },
              { id: 'prop_teddy', x: 30, y: 60 },
              { id: 'prop_piano', x: 78, y: 66 }
            ]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'hair_ribbon', 'outfit_hanbok', 'acc_star', 'wall_pink', 'floor_carpet', 'prop_bed', 'prop_teddy', 'prop_piano'],
          bag: [
            { uid: 'bag_2', rewardId: 'rew_coupon_1', name: '자리 우선 선택권', icon: '💺', kind: 'coupon', status: 'requested', boughtAt: today }
          ],
          stickers: ['방이 너무 예뻐요! ✨']
        },
        {
          id: 'stu_3',
          number: 3,
          name: '박지호',
          points: 210,
          exp: 160,
          statusMsg: '받아쓰기 100점 도전! 💯',
          avatar: { skin: '#f5cfa0', face: 'face_cool', hair: 'hair_basic', outfit: 'outfit_sport', hat: '', acc: '' },
          room: {
            wall: 'wall_cream',
            floor: 'floor_check',
            avatarPos: { x: 50, y: 68 },
            items: [
              { id: 'prop_desk', x: 30, y: 68 },
              { id: 'prop_globe', x: 74, y: 66 }
            ]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'face_cool', 'outfit_sport', 'floor_check', 'prop_desk', 'prop_globe'],
          bag: [],
          stickers: []
        },
        {
          id: 'stu_4',
          number: 4,
          name: '최하은',
          points: 390,
          exp: 310,
          statusMsg: '오늘도 즐겁게 화이팅! ✨',
          avatar: { skin: '#ffe4c4', face: 'face_sparkle', hair: 'hair_ribbon', outfit: 'outfit_wizard', hat: 'hat_beret', acc: '' },
          room: {
            wall: 'wall_night',
            floor: 'floor_wood',
            avatarPos: { x: 46, y: 70 },
            items: [
              { id: 'prop_bookshelf', x: 20, y: 58 },
              { id: 'prop_puppy', x: 70, y: 75 }
            ]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'face_sparkle', 'hair_ribbon', 'outfit_wizard', 'hat_beret', 'wall_night', 'prop_bookshelf', 'prop_puppy'],
          bag: [],
          stickers: ['마법사 방 같아요! 🌟']
        },
        {
          id: 'stu_5',
          number: 5,
          name: '정우진',
          points: 180,
          exp: 110,
          statusMsg: '1인 1역 열심히 하는 중! 💪',
          avatar: { skin: '#f5cfa0', face: 'face_smile', hair: 'hair_basic', outfit: 'outfit_basic', hat: '', acc: '' },
          room: {
            wall: 'wall_mint',
            floor: 'floor_wood',
            avatarPos: { x: 50, y: 68 },
            items: [{ id: 'prop_plant', x: 26, y: 66 }]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'wall_mint', 'prop_plant'],
          bag: [],
          stickers: []
        },
        {
          id: 'stu_6',
          number: 6,
          name: '한소율',
          points: 290,
          exp: 260,
          statusMsg: '친구들아 오늘도 사이좋게 지내자 😊',
          avatar: { skin: '#ffd9b3', face: 'face_cool', hair: 'hair_basic', outfit: 'outfit_hoodie', hat: '', acc: 'acc_star' },
          room: {
            wall: 'wall_cream',
            floor: 'floor_wood',
            avatarPos: { x: 50, y: 68 },
            items: [{ id: 'prop_trophy', x: 75, y: 65 }]
          },
          ownedItems: ['face_smile', 'hair_basic', 'outfit_basic', 'wall_cream', 'floor_wood', 'face_cool', 'outfit_hoodie', 'acc_star', 'prop_trophy'],
          bag: [],
          stickers: []
        }
      ],
      assignments: [
        {
          id: 'asg_1',
          type: '받아쓰기',
          title: '3단원 받아쓰기',
          date: offsetDateISO(-3),
          maxScore: 100,
          rewardRule: { top3: 100, top6: 70, base: 40 },
          settled: true,
          scores: {
            stu_1: 95,
            stu_2: 100,
            stu_3: 85,
            stu_4: 95,
            stu_5: 80,
            stu_6: 90
          }
        },
        {
          id: 'asg_2',
          type: '수학 단원평가',
          title: '2단원 약수와 배수 단원평가',
          date: today,
          maxScore: 100,
          rewardRule: { top3: 120, top6: 80, base: 50 },
          settled: false,
          scores: {
            stu_1: 92,
            stu_2: 96,
            stu_3: 88,
            stu_4: 100,
            stu_5: 76,
            stu_6: 84
          }
        }
      ],
      readingLogs: [
        {
          id: 'read_1',
          studentId: 'stu_1',
          date: weekStart,
          bookTitle: '긴긴밤',
          author: '루리',
          sentence: '너를 만나기 위해 그 모든 긴긴밤을 건너왔나 봐.',
          thought: '코뿔소 노든과 어린 펭귄이 서로를 의지하며 걸어가는 모습이 정말 감동적이었다.',
          question: '내가 힘든 밤을 건널 때 가장 힘이 되는 존재는 누구일까?',
          stamped: true,
          bonusGiven: true
        },
        {
          id: 'read_2',
          studentId: 'stu_1',
          date: addDays(weekStart, 1),
          bookTitle: '긴긴밤',
          author: '루리',
          sentence: '우리가 함께라면 어디든 바다로 가는 길일 거야.',
          thought: '포기하지 않고 끝까지 약속을 지키는 마음이 멋졌다.',
          question: '작가는 왜 제목을 긴긴밤이라고 지었을까?',
          stamped: true,
          bonusGiven: false
        },
        {
          id: 'read_3',
          studentId: 'stu_1',
          date: addDays(weekStart, 2),
          bookTitle: '어린 왕자',
          author: '생텍쥐페리',
          sentence: '가장 중요한 것은 눈에 보이지 않아.',
          thought: '겉모습보다 마음으로 바라보는 것이 더 소중하다는 걸 알게 되었다.',
          question: '어른들은 왜 숫자에만 관심이 많을까?',
          stamped: false,
          bonusGiven: false
        },
        {
          id: 'read_4',
          studentId: 'stu_2',
          date: weekStart,
          bookTitle: '마당을 나온 암탉',
          author: '황선미',
          sentence: '소망을 품고 사는 것은 정말 멋진 일이다.',
          thought: '잎싹이 꿈을 향해 용기 있게 나아가는 모습이 인상 깊었다.',
          question: '나는 어떤 꿈을 품고 살아가고 싶을까?',
          stamped: true,
          bonusGiven: true
        },
        {
          id: 'read_5',
          studentId: 'stu_2',
          date: addDays(weekStart, 1),
          bookTitle: '마당을 나온 암탉',
          author: '황선미',
          sentence: '다르다는 것은 틀린 것이 아니다.',
          thought: '초록머리가 무리 속에서 자기 정체성을 찾아가는 과정이 뭉클했다.',
          question: '친구와 다른 점을 어떻게 존중해 줄 수 있을까?',
          stamped: true,
          bonusGiven: false
        },
        {
          id: 'read_6',
          studentId: 'stu_2',
          date: addDays(weekStart, 2),
          bookTitle: '시간을 파는 상점',
          author: '김선영',
          sentence: '시간은 흘러가는 것이 아니라 채워가는 것이다.',
          thought: '하루하루를 의미 있게 보내야겠다고 다짐했다.',
          question: '내가 남에게 팔고 싶은 소중한 시간은 언제일까?',
          stamped: true,
          bonusGiven: false
        },
        {
          id: 'read_7',
          studentId: 'stu_2',
          date: addDays(weekStart, 3),
          bookTitle: '시간을 파는 상점',
          author: '김선영',
          sentence: '진심은 언제나 통한다.',
          thought: '온조가 의뢰인들의 마음을 헤아려 주는 점이 따뜻했다.',
          question: '내가 친구에게 진심을 전했던 경험은 무엇일까?',
          stamped: false,
          bonusGiven: false
        },
        {
          id: 'read_8',
          studentId: 'stu_4',
          date: weekStart,
          bookTitle: '고양이 해결사 깜냥',
          author: '홍민정',
          sentence: '혼자보다 함께일 때 더 큰 용기가 난다.',
          thought: '깜냥의 유쾌한 해결 방법이 너무 재미있었다.',
          question: '우리 반에도 깜냥 같은 해결사가 있다면 어떤 일을 해결할까?',
          stamped: true,
          bonusGiven: false
        }
      ],
      rolesPeriod: '1학기 (3월~7월)',
      roles: createDefaultRoles([
        { id: 'stu_1' }, { id: 'stu_2' }, { id: 'stu_3' },
        { id: 'stu_4' }, { id: 'stu_5' }, { id: 'stu_6' }
      ]),
      shopRewards: [
        { id: 'rew_snack_1', kind: 'snack', name: '새콤달콤 1개', price: 120, stock: 15, icon: '🍬', desc: '달콤한 간식 1개 교환권' },
        { id: 'rew_snack_2', kind: 'snack', name: '초코파이 1개', price: 180, stock: 10, icon: '🍫', desc: '든든한 초코파이 1개 교환권' },
        { id: 'rew_snack_3', kind: 'snack', name: '미니 젤리', price: 100, stock: 20, icon: '🐻', desc: '귀여운 젤리 1봉지' },
        { id: 'rew_coupon_1', kind: 'coupon', name: '자리 우선 선택권', price: 350, stock: 5, icon: '💺', desc: '다음 자리 바꾸기 때 원하는 자리 선택!' },
        { id: 'rew_coupon_2', kind: 'coupon', name: '숙제 1회 면제권', price: 450, stock: 4, icon: '🎟️', desc: '원하는 날 숙제 1회를 면제받아요.' },
        { id: 'rew_coupon_3', kind: 'coupon', name: '급식 1등권', price: 250, stock: 8, icon: '🍱', desc: '오늘 급식 줄 맨 앞에서 받기!' },
        { id: 'rew_coupon_4', kind: 'coupon', name: '선생님과 보드게임권', price: 400, stock: 4, icon: '🎲', desc: '점심시간에 친구 1명과 함께 보드게임!' }
      ],
      logs: [
        { id: 'log_1', studentId: 'stu_1', points: 100, exp: 80, reason: '3단원 받아쓰기 (공동 2등)', date: offsetDateISO(-3) },
        { id: 'log_2', studentId: 'stu_2', points: 100, exp: 100, reason: '3단원 받아쓰기 (1등)', date: offsetDateISO(-3) },
        { id: 'log_3', studentId: 'stu_1', points: 30, exp: 30, reason: '독서통장 작성 & 선생님 도장', date: weekStart }
      ]
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        let changed = false;
        if (['5학년 2반 파니룸', '4학년 5반 파니룸'].includes(parsed.className)) {
          parsed.className = '잼린 선생님과 함께하는 5반';
          changed = true;
        }
        if (Array.isArray(parsed.roles) && parsed.roles.length === 6 && parsed.roles[0]?.title === '칠판 지우개') {
          parsed.roles = createDefaultRoles(parsed.students);
          changed = true;
        }
        if (changed) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saved state:', e);
    }
    const init = getInitialState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
    return init;
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getState() {
    return state;
  }

  function resetState() {
    state = getInitialState();
    saveState();
    return state;
  }

  function getStudent(id) {
    return state.students.find((s) => s.id === id);
  }

  function awardStudent(studentId, points, exp, reason) {
    const stu = getStudent(studentId);
    if (!stu) return { leveledUp: false };
    const prevLevel = getLevelInfo(stu.exp).level;
    stu.points = Math.max(0, stu.points + points);
    stu.exp = Math.max(0, stu.exp + exp);
    const nextLevel = getLevelInfo(stu.exp).level;

    state.logs.unshift({
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      studentId,
      points,
      exp,
      reason,
      date: getTodayISO()
    });
    saveState();
    return { leveledUp: nextLevel > prevLevel, newLevel: nextLevel };
  }

  function getWeeklyReadingCount(studentId) {
    const { start, end } = getWeekBounds(getTodayISO());
    return state.readingLogs.filter(
      (r) => r.studentId === studentId && r.date >= start && r.date <= end
    ).length;
  }

  function getTotalReadingCount(studentId) {
    return state.readingLogs.filter((r) => r.studentId === studentId).length;
  }

  function getMonthInfo(offset = 0) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    return {
      key: `${y}-${String(m).padStart(2, '0')}`,
      label: `${y}년 ${m}월`,
      shortLabel: `${m}월`
    };
  }

  function getRolesForMonth(monthKey) {
    if (!state.monthlyRoles) state.monthlyRoles = {};
    const map = state.monthlyRoles[monthKey];
    if (!map) {
      // 현재 달인 경우 기존 state.roles의 배정을 보존, 다른 달은 빈 배정으로 시작
      const curKey = getMonthInfo(0).key;
      if (monthKey === curKey) {
        const initMap = {};
        state.roles.forEach((r) => {
          if (r.studentId) initMap[r.id] = r.studentId;
        });
        state.monthlyRoles[monthKey] = initMap;
        return state.roles.map((r) => ({ ...r, studentId: initMap[r.id] || '' }));
      }
      return state.roles.map((r) => ({ ...r, studentId: '' }));
    }
    return state.roles.map((r) => ({ ...r, studentId: map[r.id] || '' }));
  }

  function setRoleAssignee(monthKey, roleId, studentId) {
    if (!state.monthlyRoles) state.monthlyRoles = {};
    if (!state.monthlyRoles[monthKey]) state.monthlyRoles[monthKey] = {};
    state.monthlyRoles[monthKey][roleId] = studentId;
    if (monthKey === getMonthInfo(0).key) {
      const r = state.roles.find((x) => x.id === roleId);
      if (r) r.studentId = studentId;
    }
    saveState();
  }

  function getStudentRole(studentId) {
    const curKey = getMonthInfo(0).key;
    return getRolesForMonth(curKey).find((r) => r.studentId === studentId);
  }

  window.ClassStore = {
    DECOR_ITEMS,
    STATUS_PRESETS,
    READING_RANKS,
    LEVEL_THRESHOLDS,
    getState,
    saveState,
    resetState,
    getStudent,
    awardStudent,
    getLevelInfo,
    getReadingRank,
    getWeeklyReadingCount,
    getTotalReadingCount,
    getStudentRole,
    getMonthInfo,
    getRolesForMonth,
    setRoleAssignee,
    getTodayISO,
    offsetDateISO,
    getWeekBounds
  };
})();
