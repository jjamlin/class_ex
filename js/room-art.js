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
      wall_night:['#565396','#2a285e','#9789de']
    })[wall] || ['#ffefcf','#f4c598','#c37856'];
    const night = wall === 'wall_night';
    const check = floor === 'floor_check', pink = floor === 'floor_carpet';
    const ref = key => `url(#${id}-${key})`;
    const tiles = repeat(12,j => repeat(check ? 12 : 6,i => {
      const width = check ? 1 : 2;
      const color = check ? ['#fffcff','#c5d8ee'][(i+j)%2] :
        pink ? ['#ffcedf','#ffc1d9'][(i+j)%2] : ['#f8cf9e','#ffe1b9','#ffd9a7','#ffdfb3'][(i+3*j)%4];
      return rect(i*width,j,width-.025,.97,color);
    }));
    const panel = `${rect(0,0,360,230,ref('wall'))}
      ${repeat(15,i => rect(i*24,0,11,230,'#ffffff19'))}
      ${repeat(11,j=>repeat(14,i=>star(10+i*25+j%2*10,18+j*19,night ? .33 : .23,'#ffffff99')))}
      ${rect(0,222,360,8,'#fff9f0')}
      ${rect(0,0,360,6,'#fff9f0')}${rect(0,6,360,3,trim)}`;
    return svg('0 -60 800 620',`<defs>
      ${paint(id+'-wall',[light,dark])}
      ${paint(id+'-rug',['#fff5db','#ffdeba'])}
      </defs>
      <path d="M40 365L400 535 760 365" stroke="#7860ad33" stroke-width="24" stroke-linejoin="round" fill="none"/>
      <path d="M40 350L400 520 760 350V368L400 538 40 368Z" fill="#b77865"/>
      <path d="M40 350L400 520 760 350" fill="none" stroke="#fff1d9" stroke-width="12"/>
      <g transform="matrix(1 -.47222 0 1 40 120)">${panel}</g>
      <g transform="matrix(1 .47222 0 1 400 -50)">${panel}${rect(0,0,360,230,'#54276412')}</g>
      <path d="M40 120V350 M760 120V350 M400 -50V180" stroke="#fff7e8" stroke-width="7"/>
      <g transform="matrix(30 14.16667 -30 14.16667 400 180)">
        ${rect(0,0,12,12,check?'#fff':pink?'#ffbad2':'#dca77c')}${tiles}
        ${rect(0,0,12,.28,'#82534122')}${rect(0,0,.28,12,'#82534122')}
      </g>
      ${ellipse(400,370,174,82,'#95604f33') }
      ${ellipse(400,365,174,82,'#de7582') }
      ${ellipse(400,361,174,82,'#ff99a3') }
      <ellipse cx="400" cy="361" rx="162" ry="74" fill="none" stroke="#fff7e7" stroke-width="3" stroke-dasharray="7 6"/>
      ${ellipse(400,361,148,66,ref('rug'))}
      ${repeat(12,i=>star(400+126*Math.cos(i*Math.PI/6),361+52*Math.sin(i*Math.PI/6),.7,'#f5af74'))}`);
  }

  function doll(a,gender,id) {
    const ribbon = a.hair === 'hair_ribbon', spikes = a.hair === 'hair_spiky';
    const wizard = a.outfit === 'outfit_wizard', hanbok = a.outfit === 'outfit_hanbok';
    const hoodie = a.outfit === 'outfit_hoodie', sport = a.outfit === 'outfit_sport';
    const cloth = wizard ? ['#c6afff','#8963da','#433384'] : hanbok ? ['#ffb6ce','#ff779c','#be366f'] :
      hoodie ? ['#a1ffdf','#4fd7ca','#26979f'] : sport ? ['#ffba89','#ff755f','#b1334b'] : ['#a9ddff','#568bff','#3443aa'];
    const colors = {
      hair: spikes ? ['#535979','#35334f','#181633'] : ribbon ? ['#ae6c51','#754132','#421d26'] : ['#905a43','#583127','#301924'],
      skin:['#fff2de',/^#[a-f0-9]{6}$/i.test(a.skin)?a.skin:'#ffdbbf','#e8916e'],
      cloth, shoe:['#766589','#494361','#26233e'], snow:['white','#fff9ef','#d3c9db'],
      red:['#ffb1ae','#ff5571','#b22b54'], gold:['#fffac4','#ffcb37','#db791d']
    };
    const ink = key => `url(#${id}-${key})`;
    const ball = (x,y,rx,ry,key) => ellipse(x,y,rx,ry,ink(key));
    const sides = fn => fn(-1)+fn(1);
    const eyes = sides(k=>{
      const x=54+k*12;
      if(a.face==='face_cool' && k===1) return '<path d="M62 49Q66 44 71 49" fill="none" stroke="#462438" stroke-width="3" stroke-linecap="round"/>';
      return ellipse(x,48,4.3,6.1,'#391f33') + ellipse(x-1,46,1.65,1.9,'white') +
        (a.face==='face_sparkle'?star(x+1,50,.28,'#ffea8b'):ellipse(x+1,51,1,.8,'#bb7e66'));
    });
    const hat = {
      hat_cap:ball(49,22,33,15,'cloth')+ball(49,9,4,3,'cloth')+ball(64,30,26,6,'cloth')+star(53,20,.65,'white'),
      hat_beret:`<g transform="rotate(-12 50 18)">${ball(50,18,34,13,'red')}${ball(50,5,4,4,'red')}${star(68,21,.65,'#fff3a4')}</g>`,
      hat_crown:`<path d="M32 23L29 5 42 13 50 1 59 13 72 5 68 23Q50 29 32 23" fill="${ink('gold')}"/>${ball(51,17,4,5,'red')}`
    }[a.hat] || '';
    // Scale both hair layers and headwear around the neck, keeping the feet fixed.
    const headScale = 'translate(50 69) scale(.76) translate(-50 -69)';
    return svg('0 12 100 110',`<defs>${Object.entries(colors).map(([k,v])=>paint(id+'-'+k,v,true)).join('')}</defs>
      ${ellipse(50,112,36,7,'#602e5433')}
      ${gender==='여'?`<g transform="${headScale}">${ball(49,53,37,36,'hair')}</g>`:''}
      ${sides(k=>ball(50+k*11,99,8,12,'snow')+ball(52+k*12,109,12,7,'shoe')+ball(52+k*12,112,11,3,'snow'))}
      ${wizard||hanbok?`<path d="M35 68L17 99Q50 111 83 99L65 68Z" fill="${ink('cloth')}"/>`:''}
      ${sides(k=>`<g transform="rotate(${-k*19} ${50+k*17} 75)">${ball(50+k*17,81,8,14,hanbok?'snow':'cloth')}${ball(50+k*17,93,6,7,'skin')}</g>`)}
      ${ball(50,83,21,18,'cloth')}
      ${hoodie?ball(50,72,25,9,'cloth')+rect(43,85,16,8,'#258d9355',4):''}
      ${hanbok?ball(50,76,20,10,'snow')+ball(55,81,6,4,'red'):''}
      ${sport?'<path d="M35 86H66" stroke="white" stroke-width="5"/>':''}
      ${wizard||!sport&&!hanbok&&!hoodie?star(54,83,.72,'#ffdf66'):''}
      <g transform="${headScale}"><g class="doll-head">
      ${ribbon?sides(k=>ball(50+34*k,53,14,18,'hair')+ball(50+33*k,40,9,5,'red')+ball(50+33*k,40,4,4,'gold')):''}
      ${ball(49,40,36,33,'hair')}
      ${sides(k=>ball(50+30*k,50,6,8,'skin'))}
      ${ball(52,46,30,26,'skin')}
      ${sides(k=>ellipse(53+k*19,56,6,3.4,'#ff7a7899'))}
      ${eyes}
      <path d="M50 57Q55 63 60 57" fill="none" stroke="#a4484c" stroke-width="2.3" stroke-linecap="round"/>
      ${a.acc==='acc_glasses'?'<g stroke="#493653" stroke-width="2" fill="#ffffff16"><circle cx="42" cy="48" r="10"/><circle cx="66" cy="48" r="10"/><path d="M52 47H56"/></g>':''}
      ${a.acc==='acc_star'?star(73,55,.55,'#fff987'):''}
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

