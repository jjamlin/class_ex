// Fixed orthographic camera. Each floor axis is 360px wide and 170px deep.
window.RoomArt = (() => {
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const ellipse = (x,y,rx,ry,color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
  const rect = (x,y,w,h,color,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const star = (x,y,s,color) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${color}" d="M0-10 3-4 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-4Z"/>`;
  const paint = (id, colors, radial=false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${id}" ${radial ? 'cx="32%" cy="24%" r="78%"' : 'x2="0" y2="1"'}>
      ${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}
    </${tag}>`;
  };
  const svg = (view, body) => `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  function room(wall, floor, id) {
    const [light,dark,trim] = ({
      wall_pink:['#ffe4ee','#fac0d8','#c76b9b'],
      wall_mint:['#ddfff1','#a4e1cd','#40958f'],
      wall_sky:['#e3f6ff','#a6d6fa','#538ed0'],
      wall_lavender:['#f3e8ff','#d8b4fe','#8b5cf6'],
      wall_stripe:['#ffe4e6','#fff7ed','#f472b6'],
      wall_forest:['#dcfce7','#86efac','#16a34a'],
      wall_cafe:['#f5e6d3','#dfc1a0','#8d5b4c'],
      wall_bakery:['#fef9c3','#fde047','#d97706'],
      wall_brick:['#fed7aa','#ea9c72','#9a3412'],
      wall_ocean:['#bae6fd','#38bdf8','#0284c7'],
      wall_cherry:['#fce7f3','#f9a8d4','#db2777'],
      wall_sunset:['#fed7aa','#fda4af','#e11d48'],
      wall_rainbow:['#bae6fd','#fbcfe8','#60a5fa'],
      wall_night:['#565396','#2a285e','#9789de'],
      wall_space:['#1e1b4b','#0f172a','#818cf8']
    })[wall] || ['#ffefcf','#f4c598','#c37856'];
    const night = wall === 'wall_night' || wall === 'wall_space';
    const check = floor === 'floor_check', pink = floor === 'floor_carpet';
    const grass = floor === 'floor_grass', sand = floor === 'floor_sand', marble = floor === 'floor_marble';
    const darkwood = floor === 'floor_darkwood', tatami = floor === 'floor_tatami';
    const cloud = floor === 'floor_cloud', starFloor = floor === 'floor_star';
    const ref = key => `url(#${id}-${key})`;
    const tiles = repeat(12,j => repeat(check ? 12 : 6,i => {
      const width = check ? 1 : 2;
      const color = check ? ['#fffcff','#c5d8ee'][(i+j)%2] :
        pink ? ['#ffcedf','#ffc1d9'][(i+j)%2] :
        grass ? ['#86efac','#6ee7b7','#a7f3d0','#4ade80'][(i+3*j)%4] :
        sand ? ['#fde68a','#fcd34d','#fef08a','#fbbf24'][(i+3*j)%4] :
        marble ? ['#ffffff','#f1f5f9','#f8fafc','#e2e8f0'][(i+3*j)%4] :
        darkwood ? ['#92400e','#78350f','#a16207','#854d0e'][(i+3*j)%4] :
        tatami ? ['#d9f99d','#bef264'][(i+j)%2] :
        cloud ? ['#ffffff','#e0f2fe','#f0f9ff','#dbeafe'][(i+3*j)%4] :
        starFloor ? ['#312e81','#1e1b4b','#3730a3','#1e293b'][(i+3*j)%4] :
        ['#f8cf9e','#ffe1b9','#ffd9a7','#ffdfb3'][(i+3*j)%4];
      return rect(i*width,j,width-.025,.97,color);
    }));
    const wallDecor = wall === 'wall_forest'
      ? `${repeat(5,i=>`<circle cx="${35+i*75}" cy="24" r="34" fill="#4ade8044"/>`)}${rect(0,155,360,67,'#22c55e18')}`
      : wall === 'wall_cafe'
      ? `${rect(0,145,360,77,'#78350f22')}${rect(110,45,140,86,'#292524',8)}${rect(116,51,128,74,'#44403c',4)}<path d="M135 76H225M135 94H205" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/>`
      : wall === 'wall_ocean'
      ? `${repeat(8,i=>`<circle cx="${25+i*44}" cy="${35+(i*37)%130}" r="${6+i%4*3}" fill="#ffffff55"/>`)}${repeat(6,i=>`<path d="M${30+i*60} 222Q${20+i*60} 175 ${34+i*60} 140" stroke="#0d948855" stroke-width="8" stroke-linecap="round" fill="none"/>`)}`
      : wall === 'wall_bakery'
      ? `${repeat(9,i=>`<path d="M${i*40} 0H${i*40+40}V34Q${i*40+20} 48 ${i*40} 34Z" fill="${i%2?'#fb7185':'#fff7ed'}"/>`)}${rect(120,65,120,62,'#fffbeb',10)}<circle cx="180" cy="96" r="18" fill="#f59e0b55"/>`
      : wall === 'wall_brick'
      ? repeat(9,j=>repeat(7,i=>rect(i*56+(j%2?-22:0),j*25+6,50,18,'#c2410c22',3)))
      : wall === 'wall_stripe'
      ? repeat(10,i=>rect(i*36,0,18,230,'#ffffff55'))
      : wall === 'wall_cherry'
      ? `${repeat(14,i=>`<ellipse cx="${20+i*25}" cy="${30+(i*47)%160}" rx="7" ry="4" transform="rotate(${i*23} ${20+i*25} ${30+(i*47)%160})" fill="#ffffffaa"/>`)}${repeat(6,i=>`<circle cx="${35+i*62}" cy="18" r="22" fill="#f472b655"/>`)}`
      : wall === 'wall_rainbow'
      ? `<path d="M40 222A140 140 0 0 1 320 222" fill="none" stroke="#f472b666" stroke-width="14"/><path d="M60 222A120 120 0 0 1 300 222" fill="none" stroke="#fde04788" stroke-width="14"/><path d="M80 222A100 100 0 0 1 280 222" fill="none" stroke="#60a5fa66" stroke-width="14"/>`
      : wall === 'wall_space'
      ? `${repeat(12,j=>repeat(14,i=>star(10+i*25+j%2*10,18+j*19,.28,'#ffffffbb')))}${ellipse(95,78,28,28,'#818cf888')}${ellipse(95,78,46,9,'#c7d2fe55')}${ellipse(265,122,18,18,'#fb923c88')}`
      : wall === 'wall_sunset'
      ? `${ellipse(180,128,44,44,'#fef08a88')}${repeat(6,i=>star(30+i*58,28+(i%2)*16,.3,'#fff7edaa'))}`
      : wall === 'wall_pink'
      ? `${repeat(6,i=>`<path d="M${i*60} 0Q${i*60+30} 36 ${i*60+60} 0Z" fill="#f472b666"/>`)}${repeat(11,j=>repeat(14,i=>star(10+i*25+j%2*10,18+j*19,.26,'#ffffffbb')))}`
      : repeat(11,j=>repeat(14,i=>star(10+i*25+j%2*10,18+j*19,night ? .33 : .23,'#ffffff99')));

    const [rugRim, rugTop, rugCore] = grass
      ? ['#16a34a','#4ade80',['#ecfdf5','#bbf7d0']]
      : sand
      ? ['#0284c7','#38bdf8',['#f0f9ff','#bae6fd']]
      : starFloor
      ? ['#6366f1','#818cf8',['#e0e7ff','#c7d2fe']]
      : cloud
      ? ['#60a5fa','#93c5fd',['#ffffff','#eff6ff']]
      : wall === 'wall_cafe' || wall === 'wall_bakery' || wall === 'wall_brick'
      ? ['#b45309','#f59e0b',['#fffbeb','#fde68a']]
      : ['#de7582','#ff99a3',['#fff5db','#ffdeba']];

    const panel = `${rect(0,0,360,230,ref('wall'))}
      ${repeat(15,i => rect(i*24,0,11,230,'#ffffff19'))}
      ${wallDecor}
      ${rect(0,222,360,8,'#fff9f0')}
      ${rect(0,0,360,6,'#fff9f0')}${rect(0,6,360,3,trim)}`;
    return svg('0 -60 800 620',`<defs>
      ${paint(id+'-wall',[light,dark])}
      ${paint(id+'-rug',rugCore)}
      </defs>
      <path d="M40 365L400 535 760 365" stroke="#7860ad33" stroke-width="24" stroke-linejoin="round" fill="none"/>
      <path d="M40 350L400 520 760 350V368L400 538 40 368Z" fill="#b77865"/>
      <path d="M40 350L400 520 760 350" fill="none" stroke="#fff1d9" stroke-width="12"/>
      <g transform="matrix(1 -.47222 0 1 40 120)">${panel}</g>
      <g transform="matrix(1 .47222 0 1 400 -50)">${panel}${rect(0,0,360,230,'#54276412')}</g>
      <path d="M40 120V350 M760 120V350 M400 -50V180" stroke="#fff7e8" stroke-width="7"/>
      <g transform="matrix(30 14.16667 -30 14.16667 400 180)">
        ${rect(0,0,12,12,check?'#fff':pink?'#ffbad2':grass?'#4ade80':sand?'#fcd34d':'#dca77c')}${tiles}
        ${rect(0,0,12,.28,'#82534122')}${rect(0,0,.28,12,'#82534122')}
      </g>
      ${ellipse(400,370,174,82,'#95604f33') }
      ${ellipse(400,365,174,82,rugRim) }
      ${ellipse(400,361,174,82,rugTop) }
      <ellipse cx="400" cy="361" rx="162" ry="74" fill="none" stroke="#fff7e7" stroke-width="3" stroke-dasharray="7 6"/>
      ${ellipse(400,361,148,66,ref('rug'))}
      ${repeat(12,i=>star(400+126*Math.cos(i*Math.PI/6),361+52*Math.sin(i*Math.PI/6),.7,'#f5af74'))}`);
  }

  function doll(a,gender,id) {
    const ribbon = a.hair === 'hair_ribbon', spikes = a.hair === 'hair_spiky';
    const bob = a.hair === 'hair_bob', ponytail = a.hair === 'hair_ponytail', curly = a.hair === 'hair_curly';
    const wizard = a.outfit === 'outfit_wizard', hanbok = a.outfit === 'outfit_hanbok';
    const hoodie = a.outfit === 'outfit_hoodie', sport = a.outfit === 'outfit_sport';
    const school = a.outfit === 'outfit_school', pajama = a.outfit === 'outfit_pajama';
    const chef = a.outfit === 'outfit_chef', dress = a.outfit === 'outfit_dress';
    const astronaut = a.outfit === 'outfit_astronaut';
    const cloth = wizard ? ['#c6afff','#8963da','#433384'] : hanbok ? ['#ffb6ce','#ff779c','#be366f'] :
      hoodie ? ['#a1ffdf','#4fd7ca','#26979f'] : sport ? ['#ffba89','#ff755f','#b1334b'] :
      school ? ['#94a3b8','#334155','#0f172a'] : pajama ? ['#e0f2fe','#7dd3fc','#0284c7'] :
      chef ? ['#ffffff','#f1f5f9','#cbd5e1'] : dress ? ['#fde68a','#f472b6','#be185d'] :
      astronaut ? ['#ffffff','#e2e8f0','#64748b'] : ['#a9ddff','#568bff','#3443aa'];
    const colors = {
      hair: spikes ? ['#535979','#35334f','#181633'] : ribbon || ponytail ? ['#ae6c51','#754132','#421d26'] :
        curly ? ['#92400e','#653118','#3b1d0d'] : bob ? ['#6b3e2e','#45251a','#24120c'] : ['#905a43','#583127','#301924'],
      skin:['#fff2de',/^#[a-f0-9]{6}$/i.test(a.skin)?a.skin:'#ffdbbf','#e8916e'],
      cloth, shoe:['#766589','#494361','#26233e'], snow:['white','#fff9ef','#d3c9db'],
      red:['#ffb1ae','#ff5571','#b22b54'], gold:['#fffac4','#ffcb37','#db791d']
    };
    const ink = key => `url(#${id}-${key})`;
    const ball = (x,y,rx,ry,key) => ellipse(x,y,rx,ry,ink(key));
    const sides = fn => fn(-1)+fn(1);
    const eyes = sides(k=>{
      const x=54+k*12;
      if(a.face==='face_happy') return `<path d="M${x-5} 49Q${x} 43 ${x+5} 49" fill="none" stroke="#391f33" stroke-width="3" stroke-linecap="round"/>`;
      if(a.face==='face_cool' && k===1) return '<path d="M62 49Q66 44 71 49" fill="none" stroke="#462438" stroke-width="3" stroke-linecap="round"/>';
      return ellipse(x,48,4.3,6.1,'#391f33') + ellipse(x-1,46,1.65,1.9,'white') +
        (a.face==='face_sparkle'?star(x+1,50,.28,'#ffea8b'):ellipse(x+1,51,1,.8,'#bb7e66'));
    });
    const mouth = a.face==='face_cat'
      ? '<path d="M49 58Q52 62 55 58Q58 62 61 58" fill="none" stroke="#a4484c" stroke-width="2.2" stroke-linecap="round"/>'
      : a.face==='face_shy'
      ? '<ellipse cx="55" cy="59" rx="3" ry="2" fill="#fb7185"/>'
      : '<path d="M50 57Q55 63 60 57" fill="none" stroke="#a4484c" stroke-width="2.3" stroke-linecap="round"/>';
    const hat = {
      hat_cap:ball(49,22,33,15,'cloth')+ball(49,9,4,3,'cloth')+ball(64,30,26,6,'cloth')+star(53,20,.65,'white'),
      hat_bucket:`<ellipse cx="50" cy="24" rx="36" ry="9" fill="#facc15"/><path d="M26 24Q50 4 74 24Z" fill="#fde047"/>`,
      hat_beret:`<g transform="rotate(-12 50 18)">${ball(50,18,34,13,'red')}${ball(50,5,4,4,'red')}${star(68,21,.65,'#fff3a4')}</g>`,
      hat_bunny:`${ellipse(34,12,7,18,'#fbcfe8')}${ellipse(34,12,3.5,12,'#f472b6')}${ellipse(66,12,7,18,'#fbcfe8')}${ellipse(66,12,3.5,12,'#f472b6')}`,
      hat_cat:`<path fill="#334155" d="M26 26L30 6L46 20Z M74 26L70 6L54 20Z"/><path fill="#fda4af" d="M30 22L32 12L41 19Z M70 22L68 12L59 19Z"/>`,
      hat_flower:`${repeat(5,i=>ellipse(30+i*10,22,6,6,['#fb7185','#fde047','#f472b6','#c084fc','#60a5fa'][i]))}`,
      hat_wizard:`<ellipse cx="50" cy="26" rx="36" ry="7" fill="#312e81"/><path fill="#4338ca" d="M28 26L50 -10L72 26Z"/>${star(50,14,.8,'#fde047')}`,
      hat_crown:`<path d="M32 23L29 5 42 13 50 1 59 13 72 5 68 23Q50 29 32 23" fill="${ink('gold')}"/>${ball(51,17,4,5,'red')}`
    }[a.hat] || '';
    // Scale both hair layers and headwear around the neck, keeping the feet fixed.
    const headScale = 'translate(50 69) scale(.76) translate(-50 -69)';
    return svg('0 12 100 110',`<defs>${Object.entries(colors).map(([k,v])=>paint(id+'-'+k,v,true)).join('')}</defs>
      ${ellipse(50,112,36,7,'#602e5433')}
      ${gender==='여'||bob?`<g transform="${headScale}">${ball(49,53,37,36,'hair')}</g>`:''}
      ${ponytail?`<g transform="${headScale}">${ellipse(80,46,12,20,'#754132')}${ellipse(76,34,7,5,'#f472b6')}</g>`:''}
      ${sides(k=>ball(50+k*11,99,8,12,'snow')+ball(52+k*12,109,12,7,'shoe')+ball(52+k*12,112,11,3,'snow'))}
      ${wizard||hanbok||dress?`<path d="M35 68L17 99Q50 111 83 99L65 68Z" fill="${ink('cloth')}"/>`:''}
      ${sides(k=>`<g transform="rotate(${-k*19} ${50+k*17} 75)">${ball(50+k*17,81,8,14,hanbok?'snow':'cloth')}${ball(50+k*17,93,6,7,'skin')}</g>`)}
      ${ball(50,83,21,18,'cloth')}
      ${hoodie?ball(50,72,25,9,'cloth')+rect(43,85,16,8,'#258d9355',4):''}
      ${hanbok?ball(50,76,20,10,'snow')+ball(55,81,6,4,'red'):''}
      ${school?'<path d="M44 70H56L54 84L50 88L46 84Z" fill="#ef4444"/>':''}
      ${pajama?repeat(3,i=>star(42+i*9,82,.45,'#fef08a')):''}
      ${chef?rect(45,76,3,3,'#334155',2)+rect(52,76,3,3,'#334155',2)+rect(45,84,3,3,'#334155',2)+rect(52,84,3,3,'#334155',2):''}
      ${astronaut?rect(40,76,20,14,'#38bdf8',4):''}
      ${sport?'<path d="M35 86H66" stroke="white" stroke-width="5"/>':''}
      ${wizard||dress||!sport&&!hanbok&&!hoodie&&!school&&!pajama&&!chef&&!astronaut?star(54,83,.72,'#ffdf66'):''}
      ${a.acc==='acc_ribbon_bow'?'<path d="M41 71L50 75L59 71L59 79L50 75L41 79Z" fill="#ff5571"/>':''}
      <g transform="${headScale}"><g class="doll-head">
      ${ribbon?sides(k=>ball(50+34*k,53,14,18,'hair')+ball(50+33*k,40,9,5,'red')+ball(50+33*k,40,4,4,'gold')):''}
      ${curly?sides(k=>ball(50+32*k,44,12,12,'hair')+ball(50+26*k,26,11,11,'hair')):''}
      ${ball(49,40,36,33,'hair')}
      ${sides(k=>ball(50+30*k,50,6,8,'skin'))}
      ${ball(52,46,30,26,'skin')}
      ${sides(k=>ellipse(53+k*19,56,6,3.4,a.face==='face_shy'?'#fb7185cc':'#ff7a7899'))}
      ${eyes}
      ${mouth}
      ${a.acc==='acc_glasses'?'<g stroke="#493653" stroke-width="2" fill="#ffffff16"><circle cx="42" cy="48" r="10"/><circle cx="66" cy="48" r="10"/><path d="M52 47H56"/></g>':''}
      ${a.acc==='acc_sunglasses'?'<g fill="#0f172a"><rect x="33" y="42" width="18" height="12" rx="4"/><rect x="57" y="42" width="18" height="12" rx="4"/><rect x="51" y="46" width="6" height="3"/></g>':''}
      ${a.acc==='acc_headphones'?'<path d="M18 48A32 32 0 0 1 82 48" fill="none" stroke="#f472b6" stroke-width="7"/><rect x="12" y="42" width="11" height="18" rx="5" fill="#ec4899"/><rect x="77" y="42" width="11" height="18" rx="5" fill="#ec4899"/>':''}
      ${a.acc==='acc_star'?star(73,55,.55,'#fff987'):''}
      ${a.acc==='acc_heart'?'<path d="M72 52c-2-3-6 0-3 4l3 3 3-3c3-4-1-7-3-4Z" fill="#fb7185"/>':''}
      ${ball(48,25,31,14,'hair')}
      ${repeat(4,i=>`<g transform="rotate(${i*17-32} ${26+i*15} 30)">${ball(26+i*15,29,10,i===0?15:11,'hair')}</g>`)}
      ${spikes?repeat(3,i=>`<path fill="${ink('hair')}" d="M${22+i*17} 20l7 -17 15 19Z"/>`):''}
      ${gender==='여'?sides(k=>ball(50+k*30,45,5,16,'hair')):gender==='남'?ball(26,34,7,12,'hair'):''}
      ${hat}</g></g>`);
  }

  function prop(type) {
    // Project the top and two visible sides of each solid onto the floor axes.
    function box(x,y,z,w,d,h,c='#ffd9a5') {
      const p = (i,j,k) => `${90+i-j},${125+(i+j)*.4722-k}`;
      const a=p(x,y,z+h), b=p(x+w,y,z+h), f=p(x+w,y+d,z+h), l=p(x,y+d,z+h);
      const u=p(x+w,y,z), v=p(x+w,y+d,z), t=p(x,y+d,z);
      return `<g fill="${c}"><polygon points="${a} ${b} ${f} ${l}"/>
        <polygon points="${l} ${f} ${v} ${t}"/><polygon points="${b} ${f} ${v} ${u}"/>
        <polygon fill="#75243d30" points="${l} ${f} ${v} ${t}"/>
        <polygon fill="#55183555" points="${b} ${f} ${v} ${u}"/></g>`;
    }
    let art = '';
    const wood='#b97259';
    if(type==='prop_bed') {
      art=box(-30,-55,0,60,9,52)+box(-30,-48,4,60,102,14,wood)+box(-30,-48,18,60,102,12,'#fff9ef')
        +box(-23,-44,30,46,23,9,'#fff2ca')+box(-31,-12,26,62,67,12,'#ff8faa')+box(-31,-13,38,62,10,3,'#fff3eb');
    } else if(type==='prop_desk') {
      art=repeat(4,i=>box(i%2?32:-38,i<2?-20:13,0,7,7,42,wood))+box(-42,-24,42,84,48,7)
        +box(-32,-15,49,23,24,6,'#73c4bf')+box(-32,-15,55,23,24,3,'#fffce3')+box(6,-13,49,23,28,3,'#fff');
    } else if(type==='prop_bookshelf'||type==='prop_piano') {
      const piano=type==='prop_piano', c=piano?'#605374':'#e6a170';
      art=box(-39,-16,0,78,29,piano?61:85,c);
      if(piano) {
        art+=box(-40,12,30,80,20,8,c)+repeat(15,i=>box(-38+i*5,13,38,4.7,18,3,'white'))
          +repeat(10,i=>box(-35+i*7,13,41,3,10,3,'#39304c'));
      } else {
        art+=repeat(3,j=>box(-39,12,26*j,78,10,4)+repeat(9,i=>box(-35+i*8,13,j*26+4,7,8,19-i%3*2,['#ff919b','#75cabc','#fff2ae','#89a6ff'][(i+j)%4])));
      }
      art+=box(-40,-17,piano?61:85,80,35,5,c);
    } else if(type==='prop_plant') {
      art=repeat(7,i=>`<ellipse transform="rotate(${i*26-78} 90 97)" cx="90" cy="72" rx="11" ry="${i%2?33:25}" fill="${i%2?'#50ae77':'#87d488'}"/>`)
        +'<path fill="#ee8b60" d="M67 94H113L107 124Q90 131 73 124Z"/>'+rect(65,90,50,10,'#ffc792',4);
    } else if(type==='prop_globe') {
      art=ellipse(90,124,26,7,wood)+rect(86,89,8,34,wood)+ellipse(90,78,33,33,'#48a8df')
        +'<path d="M62 70Q73 43 99 48L91 65 79 74 82 90 65 81 M100 79L117 70 119 88 93 108Z" fill="#97e59b"/>'+ellipse(78,61,9,6,'#ffffff77');
    } else if(type==='prop_sofa') {
      art=box(-42,-22,0,84,42,18,'#fca5a5')+box(-42,-22,18,84,12,26,'#f87171')
        +box(-42,-10,18,12,30,16,'#f87171')+box(30,-10,18,12,30,16,'#f87171')
        +box(-26,-8,18,24,24,6,'#fff1f2')+box(2,-8,18,24,24,6,'#fff1f2');
    } else if(type==='prop_table') {
      art=rect(85,84,10,36,wood)+ellipse(90,121,24,8,wood)+ellipse(90,82,42,19,'#fde68a')+ellipse(90,79,42,19,'#fffbeb');
    } else if(type==='prop_cabinet') {
      art=box(-40,-18,0,80,34,72,'#f5d0a9')+box(-36,16,36,72,6,30,'#bae6fd')
        +box(-30,10,40,16,12,10,'#fda4af')+box(-6,10,40,16,12,10,'#fde047')+box(18,10,40,14,12,10,'#c084fc')
        +box(-42,-20,72,84,38,6,'#b97259');
    } else if(type==='prop_aquarium') {
      art=box(-36,-18,0,72,34,26,wood)+box(-34,-16,26,68,30,44,'#38bdf8')
        +ellipse(76,78,9,5,'#fb923c')+ellipse(106,86,8,4,'#fde047')+box(-35,-17,70,70,32,4,'#1e293b');
    } else if(type==='prop_cake') {
      art=ellipse(90,118,32,12,'#fff')+box(-20,-20,10,40,40,22,'#ffe4e6')+box(-20,-20,32,40,40,6,'#fff1f2')
        +ellipse(84,82,5,6,'#ef4444')+ellipse(96,84,5,6,'#ef4444');
    } else if(type==='prop_coffee') {
      art=ellipse(90,118,28,10,'#fff')+rect(74,80,32,36,'#d97706',6)+rect(78,76,24,10,'#fffbeb',4)
        +'<path d="M106 88Q118 88 118 98T106 108" stroke="#d97706" stroke-width="5" fill="none"/>';
    } else if(type==='prop_lamp') {
      art=ellipse(90,122,22,8,'#64748b')+rect(87,64,6,58,'#94a3b8')
        +'<path fill="#fde047" d="M68 68L78 38H102L112 68Z"/>'+ellipse(90,68,22,6,'#fef08a');
    } else if(type==='prop_flower') {
      art=rect(78,92,24,30,'#fbcfe8',6)+ellipse(78,80,10,10,'#f472b6')+ellipse(102,80,10,10,'#c084fc')+ellipse(90,72,11,11,'#fbbf24');
    } else if(type==='prop_shell') {
      art=ellipse(90,108,34,20,'#fbcfe8')+ellipse(90,94,28,22,'#f472b6')+ellipse(90,98,9,9,'#fffbeb');
    } else if(type==='prop_bread') {
      art=ellipse(90,118,34,12,'#fde68a')+ellipse(90,102,28,14,'#d97706')+ellipse(76,105,12,8,'#f59e0b')+ellipse(104,105,12,8,'#f59e0b');
    } else if(type==='prop_tree') {
      art=box(-16,-16,0,32,32,20,'#d97706')+rect(84,68,12,48,'#92400e')
        +ellipse(90,56,42,30,'#16a34a')+ellipse(72,46,24,20,'#22c55e')+ellipse(108,48,22,18,'#4ade80')
        +ellipse(90,34,26,20,'#86efac')+ellipse(104,42,5,4,'#fbbf24');
    } else if(type==='prop_campfire') {
      art='<path fill="#fb923c" d="M40 122L90 42L140 122Z"/><path fill="#fed7aa" d="M72 122L90 76L108 122Z"/>'
        +'<path fill="#1e293b" d="M82 122L90 92L98 122Z"/>'+star(90,36,1.1,'#fde047');
    } else if(type==='prop_espresso') {
      art=box(-36,-18,0,72,34,24,'#78350f')+box(-30,-14,24,60,26,46,'#cbd5e1')
        +rect(76,66,28,16,'#334155',4)+rect(82,86,16,10,'#fff',3)+box(-26,-10,70,52,20,8,'#475569');
    } else if(type==='prop_coral') {
      art=ellipse(90,122,36,10,'#fcd34d')
        +'<path d="M70 118V78M70 96L56 84M70 90L82 78" stroke="#fb7185" stroke-width="10" stroke-linecap="round" fill="none"/>'
        +'<path d="M108 118V72M108 92L122 80" stroke="#a855f7" stroke-width="9" stroke-linecap="round" fill="none"/>'
        +star(90,114,1.1,'#f59e0b');
    } else if(type==='prop_treasure') {
      art=box(-32,-20,0,64,40,34,'#92400e')+box(-34,-22,34,68,44,12,'#b45309')
        +box(-30,-14,26,60,28,8,'#fde047')+rect(84,78,12,14,'#fbbf24',3)+star(76,72,1,'#38bdf8')+star(102,70,.9,'#f472b6');
    } else if(type==='prop_vanity') {
      art=box(-36,-16,0,72,32,42,'#fbcfe8')+box(-38,-18,42,76,36,6,'#f472b6')
        +ellipse(90,46,24,28,'#f472b6')+ellipse(90,46,18,22,'#e0f2fe')+star(90,20,.9,'#fde047');
    } else if(type==='prop_chandelier') {
      art=ellipse(90,122,22,7,'#f472b6')+rect(87,64,6,58,'#f472b6')+ellipse(90,96,34,11,'#fff1f2')
        +ellipse(90,70,24,8,'#fff1f2')+ellipse(76,90,6,6,'#fb7185')+ellipse(104,90,6,6,'#fde047')+ellipse(90,63,6,7,'#c084fc');
    } else if(type==='prop_oven') {
      art=box(-38,-20,0,76,38,68,'#dc2626')+box(-36,-18,68,72,34,8,'#991b1b')
        +'<path fill="#1e293b" d="M68 118V82Q90 66 112 82V118Z"/><path fill="#fb923c" d="M76 116V96Q90 84 104 96V116Z"/>';
    } else if(type==='prop_wardrobe') {
      art=box(-34,-18,0,68,36,88,'#c49a6c')+box(-30,18,6,28,4,76,'#deb887')+box(2,18,6,28,4,76,'#deb887')
        +ellipse(84,84,3,3,'#92400e')+ellipse(96,84,3,3,'#92400e');
    } else if(type==='prop_tv') {
      art=box(-42,-16,0,84,30,24,wood)+box(-36,-6,26,72,8,44,'#1e293b')+box(-32,-2,30,64,4,36,'#38bdf8');
    } else if(type==='prop_fridge') {
      art=box(-28,-20,0,56,38,84,'#bbf7d0')+rect(68,76,4,16,'#15803d',2)+rect(68,48,4,14,'#15803d',2);
    } else if(type==='prop_chair_bean') {
      art=ellipse(90,104,40,26,'#c4b5fd')+ellipse(90,94,32,20,'#ddd6fe')+ellipse(90,90,22,12,'#ede9fe');
    } else if(type==='prop_cat_tower') {
      art=box(-30,-20,0,60,40,12,'#fed7aa')+rect(84,54,12,68,'#d97706')+box(-26,-16,42,52,32,10,'#fde68a')
        +box(-18,-12,72,36,24,18,'#fb923c');
    } else if(type==='prop_shelf_wall') {
      art=box(-38,-14,0,76,26,12,'#e9d5ff')+box(-38,-14,34,76,26,8,'#d8b4fe')+box(-38,-14,64,76,26,8,'#c084fc');
    } else if(type==='prop_easel') {
      art='<path d="M68 124L90 44L112 124" stroke="#92400e" stroke-width="6" fill="none"/>'
        +rect(60,52,60,44,'#fffbeb',4)+ellipse(80,74,10,10,'#f472b6')+ellipse(100,68,9,9,'#38bdf8');
    } else if(type==='prop_arcade') {
      art=box(-26,-18,0,52,34,82,'#6366f1')+box(-20,-10,44,40,14,24,'#0f172a')+box(-16,-6,48,12,6,14,'#4ade80')
        +ellipse(84,84,4,4,'#ef4444')+ellipse(98,84,4,4,'#fde047');
    } else if(type==='prop_cactus') {
      art='<path fill="#ee8b60" d="M70 96H110L104 124H76Z"/>'
        +rect(82,56,16,42,'#22c55e',8)+rect(66,70,16,10,'#22c55e',5)+rect(66,60,10,18,'#22c55e',5)
        +rect(98,74,16,10,'#22c55e',5)+rect(104,64,10,18,'#22c55e',5);
    } else if(type==='prop_sunflower') {
      art='<path fill="#d97706" d="M70 96H110L104 124H76Z"/>'+rect(87,66,6,32,'#16a34a')
        +repeat(8,i=>`<ellipse cx="${90+Math.cos(i*Math.PI/4)*18}" cy="${56+Math.sin(i*Math.PI/4)*18}" rx="8" ry="8" fill="#facc15"/>`)
        +ellipse(90,56,14,14,'#78350f');
    } else if(type==='prop_icecream') {
      art='<path fill="#d97706" d="M72 88L90 126L108 88Z"/>'+ellipse(90,78,20,16,'#fbcfe8')+ellipse(90,62,16,14,'#fef08a')+ellipse(90,48,5,5,'#ef4444');
    } else if(type==='prop_clock') {
      art=ellipse(90,88,28,28,'#fb7185')+ellipse(90,88,22,22,'#fffbeb')+ellipse(70,62,9,9,'#f43f5e')+ellipse(110,62,9,9,'#f43f5e')
        +'<path d="M90 88V74M90 88L102 92" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>';
    } else if(type==='prop_soccer') {
      art=ellipse(90,98,26,26,'#ffffff')+'<polygon points="90,86 101,94 97,107 83,107 79,94" fill="#1e293b"/>'
        +ellipse(90,74,6,4,'#1e293b')+ellipse(112,96,5,6,'#1e293b')+ellipse(68,96,5,6,'#1e293b');
    } else if(type==='prop_duck') {
      art=ellipse(90,104,24,18,'#fde047')+ellipse(90,78,20,18,'#facc15')+ellipse(90,84,9,5,'#fb923c')
        +ellipse(82,74,3,4,'#1e293b')+ellipse(98,74,3,4,'#1e293b');
    } else if(type==='prop_gift') {
      art=box(-26,-20,0,52,40,44,'#fb7185')+box(-28,-22,38,56,44,10,'#f43f5e')+rect(85,70,10,50,'#fde047')+ellipse(90,62,14,7,'#fde047');
    } else if(type==='prop_balloon') {
      art='<path d="M74 66L90 124M106 62L90 124M90 52L90 124" stroke="#64748b" stroke-width="2"/>'
        +ellipse(74,56,14,17,'#fb7185')+ellipse(106,52,14,17,'#60a5fa')+ellipse(90,42,16,19,'#fde047');
    } else if(type==='prop_laptop') {
      art=box(-30,-10,0,60,30,6,'#94a3b8')+box(-28,-14,6,56,8,34,'#334155')+box(-24,-10,10,48,4,26,'#7dd3fc');
    } else if(type==='prop_guitar') {
      art=ellipse(90,104,24,22,'#d97706')+ellipse(90,82,16,14,'#d97706')+ellipse(90,100,8,8,'#451a03')+rect(86,38,8,44,'#78350f');
    } else if(type==='prop_hamster') {
      art=ellipse(90,102,24,22,'#fed7aa')+ellipse(90,106,15,14,'#fff7ed')+ellipse(76,78,8,8,'#fb923c')+ellipse(104,78,8,8,'#fb923c')
        +ellipse(82,94,3.5,4,'#1e293b')+ellipse(98,94,3.5,4,'#1e293b')+ellipse(90,100,4,3,'#fb7185');
    } else if(type==='prop_rabbit') {
      art=ellipse(90,104,22,20,'#fff')+ellipse(78,58,7,20,'#fff')+ellipse(102,58,7,20,'#fff')
        +ellipse(78,58,3.5,13,'#fbcfe8')+ellipse(102,58,3.5,13,'#fbcfe8')+ellipse(90,84,22,19,'#fff')
        +ellipse(82,82,3,4,'#1e293b')+ellipse(98,82,3,4,'#1e293b')+ellipse(90,89,4,3,'#fb7185');
    } else if(type==='prop_trophy') {
      art=box(-14,-14,0,28,28,11,wood)+rect(85,83,10,31,'#de8d23')
        +'<path d="M62 59H50Q49 84 80 84M118 59H130Q131 84 100 84" stroke="#ffba28" stroke-width="7" fill="none"/><path d="M60 50H120Q116 97 90 97T60 50" fill="#ffd449"/>'+star(90,71,1.3,'#fff7d2');
    } else {
      const cat=type==='prop_cat', dog=type==='prop_puppy', fur=cat?'#fff9f2':dog?'#ffe3b2':'#cd8756';
      art=ellipse(90,108,24,20,fur)+ellipse(90,111,14,14,'#fff3dd')
        +(cat?'<path fill="#efac7c" d="M61 79L64 45 91 68 115 45 120 79Z"/>':'')
        +ellipse(90,80,31,26,fur)+ellipse(90,90,13,10,'#fff2d8')
        +[-1,1].map(k=>ellipse(90+k*12,79,3,4,'#40253a')+ellipse(90+k*18,123,10,7,fur)
          +(cat?'':ellipse(90+k*26,dog?75:60,11,dog?20:11,'#995536'))).join('')
        +ellipse(90,87,4,3,'#522b35')+star(90,105,.75,'#ff726d');
    }
    return svg('0 0 180 180',ellipse(90,128,55,19,'#75415428')+art);
  }
  return {room,doll,prop};
})();

