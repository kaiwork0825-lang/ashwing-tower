// 잿날개의 탑 • Original integer-pixel character and prop atlas.
// Each pose is rasterized once, outlined and cropped. (0,0) is the floor.
(() => {
  'use strict';
  const base = {
    k:'#0e0e24', n:'#211c37', v:'#443354', h:'#796183',
    i:'#fff9d6', w:'#f9fdff', a:'#c2d8ec', b:'#8192b9', c:'#475378', d:'#303652',
    G:'#fff38f', Y:'#ffcc54', y:'#dd843a', o:'#9d4a2d', j:'#60303a',
    L:'#ffbf70', R:'#ff6840', r:'#c53036', q:'#741f38',
    F:'#ffe1ab', f:'#ec9a69', e:'#ab5350',
    t:'#d58c50', u:'#955039', l:'#532c31',
    E:'#ecffb6', P:'#a2fd60', p:'#52bc65', s:'#26705a', z:'#1a3741',
    C:'#acfaff', B:'#5ad8ff', D:'#4d76e1'
  };
  const atlas = new Map();
  const W=170, H=128, CX=83, CY=110;
  const dots = new Array(W*H);
  let ox, oy, frame, stride, bob, walk, pal;
  function put(c,x,y){
    dots[(Math.round(y)+oy+CY)*W+Math.round(x)+ox+CX] = pal[c] || c;
  }
  function box(c,x,y,w=1,h=1){
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) put(c,x+i,y+j);
  }
  function seg(c,...a){
    let x=a[0], y=a[1];
    for(let i=2;i<a.length;i+=2){
      let X=a[i], Y=a[i+1], dx=X-x, dy=Y-y, n=Math.max(1,Math.abs(dx),Math.abs(dy));
      for(let j=0;j<=n;j++) put(c,x+dx*j/n,y+dy*j/n);
      x=X;y=Y;
    }
  }
  function poly(c,...a){
    const Y=a.filter((_,k)=>k%2);
    for(let y=Math.min(...Y);y<=Math.max(...Y);y++){
      let xs=[];
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
        const x1=a[i],y1=a[i+1],x2=a[j],y2=a[j+1];
        if((y1>y)!==(y2>y)) xs.push(x1+(x2-x1)*(y-y1)/(y2-y1));
      }
      xs.sort((a,b)=>a-b);
      for(let k=1;k<xs.length;k+=2) for(let x=Math.ceil(xs[k-1]);x<=xs[k];x++) put(c,x,y);
    }
    seg(c,...a,a[0],a[1]);
  }
  function stamp(x,y,art){
    let rows=art.trim().split(/\s+/);
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]!=='.') put(row[i],x+i,y+j);
    });
  }
  function at(x,y,cb){
    ox+=x; oy+=y; cb(); ox-=x; oy-=y;
  }
  function mix(col,x,f) {
    let hex=col.replace(/^#/,'');
    if(hex.length===3)hex=hex.replace(/./g,'$&$&');
    if(!/^[a-f\d]{6}$/i.test(hex))return col;
    return '#'+hex.match(/../g).map(v=>Math.round(parseInt(v,16)*(1-f)+x*f).toString(16).padStart(2,'0')).join('');
  }
  function tint(col,keys){
    if(!col || typeof col!=='string')return;
    let levels=[mix(col,255,.72),mix(col,255,.32),mix(col,0,0),mix(col,20,.36),mix(col,18,.66)];
    [...keys].forEach((k,i)=>pal[k]=levels[i]);
  }
  function glint(x,y,c='i',a='G') {
    box(a,x-1,y,3); box(a,x,y-1,1,3); put(c,x,y);
    if(frame===2) { put(c,x,y-2); put(c,x,y+2); }
  }
  // Boots and cape are independent layers, so walking never scales the sprite.
  function boots(light='b',dark='d'){
    for(let side of [1,-1]) {
      let lift=walk && ((frame===1 && side<0)||(frame===3 && side>0)) ? -2:0;
      let x=side*(3+stride)-2;
      box('k',x-1,-8,6,7+lift);
      box(dark,x,-8,4,7+lift);
      at(x,-5+lift,()=>{
        box('k',0,0,5,5);box('k',2,2,4,3);
        box(dark,0,0,4,4);box(light,0,0,4);box(light,1,1);
        box(dark,1,2,5,2); box(light,3,2,2);
      });
    }
  }
  function cape(a,b,c){
    const swing=walk ? frame%3+2 : Number(frame===2);
    poly(c,-3,-19,-8,-15,-10,-9,-13-swing,-5,-11,-5,-13-swing,-3,-5,-5,1,-2,5,-4,3,-16);
    poly(b,-5,-18,-8,-15,-10,-9,-12-swing,-6,-7,-7,-9-swing,-5,-4,-7,-1,-4,-1,-8);
    poly(a,-5,-18,-8,-15,-10,-9,-11-swing,-7,-8,-9);
    seg(a,-5,-14,-7,-9,-6,-11);
    seg(c,-5,-9,-3,-14,-4,-9);
  }
  function warrior(){
    cape('R','r','q'); boots();
    at(0,bob,()=>{
      stamp(-8,-31,`
        ..rrrRRLLRRr
        .rqRRLLRRRrrq
        rqrrRrrqyyqo
        qrrqkqkoyYo
        rqk..kcbbaab
        q...cbaaiiiia
        ...dcbaaiiiaay
        ...dcbbbbaaaay
        ...cbbaaiiiiYYG
        ...dyonnkkkkyk
        ...dYynBCCkkyk
        ...cdckkkkkkYy
        ...dcbbaaaaiib
        ..rqkcbckckckc
        .rRrqqdcbbbbb
        .rrrRRYyqqqrr
        .cbbaaiYorrqbb
        dbaiiiaYoaaibcb
        cbaaaabkbaaaadb
        dcbbbbckbbbaabd
        kdcddckdcccbbck
        .baackoyyyyYyodd
        .cbcdljooGGojbc
        .dcbbkcbbaabkd
        .kcbcdbbbbbbck
        .ddkddckccbcd
      `);
      // Crossguard, folded blade, gauntlet and pommel.
      stamp(5,-26,`
        ........1
        .......01
        ......012
        .....0012
        .....0123
        .....0123
        ....0123
        ....0123
        ...00123
        ...0123
        ...0123
        .G0123
        .yY123
        ..oYGYy.G
        ...oYoYYy
        ..cbakyoo
        ..cbck
        ..dcd
        .yYo
        .oy
      `);
      stamp(-10,-14,`
        ....Yy
        .YYYGYYy
        Yibbaaboy
        yiccdbcby
        ycbYGyccy
        ybYYGYYdy
        ybcYYyccy
        .ydYyycy
        .oyYydyo
        ..oyyyo
        ...oyo
      `);
      if(frame===2)put('w',12,-23);
    });
  }
  function mage(){
    cape('V','U','T');boots('o','l');
    at(0,bob,()=>{
      stamp(-12,-32,`
        ....mmmmmMQ
        .....UUUVmMM
        ........UVmMM
        ........UVVmMM
        .......UVVVmMMm
        .......UVmVmMMm
        ......UVVmVVmMMm
        ......UUVVVVVmmm
        .....oyyyyYYYGYYo
        ..mmMVVVmmVYBYmmmMM
        mMVVVVVVmmmYYmmmMQQQM
        .UUUUVVVmmmMMMMMMMMmmV
        ...TTTTnnnnnnnnnnTTT
        ......UVnnnkkkkkk
        ......UVnkBCckkCB
        ......UVukBBnkkBB
        ......UUVnkkkkkn
        .....mmVVVVVyyyYo
        ....VmmMMMmYYGYMm
        ....UUVVmMMYBYmVYm
        ...UVVUUVVVmYVmUVY
        ...UVVmdYUVYVVmmUyk
        ...UVVmyYooYYyVoUyk
        ..UVVVmYUUVyYmmyUU
        ..UVVmmyUVVyYmMmYU
        ...yoookUVYUVYmmY
        ....UUUUVyVUVVYmm
        ...UUVVVyUUVVVVYm
        ..UUUVVyUUVVVVVmYV
        ..oyyyyUUUVVVmmmYo
        ..TTUUUoyyyyyyyyyo
      `);
      stamp(8,-29,`
        ..Y...Y
        .t....o
        t....1.o
        t...102.o
        ut.1002.y
        .yt1223y
        .uyYGYy
        ..uyYo
        ...yu
        ...yu
        ...yu
        ...yu
        ...yu
        ...yu
        ..kyu
        .kFfu
        .kfeu
        .klyu
        ...yu
        ...yu
        ...yu
        ...tu
        ...tu
        ...tu
        ...tu
        ...tu
        ...Yo
      `);
      if(frame%2)glint(13,-26,'w','1');
      if(frame===3)put('1',15,-31);
      if(frame===1)put('0',9,-29);
    });
  }
  function rogue(){
    cape('m','U','T'); boots('u','l');
    at(0,bob,()=>{
      stamp(-11,-29,`
        .UUVVmmMMMm
        ..TVVVmMMMMMmm
        ...UUVVVVVmmMMM
        ...UUVVVVVVVmmMM
        ...UVVmVVVVVmmMMM
        ..UVVmmmVVVmmmMMMM
        ..UVVVmVVVmmMMMMQQQ
        ..UUVmVVVmMMyoooooyu
        ..UUVmVVmMullkekkuk
        ..UUVmVVmufFFFnFFf
        ...UVVVVYknBnfknCn
        ...UVVVYoekkkkknkn
        ....UVVYlUTTVVVVVT
        ....UUVVmmmmmVmmU
        ...mMMmVVVmmMMMmy
        ...VVmmMMMMMmmmYy
        ..yYYymVmVUVVToync
        .uuuttyUVVTkoyoocbc
        .ulluuolTnkoyoddbcd
        ..lkkklndoyuuddkk
        ..bdcnkoyuddddutY
        ..cbnllutoyYyyoul
        .kfuunllloYGoykkk
        .kflenTUUVmmUUk
        ..kllkTUVmmVVTl
        ....TTUVVmVVVT
        ...TUTTUVVVTTVU
        ..UU..TTTUT..TU
      `);
      stamp(6,-16,`
        ..........0
        .........01
        .......0012
        ......0123
        ..Y..0123
        ..yY0123
        .kfoGy
        kffe.Yy
        Yul...Y
      `);
      stamp(-14,-8,`
        .....Y
        ...yYo
        .32Yo
        210.Y
        0
      `);
    });
  }
  function cleric(){
    cape('M','m','V');boots('y','j');
    at(0,bob,()=>{
      stamp(-9,-31,`
        .........G
        ........YGy
        ........YGY
        .......MQGQM
        ......MQYGYYM
        .....MQYYGYYQM
        ....MQYYYGYyYQM
        ....MQyQQGQQYQM
        ...mMQyQYGYQYQM
        ...mMQYyyGyyYYYy
        ...mMQYuuuuotttY
        ...VmMYltFffFfFu
        ...mMMYufFnFFFkn
        ...mMQYutFnFFFkn
        ...mMQYmufFFFFf
        ..mMQYyMmueffu
        ..MQYYmQQQYyyY
        .QYyyYyQQYGRYQQ
        YyQQQQYyMmYGYMMYY
        YmMQMMmYyMYymQQmo
        ymMmmVmyVmYymMmmy
        .yYYYYyVmMYyMMmYo
        ..cbbbdyuYYGYYoob
        ..cbbdyoooyYYoook
        ..fffnyMmMYyMQM
        ..lfenyMmMYyMMQM
        ...yymVmMYYyYMQM
        ...ymVmMYmQGQYMQM
        ..ymVmMYmmMYmMYMQM
        .yymVmYmmMQYQMMYMQY
        .oyYYYyyyyYYYYyyyyYo
      `);
      stamp(6,-25,`
        .....G
        ....yYy
        ...00112
        .001yGY12
        .011G0G22
        .112yGY23
        .22333333
        ...yYYy
        ....Yo
        ....yu
        ....yu
        ....yu
        ...kYu
        ..kFfu
        ..kfey
        ...koy
        ....Yo
      `);
      if(frame===1)glint(11,-21);
    });
  }
  function npc(id){
    const lady=['orna','witch','merchant'].includes(id), old=id==='orna', young=id==='boy', strong=['smith','miner','woodman'].includes(id);
    const c={orna:'#9582ae',boy:'#eba148',woodman:'#4cb47b',miner:'#5680bf',smith:'#c9603d',witch:'#963486',merchant:'#0aa5a2',villager:'#b85b46'}[id] || '#6e94ae';
    tint(c,'QMmVU');
    boots('u','l');
    at(0,bob+(young?5:strong?1:0),()=>{
      if(lady){
        stamp(-7,-19,`
          ....vmMMMMM
          ..vVmMMMMMMm
          ..VmMmQMMmmmV
          .UVmMmmYGyVmVm
          .UVmMmmmyVmVVm
          .UVmMmVVymVMVm
          .UVmmVinynVmul
          .UVmmtoYGYyufe
          .VUmmuoyYoyufe
          .VuyffVmVmVyu
          ..VufeVmVmVMm
          ..UmVmVMVmVMMm
          .UVmVmVMVmVMMm
          .UVmVmVMVmVMMM
          .UVmVmVMVmVMMmV
          UVmmymVMVmVMMmV
          UumyyYYYyyYYYyo
        `);
      }else{
        stamp(-7,-18,`
          ....UUVVmmMm
          ...VmmMMQMMmM
          .VmMMmlllMMMQm
          VmMMMmuuuMmmMMm
          UVmmmVtuuuttmmV
          VVVVVutttttttff
          .fFFeuuttuttuuf
          .fffeloooooooff
          .eyfulllYGYlloe
          .luuloooottttue
          .UfFeuuttuutuu
          ..ffeluuuuuuul
          ..VmmVddddddmV
        `);
      }
      if(young)oy++;
      stamp(-5,-26,`
        ...uuttuu
        ..uutttttt
        .utttuufuut
        .uttuffFFFF
        .uutffFFFFF
        .uuutffknFn
        .uFutfFkfFn
        .ueeeffFFFFf
        .uleeefffFf
        ..uloefkff
        ...llufff
        ....omMMy
      `);
      if(old){
        stamp(-8,-29,`
          ..ba..baaiia
          .biiabaaiiiia
          .baabbaaaiwiaa
          ..cbbaaaiwiaiaa
          ..cbaaaiiabbaaa
          ..cbaaiabbffbbb
          ..cbaaabffFffF
          ..cbaabFFeFFFf
          ..cbaabfFvkffe
          ..cbabofFfFFfFF
          .cbaaboffFFfFF
          .cbabulefffef
          .cbbulVeeeff
          .cblUVmMMmm
        `);
        stamp(6,-20,`
          ...tt
          ..tuuo
          ..u..o
          ..tu
          ..tu
          ..tu
          .Ffu
          .feu
          .ult
          ..tu
          ..tu
          ..tu
          ..tu
          ..tu
          ..tu
          ..tu
          ..tu
          ..uu
          ..ul
        `);
      }else if(id==='merchant'||id==='witch'){
        stamp(-8,-28,`
          .....YYMmmM
          ...YMYQMQQQM
          ..YmYQMmmMMMm
          .YmYMMMmmmMMM
          .YmMmmotttuMMm
          UVmMMottfffuMMm
          UVmMyotfFFFFuMm
          .VVMYuffkFFknMm
          .VMyYufFCFFCnMMm
          .VMyYuuffFFFfmMm
          .VMyyuuufrffmMM
          .VMyYyYyyYyMMm
          ..VMMMMYGYMMm
          ...VmmmYBYm
        `);
        if(id==='witch'){
          stamp(-12,-34,`
            ..UVmMMQM
            ....UVmMMm
            .....UVmmMm
            ......UVvmMMm
            ......UVmmmMMm
            ......UVVVVmMMm
            .....UVmVmVVMmm
            .....UUUVVVmMmm
            ...mmmyyyYGYYyymmm
            .mmMMmMMMYYMmMMMMMm
            VVMVVmMmMmmMMMMQQQQMm
            .UUUUVVVmmmmmmVVVVVVV
          `);
          box('P',0,-20);put('P',3,-20);
        }
        stamp(6,-17,`
          ....G
          ...yGY
          ....y
          ...Ppp
          ..EPppp
          ..PPpps
          ..pppss
          ...sss
          ..fFFf
          ..efee
        `.replaceAll('P',id==='witch'?'P':'C').replaceAll('p',id==='witch'?'p':'B').replaceAll('s',id==='witch'?'s':'D'));
      }else if(strong){
        if(id==='miner'){
          stamp(-6,-28,`
            ....yYyyy
            ..yYGYyyyyo
            .yYYGYYyyyyyo
            .yYyyYyynYYyn
            .yYyyYynYiwGY
            oyYyyyynYiiGY
            ooooyyyyynynyy
            .nnnooooyooooo
          `);
        } else {
          stamp(-6,-28,`
            .....ootyoo
            ...ottYYYttt
            ..oottyytttoo
            .ootouoooooooo
            .uuuuuuufffft
            .uuuuuufffFFF
            .luuuuoffnnffn
          `.replaceAll('Y',id==='smith'?'t':'y'));
        }
        stamp(-4,-20,`
          uuffknFfkn
          uufFkfFfkn
          ufefeFFfFFf
          ouuoooooott
          ouoootttou
          looootloou
          .luoootou
          .luoootou
          ..luooot
          ...luot
        `);
        if(id==='smith'){
          stamp(6,-22,`
            .cbbaaaab
            dbbaaiaabb
            dbbaaaabbc
            cccbbbbbcc
            cddccccccd
            ...tu
            ...tu
            ...tu
            ...tu
            ..fFf
            ..efe
            ...tu
            ...uu
          `);
        }else{
          at(10,-14,()=>{
            seg('l',-1,12,2,-10);seg('u',0,12,3,-10);seg('t',1,12,4,-10);
            box('f',-1,2,4,3);box('e',0,4,3);
            if(id==='miner')stamp(-4,-12,`....dbcbbbba
              ..dcbbaayYbaab
              .cbbybcdyYydcbb
              .cc...........c
              d
            `);
            else stamp(-1,-10,`
              ..uy.c
              ..Yycbba
              ..Yycbbaa
              .cYycbbbi
              .cyycbbba
              ....cbaa
              ....ca
            `);
          });
        }
      }else {
        stamp(-6,-28,`
          .....uutt...y
          ...uttyYYtyy
          ..ooyYYttyto
          .ooottyytttou
          .uooutttotttt
          .uooooutffFuu
          .uouoouffFFf
          .uoluo
        `);
      }
    });
  }
  function prop(id){
    switch(id){
    case 'fire':{
      // Each tongue has a staggered cycle. Sparks beyond the outline are drawn separately.
      stamp(-11,-7,`
        ....ul............uu
        ..tuutuu.......utttu
        ...ooytuojjjjoyttou
        ..jluoooytttyoouluu.
        .ltttyyyoooyyyyyytttl
        tuytooouulllllooooytou
        .oouull..........luoo
      `);
      const flame=(x,y,w,h,phase)=>{
        let m=[-1,1,2,-2][(frame+phase)%4], u=[1,3,0,-3][(frame+phase)%4];
        poly('r',x-w,y,x-w,y-4,x+m,y-h+3,x-m,y-h-u,x+2,y-h+2,x+w,y-3,x+w-1,y);
        poly('R',x-w+1,y,x-1,y-h+7,x+m,y-h-u+3,x+w-1,y-3,x+w-2,y);
        poly('Y',x-w+1,y,x-m,y-h+7,x+w-1,y);
        poly('G',x-1,y,x+m,y-h+10,x+2,y);
      };
      flame(-5,-5,4,10,1);flame(4,-5,4,12,2);flame(0,-5,5,18,0);
      poly('G',-5,-5,-1,-9,0,-13,1,-8,4,-9,5,-5);
      poly('i',-2,-5,0,-10,1,-7,3,-5);
      break;
    }
    case 'chest':
      stamp(-11,-16,`
        ...yYLyyyyyyyyyyyyYo
        ..yGYttttttttttttyGYo
        .yYytRRRRRRRRRRRrtyGYo
        .YGyooottttttttoooyGYo
        .YGyrrrrrrrRrrrrrryGYo
        .YGyqqqqqqqqqqqqqqyGYo
        YYGYYYYYYGGGGYYYYYYGYYy
        oyyoooooyYiGGYooooyyyoo
        .GGYrrrroGkkYyrrrrYGYu
        .YGyqqqqoykkYyqqqqyGyo
        .YGyrrrrroYYorrrrryGyo
        .YGyrroooojjooorrryGyo
        .YGyqqqqqqqqqqqqqqyGyo
        .YGYooooooooooooooYGYu
        .yYYYYYYYYYYYYYYYYYYYy
        .oyyojjjjjjjjjjjjoyyo
      `);
      if(frame===3)glint(7,-10);
      break;
    case 'sign':
      stamp(-11,-26,`
        ..........ttt
        ..........ttu
        .tttyyyyyyyyyyyyyyy
        .tuuuttttttttttttttu
        .utttttttttttttGitttu
        ..uubulliiiiiGiiGGtuut
        .uuouuottuuuuuuGiuttl
        .luluouuuououuuuuoul
        .ullllullllllllllul
        ..........ltt
        ..........uut
        ..........utu
        ...ttyyyyyyyyyyyyyttu
        ..ttuufFitttttttututu
        .uuutiiGtttuuuutuuuul
        utuiiiiGGGGGGGouubool
        .luotiiGouuuououluuuo
        ..uuuuYGuloooululuuul
        ...llllllulllllllllll
        ..........ltt
        ..........utu
        ..........uut
        ..........uut
        ..........uut
        .......s..uou.p
        ........szuouzss
      `);break;
    case 'board':
      box('l',-11,-25,23,19);
      for(let i=0;i<5;i++) {box('u',-11,-24+3*i,23,2);box('t',-11,-25+3*i,23);}
      for(let side of [-1,1]){
        let x=side*10-1;
        box('l',x,-23,3,23);box('u',x+1,-22,2,22);box('t',x+2,-20,1,19);
        box('d',x,-20,3,2);box('b',x+1,-20);
        box('d',x,-10,3,2);box('b',x+1,-10);
      }
      stamp(-14,-30,`
        .......oootttttttooooo
        .....ouuuttYYYttttttuuoo
        ...ouuootttttttttytttttuoo
        .oouuoottttyyyyyyyyyytttttuoo
        uuttttttttttttttttttttttttttu
        llulullllulululululululululll
        .uuuuuuuuuuuuuuuuuuuuuuuuuuu
      `);
      stamp(-8,-21,`
        FFFFFFiFG..GYYyy
        FFFrRFFFY.YYooYy
        FFFFFFFFf.YyYyyu
        FttttttFY.Ytttyy
        FFFFFFFFt...FFtFt
        FtttttFYl..ffooFf
        YttttttYl..Futttu
        YFFFFFYFr..FuttFu
        YYYyYYYrr..YFttYF
        Yt..Ytyyq..FyyYy
      `);break;
    case 'door':
      poly('d',-15,-1,-15,-30,-12,-36,-6,-40,6,-40,12,-36,15,-30,15,-1);
      poly('k',-10,-1,-10,-29,-8,-33,-5,-35,5,-35,8,-33,10,-29,10,-1);
      for(let side of [1,-1]){
        const x=side===1?11:-15;
        for(let i=0;i<5;i++){
          box('c',x,-29+i*5,5,4);box('b',x,-29+i*5,4);box('b',x+1,-28+i*5);
          put('d',x+4,-26+i*5);put('a',x,-29+i*5);
        }
        box('c',x-1,-5,7,5);box('b',x-1,-5,7);box('d',x-1,-3,7);
        for(let j=0;j<3;j++){
          let x=side*(14-j*3), y=-31-j*3;
          poly('c',x,y,x-1*side,y-4,x-4*side,y-5,x-3*side,y-1);
          seg('b',x,y-2,x-1*side,y-4,x-4*side,y-5);
        }
      }
      stamp(-4,-42,`baaaiaaab
        cbbbbbbbc
        .cbYYYbc
        .cbYGyb
        .cbcycb
        ..bbbcc
        ..cccdd
      `);
      for(let i=0;i<5;i++){
        let x=-9+i*4,y=-34+(i-2)**2;
        box('l',x,y,3,-y);box('u',x,y,1,-y);box('j',x+1,y,1,-y);
      }
      for(let y of [-24,-10]) {
        box('d',-9,y,19,3);box('c',-9,y,19);for(let i=-8;i<=8;i+=4)put('b',i,y+1);
      }
      stamp(4,-19,`yYYo
        yyGY
        G..Y
        Y..y
        .yy
      `);break;
    case 'trap':
      stamp(-12,-8,`
        a......................a
        ba...a............a...ab
        .cb..a...a....a...a..bc
        .cba.ba..b....b..ab.abc
        ..cbaabaabc..cbaabaabc
        ...dcccbbccbbccbbcccd
        ....ddccddcbbcddccdd
        .......ddddccdddd
      `);break;
    case 'herb':
      Object.assign(pal,{r:'#3087da',R:'#6ee5ff',q:'#2036a1'});
      stamp(-8,-13,`
        ......E
        .P....Ps....P
        .pP..sPp...Pp.
        ..pP.sps..Pp..P
        ..spssps.Pps.Pp
        P..spssspprRpp
        .Pppsspsprqrps
        ..spsspRrpps
        ...sspsrqsppppP
        .Ppppsssssss
        ..ssssszsspPp
        ...zzzzssszss
      `);break;
    case 'anvil':
      stamp(-15,-17,`
        .........cbaaiiaaaaaaaaaaabbb
        .........cbbaaaaaaaaaaaabbbbb
        .baaaaaaacbbbbbbbbbbbbbbbbbcb
        .dbbbbbbbcccccccccccccccccccc
        ..dccbcccddccccccdddccccccccc
        ....dccccdcccccccddddcccccdd
        .......ddccccccddcccdddd
        ...........dcccddccccd
        ............dccddcccd
        ............dccddcccd
        ...........dbccddccccd
        ..........cbccddddccccd
        ........dbbccddddddccccd
        .......cbbbbbbbbbbbbbbbbc
        .......cbcccccccccccccccc
        .......ccdddddddddddddddc
      `); break;
    case 'swordRelic':
      stamp(-9,-19,`
        ................iiG
        ...............iiGY
        ..............iiGYy
        .............iiGYy
        ............iiGYy
        ...........iiGYy
        ..........iiGYy
        .........iiGYy
        ....Y...iiGYy
        ....Yy.iiGYy
        ....yYGiiYy
        ......YGYY
        .....yyRYYy
        ....yuYo.YGYy
        ...Yuyo...yYYG
        .YYyy......o
        YGYY
        Yyy
      `);break;
    case 'shieldRelic':
      Object.assign(pal,{r:'#4687dd',q:'#38458b',j:'#1a2955'});
      stamp(-8,-18,`
        .......GGG
        .....GGYyYGYY
        ..GGGYyrrryYGYYY
        GGYYyrqjYjqryYYGG
        GYyrqjrYGyrjqryYG
        GyrqjrYGiGyrjqryG
        YyrjrYyYGYyYrjryY
        YyrjqGYYGYYGqjryY
        YyrjqyYGiGYyqjryY
        .YyrrqyYGYyqrryY
        .YyjqryYGyyqjryY
        ..YyjjrYGyrjjyY
        ...YyjryYyrjyY
        ....YyjjrjjyY
        .....YyjjjyY
        ......YYyYY
        .......yYy
        ........y
      `);break;
    case 'eyeRelic':
      stamp(-10,-16,`
        ..........G
        .........GGY
        ....G....yYy....Y
        .....Y.GGGGGGG.Y
        ...GGGYykCCCkyYGGG
        ..GYykCCCBkBCCckyYG
        .GYkCCCBPBkBPPBCckYG
        GYkCCBBpPkkkPppBBckYG
        .GYkCBppPkkkPpBBckYG
        ..GYykBspPkPpsBkyYG
        ...GGGYykspspkyYGGG
        .....Y.GGGGGGG.Y
        ....Y....yYy....Y
        .........YGY
        ..........Y
      `);break;
    case 'coin':
      stamp(-6,-12,`
        ....YYYYY
        ..YGGiiiiGY
        .YGiYYYYYYGy
        .GiYYyGGYYoy
        YGiYyYGGYYoYy
        YGiYyYGGYYoYy
        YGYYyYGGYYoYy
        YGYYyYGGYYoYy
        .GYyyYGGYoyy
        .YGYooooyyYy
        ..YGGGYYYYy
        ....yyyyy
      `);break;
    case 'potion':
      stamp(-6,-15,`
        ....oyyyo
        ....uoutu
        ...ibbbaab
        ....a..ac
        ....a..bc
        ...ia..abc
        ..iabrrrrbc
        .iarrRRrqqbc
        .airiRRRrqbc
        .airiRRRrqbc
        .brrRRRrqqbc
        .bbrrrqqqqbc
        ..bbqqqqqbc
        ...baaaabc
        ....ccccc
      `);break;
    }
  }
  function wolf(){
    at(0,bob,()=>{
      stamp(-19,-23,`
        ...........................a......b
        ...........................bb....ab
        ...........................cbbaabbc
        ......................b.abbcbaaaaab
        .......................aabbcbbaaabb
        ...................c..abaccbbccbbcaa
        ...................cbaabbcbbcckRYkcba
        ...............cccbaaaacbaabbckkccbbabkk
        ..........bbbbbbaaabbccbbaabbbbaaaaaiiik
        ........bbaaaaabbbbbbccbabbbabaaikwkiwk
        ....ccbaabbbbbbcccbcccbccbaabbakkkqk
        ...cbaabbbcccccddcbbcbbbaabbcbbaaaiab
        ..bbbbbbccbcdcccccccbbbaabbcbaccaab
        .cbcbacccbcbbccccdcdccbaccccbbca
        .cbcbbcdcccbabccddddccbacbbcccb
        .cccbcdccdbcccbbaaabaacabcbccb
        .dcbbdc..dbccbddccccdccbddcab
        ccbcdc....dbac.......dcb..ca
        ccccc......dcc.......bc...cb
        ccd.......dca........cc...cc
        .c.......bcba........cb...bc
        .........bbba.......bba..bbb
        .........bbaa.......bbaa.bbaa
      `);
    });
    for(let i of [-1,1]){
      const x=i>0?3+stride:-9-stride;
      box('c',x,-5,2,4);box('b',x,-2,4,2);put('a',x+3,-1);
    }
  }
  function leech(){
    stamp(-16,-12,`
      ...........sspppss
      .........spppssspsss
      ..z.....sppssszspppss
      ..s...zsspsszzsssspsss
      .ss..zsspszzzzzzzzsssss
      .spzzssppzzzzzzzzzzsssss
      .sspspsszzzssssszzzzsssss
      .zssppszzsspppppszzzzssspszz
      ..zzsszzsppssssspssssssspssss
      ...zzzzzzsszzzzzssppppssszzz
      .......zzzzzzzzzzsssssszzz
      .................zzzzzzz
    `);
    at(0,bob,()=>{
      stamp(-7,-23,`
        ...............sppps
        .............spPpPppps
        ...........spPpPrRrRrRps
        .........spPppRrFirFirrp
        ........spppsrFiqqqqqiFpr
        .......sppspsRFqnqjjnqFRp
        ......spsssprrirjnknjqiRr
        .....spsszzprFrqnkkknqrFr
        .....spspzzzrrrqjnknjqiRr
        ....sspppszspriFqnqqqFirp
        ....sssszzsssprRFiiFiRrp
        ....sszzzsssspprrRrRrrp
        ....szzssssppspppppss
        ....szsspPpsszsss
        ....sspppsszzsss
        .....ssszzssppss
        .....zzssspppsss
        ......sspppssss
      `);
    });
  }
  function wraith(){
    at(0,[0,1,2,1][frame],()=>{
      stamp(-12,-31,`
        .........abaaaaa
        ........bbiCCCaab
        .......cbiaBBBCCab
        ......cbibDDDDDBiC
        .....cbabDckkkkDBiC
        .....bacDcknnnnkkBCb
        .....bacDknkkkkkknBb
        .....baBDkCCBkkCCBkB
        ....cbaBDkkCBBkkCBkB
        ....cbabDknnkkkkknB
        ...bbabBBDknnknknnB
        ..baaBBbaBDckknnkB
        .cbabBbbbaBBDckkBB
        .babDcbabBaBcBccBcD
        .bbDcdbaacBbcBbbDcB
        babDdcbaBDcBbcBbbDcBb
        baaDDcbbbBDcBbbBbbccC
        bbBDcbbaBbbDcBbbDbbBaBBC
        bBdcbbbDccBBccBacDBBBBiiB
        bDcbbaBDbbcBBcBB..CBcC.Ci
        b.cbabDBBcDBcBB...C.cC..C
        ...baabDBbcBBcB
        ..ccBbabccBBcBB
        ...ccBbaaaBBcB
        .c..ccbBBaBBC
        .B...cdbbBCCC
        .bBcccccBBBb...B
        ..bbBBBBCB....CB
        ...ccccbbb..BB
      `);
    });
  }
  function bat(){
    at(0,[0,1,-1,-2][frame],()=>{
      for(let side of [-1,1]){
        let x=side;
        let y=[-25,-20,-12,-20][frame];
        poly('v',2*x,-15,8*x,y,12*x,y-1,19*x,y+1,15*x,y+3,20*x,-10,15*x,-11,12*x,-9,9*x,-10,6*x,-8,1*x,-12);
        poly('q',3*x,-14,9*x,y+2,15*x,y+1,18*x,-11,14*x,-12,10*x,-11,8*x,-12);
        seg('h',3*x,-14,8*x,y,12*x,y-1,19*x,y+1);
        seg('n',12*x,y+1,12*x,-10);seg('n',10*x,y+1,7*x,-10);seg('n',15*x,y+2,18*x,-11);
        seg('r',12*x,y+2,16*x,-13);
      }
      stamp(-5,-21,`
        b.........b
        bh.......hb
        brh.....hrb
        brvbbbbbvrb
        bvbbahhbbvb
        .vkkvhvkkv
        .vRYkkkYRv
        ..vkkqkkv
        ...kiqik
        ...vkqkv
        ...dhbhd
        ...dhbhd
        ...dhbhd
        ...hvvvh
        ..ch...hc
      `);
    });
  }
  function goblin(id){
    const heavy=id==='guard',big=id==='nest';
    if(big) {
      stamp(-16,-21,`
        .........bbbbbbbbb
        .......cbbaaaaaaaabc
        ......cbaabbbcbbbaabc
        .....cbaabkspppzkbaabc
        .....babbkspppppszbbab
        ....cbabkspPppPppszbbbc
        ....cbabkppzzppzzpskbac
        ....cbabkskRYkkYRspkbac
        ....cbabksppppppppskbac
        ....cbabkksprFFrrszkbac
        ....cbabknzsppppszzkbac
        ....cbabknnzzzzzznnkbac
        ....cbabknnnzzzznnkkbac
        ....cbabknnnnnnnnnkkbac
        ....cbabknnnnnnnnnkkbac
        ...cbabbktttttttttttbbac
        ..ccbbbbboooouuuuoobbbbbc
        .cbbaabttttttuuttuttbbabbc
        cbbbbbbluuluululluulbbbbbbc
        ccccccdccccccccccccccccccccc
      `);
      for(let x of [-9,9]) {
        box('l',x-1,-23,3,22);
        box('t',x,-23,1,22);
        poly('F',x-1,-23,x,-28,x+1,-23);
        box('c',x-1,-18,3,2);box('b',x-1,-6,3);
      }
      return;
    }
    boots('z','s');
    at(0,bob,()=>{
      stamp(-11,-22,`
        ......................
        ..........ppppp
        ........pPPPPppp
        z.....sppPpppPppp....s
        ssp..sppppppppppp..pps
        .ppppspsssppppppppsps
        ..srspsskkzpppzkkpss
        ...srssskRYkkkYRkps
        ....sspspppppPppps
        .....zsspssspppPpp
        ......zspFrrrrrFr
        .......zsspppppps
        ......ouuuuYYyyyo
        ....ppuoooyYyoosp
        ....psuulyYoloupss
        ...sspuloYoluuoops
        ...ppsloYoluulooso
        ...sssuyYYYGyyoulp
        ....ssouluyYoluoss
        .....ololllullluo
        .....ujulzslzszul
      `);
      if(heavy){
        stamp(-7,-25,`
          .......y
          .......Yy
          ...cbbaYYabb
          ..cbabaYYbaab
          .cbbaaaYYbbbab
          .cbabbbYYbababb
          .dcdddcyyccdcdb
          .bbaaaaYYaaaabb
          .ccdcccyycccdcc
          .cc....oy....cd
          .dd..........dd
        `);
        stamp(-11,-14,`
          ...YYYYYY
          .YYcbbbbcYY
          YccaYccYbccY
          YccbbYYbbccY
          YccbcbbcbccY
          YccbcbbcbccY
          YccbbYYbbccY
          .YccYccYccY
          ..YccddccY
          ...YcddcY
          ....YYYY
        `);
        box('l',10,-23,2,22);box('t',10,-23,1,21);box('Y',9,-21,4);
        poly('b',9,-23,11,-30,12,-23);seg('a',11,-29,10,-24);
        box('p',9,-9,4,2);box('s',9,-7,4);
      }else{
        stamp(6,-14,`
          ..........a
          .........ab
          ........abc
          .......abbc
          ......abbc
          ..Y..abbc
          ..oYabbc
          .ppYGYy
          .psso.Y
          YYs
        `);
      }
    });
  }
  function undead(id){
    if(id==='cultist'){
      Object.assign(pal,{m:'#b94049',M:'#e34746',Q:'#ff8c52',V:'#782444',U:'#481c3b',T:'#22172c','1':'#ff6926','2':'#ff522b','3':'#ffcc55',B:'#ff8735',C:'#ffec64'});
      mage();
      at(0,bob,()=>{
        poly('U',-6,-21,-3,-26,2,-32,6,-26,8,-21);
        poly('V',-4,-23,2,-31,7,-23);
        seg('Y',-3,-23,2,-29,7,-23);
        glint(2,-24);
      });
      return;
    }
    boots('a','v');
    at(0,bob,()=>{
      stamp(-7,-29,`
        .......aaaaaa
        .....aaiiiiiia
        ....baiiiiiiiia
        ....baiiiiiiiii
        ....baiiiiiiiii
        ....baaaiiaaaai
        ....bbakkkkakkka
        ....bbakRrkaRrka
        .....bakkkkaiik
        ......baaiikiba
        .......baciciai
        .......baiaiaai
        ...........b
        ..aabaaaabbaaab
        .baabiikkkbikki
        .bb..aniiibiiin
        .ba..ankkkbkkkn
        .ba..aniiibiiin
        .ba..ankkkbkkkn
        .ba..aniiibiiin
        .aki..nkkkbkkn
        .baa.tutyyyyutu
        .baa.uuuoGGoouu
        .....llljyyjlll
        ......caiaaaac
      `);
      stamp(5,-22,`
        ........a
        ........ab
        .......aib
        .......aib
        .......abc
        ......aibc
        ......abbc
        ......abc
        .....aibc
        .....abb
        .....abc
        ....aibc
        ..YYabc
        .baYGYY
        .aaau.YY
        .babu
        .bu
        .YY
      `);
      stamp(-10,-15,`
        ...oooou
        ..ottbbtt
        .ottYbbYut
        ouutuuutuuo
        ouutbbbtuuo
        outbbaabtto
        ouutccctuuo
        ouutuuutuuo
        .ouYtttYuo
        ..ouuuuuo
        ...ooooo
      `);
    });
  }
  function guardian(){
    Object.assign(pal,{l:'#352338',u:'#74403c',t:'#aa7047',s:'#325755',p:'#569964',P:'#aced53',E:'#ecffa0'});
    for(let X of [-8,9])at(X,0,()=>{
      poly('l',-6,-19,4,-21,3,-9,9,-2,4,-4,4,-1,-1,-3,-8,-1,-5,-7);
      poly('u',-5,-13,2,-15,2,-7,6,-3,2,-5,2,-2,-2,-5,-7,-2,-4,-9);
      seg('t',-4,-13,-3,-7,-5,-4);seg('t',1,-10,2,-6,5,-4);seg('p',-3,-9,-1,-7,1,-11,2,-9);
    });
    at(0,bob,()=>{
      for(let side of [-1,1]){
        const X=side;
        poly('l',3*X,-38,7*X,-48,9*X,-57,10*X,-49,15*X,-52,18*X,-58,17*X,-50,11*X,-46,10*X,-38);
        poly('u',7*X,-39,9*X,-52,10*X,-47,16*X,-51,17*X,-53,16*X,-50,10*X,-46,9*X,-38);
        seg('t',9*X,-49,9*X,-46,15*X,-50);
        seg('p',11*X,-47,13*X,-47,14*X,-43);
        seg('s',15*X,-49,17*X,-46,17*X,-41);
        poly('l',8*X,-37,18*X,-39,23*X,-34,22*X,-27,26*X,-23,27*X,-15,25*X,-6,23*X,-12,21*X,-8,20*X,-13,15*X,-10,17*X,-20,13*X,-25);
        poly('u',15*X,-32,20*X,-32,21*X,-26,24*X,-22,25*X,-12,23*X,-15,22*X,-12,20*X,-17,18*X,-14,20*X,-23,16*X,-24);
        seg('t',18*X,-27,22*X,-24,24*X,-19,24*X,-16);
        seg('t',19*X,-26,18*X,-32,20*X,-30);
        seg('l',22*X,-22,22*X,-19,20*X,-16);
        seg('z',16*X,-31,18*X,-26,22*X,-28,22*X,-25,18*X,-24,21*X,-21);
        seg('s',17*X,-32,17*X,-27,22*X,-29,23*X,-25,20*X,-24,22*X,-21);
        seg('p',17*X,-29,17*X,-27,21*X,-29);put('P',21*X,-27);
        poly('z',7*X,-33,10*X,-40,17*X,-41,23*X,-36,24*X,-29,21*X,-30,20*X,-26,16*X,-29,14*X,-25);
        poly('s',10*X,-36,13*X,-41,19*X,-39,23*X,-35,24*X,-30,22*X,-33,19*X,-30,17*X,-33,14*X,-29);
        seg('p',13*X,-40,18*X,-39,22*X,-36,21*X,-34,16*X,-37,15*X,-34);
        box('p',18*X,-34,2,3);put('P',19*X,-37);
        seg('s',15*X,-39,14*X,-43,13*X,-44);
        poly('p',14*X,-41,15*X,-45,18*X,-46);
        put('P',16*X,-45);
      }
      poly('l',-14,-35,-8,-45,-3,-49,1,-48,8,-50,13,-37,15,-30,9,-15,5,-9,3,-12,0,-8,-3,-13,-8,-10,-9,-14,-13,-11,-12,-22,-16,-29);
      poly('u',-12,-33,-7,-44,-3,-45,8,-47,10,-30,8,-19,5,-15,4,-13,3,-17,0,-11,-3,-17,-8,-13,-6,-20,-11,-16,-9,-25,-13,-29);
      seg('t',-8,-32,-9,-27,-8,-21,-10,-17);
      seg('t',9,-32,12,-30,11,-26,5,-14);
      seg('l',-6,-28,-5,-19,-3,-15,-2,-19,0,-12,2,-18);
      stamp(-8,-48,`
        ...spPp....pPppss
        ..sppspsspppspsps
        ..psppspPpsssspss
        .ssspsppszsssstus
        .sstsspssstsssstt
        .sutusssztusltttu
        .sutttusttttuttlt
        .suutttuuttttklul
        ..luuuutttttllsul
        ..lkklltttukkkkl
        ..kPPPPkuukPEEPk
        ..lkEEPpkuPPPPkl
        ..ullPPpkuPPklus
        ..uuuuluulllluts
        ..ultttuluttuuts
        ...lulkkkkkklul
        ....lkuEkEkkll
        .....ltuluull
      `);
      stamp(-5,-31,`
        ppzszzzzszsp
        .sppzkkkzps
        ..zzkkPkkzs
        .szkkPEPkksz
        szkkPEEEPkksz
        .zkkkPEPkkz
        .sskkkPkkss
        ..zppkkkppz
        ...szpppsz
        ....zpspz
      `);
      if(frame===2)glint(1,-27,'w','E');
      for(let [x,y] of [[-14,-40],[-19,-39],[20,-37],[-8,-46]]){
        box('F',x,y-4,1,4);box('R',x-2,y-4,5,1);box('r',x-1,y-5,3,1);put('i',x,y-4);
      }
    });
  }
  function brute(id){
    const troll=id==='troll';
    Object.assign(pal,troll?{m:'#9eca93',M:'#5e9a79',V:'#38636a',U:'#273850'}:{m:'#bdd058',M:'#83a349',V:'#46704d',U:'#234345'});
    for(let x of [-9,9])at(x,0,()=>{
      poly('U',-5,-19,5,-18,4,-6,8,-3,8,-1,-5,-1,-4,-6,-6,-9);
      poly('V',-3,-14,4,-14,3,-5,7,-3,7,-2,-4,-2,-2,-7,-5,-10);
      poly('M',-3,-12,4,-13,1,-9,3,-6,6,-4,3,-3,-2,-4,-1,-8);
      for(let x of [0,3,6]){box('F',x,-3,2);box('o',x+1,-2);}
      if(!troll){
        box('d',-5,-11,10,7);box('b',-5,-11,10);box('c',-4,-10,8,4);box('b',-2,-9,4,2);
        box('y',-5,-6,10,2);box('Y',-2,-6,4);box('j',-5,-4,12,3);box('u',-2,-4,8);
      }
    });
    at(0,bob,()=>{
      poly('U',-12,-35,-6,-42,6,-41,16,-36,20,-32,21,-24,26,-19,23,-13,15,-14,12,-20,10,-11,-12,-11,-15,-29);
      poly('V',-13,-36,-6,-40,7,-39,15,-36,18,-31,19,-25,23,-20,20,-16,15,-19,12,-26,9,-15,-10,-15);
      poly('M',-11,-34,7,-35,15,-34,17,-30,17,-25,14,-27,12,-22,10,-27,10,-18,7,-16,-4,-17,-11,-28);
      seg('m',14,-34,16,-32,16,-30);
      seg('m',-7,-28,-3,-30,4,-29,6,-26,9,-28,12,-28);
      seg('V',-8,-25,-5,-24,3,-23,6,-25,9,-23,13,-25);
      box('V',4,-22,2,5);seg('V',0,-20,5,-19,10,-20);
      poly('l',-12,-19,9,-18,13,-20,15,-10,9,-12,6,-6,2,-10,-3,-8,-5,-12,-14,-9);
      poly('u',-12,-18,11,-17,13,-12,7,-14,6,-9,4,-13,-3,-10,-3,-14,-12,-11);
      box('j',-12,-18,25,3);box('o',-12,-18,25);
      stamp(0,-19,`YYYYYYy
        YyoooYy
        YyYYYYy
        YyoooYy
        yyyyyyo
      `);
      if(!troll){
        poly('d',-11,-35,13,-33,12,-25,8,-19,-8,-19);
        poly('c',-10,-34,12,-33,10,-26,6,-21,-5,-21);
        poly('b',-9,-32,11,-32,8,-27,2,-25,-4,-27);
        seg('Y',-10,-30,2,-24,10,-27);seg('o',-10,-29,2,-23,10,-26);
        for(let x of [-5,0,5]){put('a',x,-28);put('d',x,-27);}
        // Hammer with a fire rune
        box('l',21,-41,5,32);box('t',22,-39,2,29);box('y',21,-14,5);
        stamp(13,-43,`
          ...aab.........baa
          .bbbbaaaaaaaaaabbbb
          .bcccbabbbbbbbabccb
          accccacccYYcccacccca
          bccccaccYYGYYcaccccb
          bccccacYYcYcYcaccccb
          bcddcaccccYcccacddcb
          bccdcaccccYcccacdccb
          dccdcaddddydddacdccd
          .dcccbbbbbbbbbbcccd
          .ddddcccccccccddddd
          ...dd.........dd
        `);
      }else{
        poly('l',20,-10,18,-15,25,-37,25,-44,30,-47,36,-44,34,-31,28,-25,23,-10);
        poly('u',20,-11,19,-13,26,-39,26,-43,30,-46,35,-43,32,-31,27,-25,22,-12);
        seg('t',21,-14,27,-37,28,-43,30,-44,33,-42);
        seg('l',31,-41,29,-31,25,-22);seg('t',34,-42,31,-31,27,-25);
        poly('F',26,-40,22,-45,26,-43);poly('F',32,-32,37,-34,34,-30);
        poly('F',25,-32,21,-35,26,-30);
        seg('d',25,-37,34,-35,33,-33,24,-35);seg('b',25,-36,34,-34);
      }
      stamp(17,-23,`
        ..VMMmmmmM
        .MMmmMMMVVM
        VMmVUummmMV
        VMVVUVMMMVV
        VVVUVmmmmMV
        UVVUUMMMMVV
        .UUVVMMMMV
        ..UVVMMMVU
        ...UUUUU
      `);
      poly('U',-7,-34,-13,-40,-18,-38,-22,-32,-21,-25,-24,-17,-22,-8,-13,-8,-8,-13,-13,-23,-9,-27);
      poly('V',-7,-33,-12,-39,-18,-36,-21,-31,-20,-24,-23,-17,-21,-9,-14,-9,-10,-13,-15,-23,-10,-26);
      poly('M',-9,-31,-13,-37,-17,-35,-20,-30,-18,-26,-20,-21,-16,-22,-13,-27,-10,-29);
      seg('m',-18,-32,-15,-35,-12,-34);seg('m',-16,-25,-16,-28,-13,-30);
      box('j',-21,-21,8,5);box('u',-21,-20,8,3);
      for(let x of [-19,-16]){put('Y',x,-19);put('o',x,-18);}
      stamp(-22,-16,`
        ..VmmMMMM
        .VMmmMMMmM
        VmmmMMMmMVM
        VMMMVVVVMVV
        VMMMVmmMVVU
        UVVMVMMVUU
        .UVVVVVU
      `);
      if(!troll){
        for(let X of [-17,16])at(X,-36,()=>{
          stamp(-7,-8,`
            .a....a....a
            .ab...ab...ab
            .ab..abb..abb
            .baabbbbbbaab
            cbbaaaaaaaaabb
            bbaabbbbbbbbbbc
            cabbbccccccbccc
            cbcccccccccdddc
            dcddccccccddddd
            yYYYyyyyyyyYYYy
            oooyyyyyyyyoooo
          `);
        });
      }
      at(3,-36,()=>{
        if(troll){
          stamp(-14,-19,`
            ............s....p
            .......s...sp...sp..p
            ........sspspssppssps
            ......ssppsppsspspss
            .....sspsssssssszss
            ....sspssssszssszzz
            ....ssssszzszzMMVVV
            .m..zszzzzMMMmmmmmmM
            .Mm..zzVMmmMMMMMMMMmM..m
            .MMmVzzVMMVkkkkkkVVVMmmM
            ..VMMzVVVUkpPPEPpkVMMMV
            ...VVMVVVkPEEkEEPPkVMV
            ....VVMVVkpPEkEPPpkVM
            .....VVMVUkpPPPPpkUVM
            .....UVMVVVkkkkkkVVMV
            ......VMMMmMMMMmmmMVV
            ......VMMVVVVmmMMMVMVU
            ......VViVVkkkkkkVViV
            ......VMiFkkfFfFkkFiM
            ......VVFiFrrqqrrFiFV
            .......VVFFkkkkkkFFV
            .......VVVMMMMmmMMVV
            ........VVMMmMMMMMV
            .........VVVMMMMVV
            ..........UVVVVVV
          `);
          if(frame===1)glint(2,-8,'w','E');
          if(frame===2)box('E',1,-7,2);
        }else{
          stamp(-16,-18,`
            ...........rrRRLLLR
            ..........rRLLLYYR
            .........rRLLLRRr
            ........qrrRRrrq
            ..........qyYyo
            ........cbbaYYaabb
            ......cbbbaYYYaabbc
            ....cbbaaaYYGYbaaaab
            m...cbbccbYYRYbcccbb...m
            MmmcbbcccbYYRYbcccccbmmM
            .MMmYyyyyyyYGYyyyyyYymM
            .VMMmVVVVVVVYVVVVVVmmMV
            ...VuVmkkkUVYVUkkuVMV
            ....VVMMYRiVVViRYMVV
            .....VMMVkUmmmUkVMMV
            .....UVMmMVVmMVMmmMV
            .....VVaVVVkkkVVVVaV
            .....VMiakkririrkaiV
            .....VMMiakqrrrqaaiV
            ......VMiaakkkkaaiV
            .......VMMMmmmmMMV
            ........VVMmMMMVV
            ..........VVVVV
          `);
        }
      });
    });
  }
  // Varkus. Wings, rib cage, neck and jaw move on separate breathing cycles.
  function dragon(){
    Object.assign(pal,{n:'#2d142b',q:'#661e39',m:'#922036',r:'#c63233',R:'#f35333',L:'#ff9650'});
    let lift=[0,-1,0,1][frame];
    function spike(x,y,tx,ty,size=2){
      poly('o',x-size,y,tx,ty,x+size,y);
      poly('F',x-size+1,y-1,tx,ty,x+size,y-1);
      seg('i',tx,ty,x+size,y-1);
    }
    // Distant wing
    at(0,-lift,()=>{
      poly('n',-9,-39,8,-71,22,-79,25,-75,38,-67,46,-55,48,-48,37,-53,24,-53,8,-40);
      poly('q',-5,-42,11,-70,21,-76,35,-68,44,-57,37,-60,32,-59,25,-64,13,-47);
      poly('m',8,-56,16,-71,23,-75,29,-71,36,-64,27,-68,21,-68);
      seg('r',0,-52,12,-72,22,-78,36,-68);
      seg('R',12,-72,22,-78,35,-69,41,-62);
      spike(21,-76,25,-84);
      seg('n',22,-75,31,-67,37,-55);seg('R',23,-75,32,-67,37,-57);
      seg('n',22,-74,21,-65,19,-56);
    });
    // Far leg silhouettes
    for(let x of [-10,20])at(x,0,()=>{
      poly('n',-8,-27,2,-29,7,-19,5,-11,8,-6,14,-3,14,-2,-1,-2,-2,-8,-5,-12,-4,-19);
      poly('q',-4,-23,3,-24,5,-17,3,-10,7,-5,11,-4,3,-3,1,-8,-3,-13);
      seg('m',5,-18,4,-10,7,-6,10,-5);
      seg('o',6,-5,10,-3,13,-3);seg('F',10,-5,14,-3);
    });
    // Tail and spines
    poly('n',-9,-37,-21,-32,-28,-23,-34,-11,-42,-8,-50,-10,-55,-17,-54,-24,-48,-29,-46,-27,-49,-23,-50,-18,-47,-15,-42,-14,-39,-17,-34,-28,-26,-36,-15,-39);
    poly('q',-13,-37,-24,-29,-32,-13,-36,-10,-43,-9,-51,-12,-54,-19,-53,-24,-48,-27,-51,-20,-49,-15,-46,-13,-41,-13,-37,-17,-32,-30,-24,-35);
    poly('r',-16,-37,-28,-30,-35,-15,-41,-11,-49,-12,-52,-16,-47,-14,-41,-14,-38,-18,-34,-29,-27,-35);
    seg('R',-18,-37,-27,-34,-34,-28,-38,-17,-41,-14,-47,-14,-50,-17,-51,-22,-48,-26);
    seg('y',-22,-30,-29,-18,-32,-12,-36,-10,-43,-9,-48,-10);
    for(let [x,y] of [[-39,-15],[-36,-20],[-34,-25],[-32,-29],[-28,-33],[-22,-36]]){
      spike(x,y,x-6,y-4,1);
    }
    poly('q',-52,-25,-47,-35,-48,-31,-43,-37,-43,-29,-41,-31,-43,-25,-48,-24);
    poly('R',-51,-25,-47,-31,-47,-28,-44,-34,-45,-27,-43,-28,-44,-26);
    seg('L',-50,-25,-46,-29,-44,-33);
    at(0,lift,()=>{
      // Near wing. Clipped webs leave a scalloped trailing edge.
      poly('n',0,-36,-2,-59,-6,-74,-15,-84,-21,-84,-37,-73,-51,-55,-57,-40,-56,-33,-50,-42,-43,-45,-39,-34,-32,-40,-26,-39,-21,-30,-15,-36,-8,-34);
      poly('q',-1,-42,-4,-60,-8,-71,-15,-80,-22,-80,-38,-69,-49,-57,-55,-39,-49,-45,-43,-46,-39,-37,-31,-43,-25,-40,-21,-33,-14,-38,-7,-37);
      poly('m',-6,-49,-10,-73,-18,-82,-25,-77,-44,-63,-52,-48,-46,-53,-43,-50,-40,-41,-37,-46,-32,-47,-27,-44,-25,-46,-21,-37,-17,-42,-12,-43);
      poly('r',-10,-55,-12,-71,-18,-79,-27,-75,-44,-60,-48,-53,-40,-60,-34,-60,-34,-53,-31,-56,-26,-55,-23,-48,-20,-54,-16,-55);
      poly('R',-18,-78,-34,-67,-24,-70,-26,-62,-21,-67,-17,-64,-15,-59,-14,-67);
      for(let [x,y,b,d] of [[-56,-37,-45,-66],[-39,-36,-34,-59],[-21,-33,-23,-56],[-10,-37,-15,-56]]){
        poly('n',-19,-80,b-2,d,x,y,b+1,d);
        seg('q',-18,-79,b,d,x,y);
        seg('r',-17,-79,b+1,d,x+1,y);
      }
      poly('n',5,-38,-3,-69,-14,-82,-19,-86,-26,-82,-38,-72,-49,-60,-57,-44,-49,-54,-40,-64,-29,-71,-19,-76,-11,-68,-6,-47,-7,-42);
      poly('m',2,-41,-5,-68,-15,-82,-19,-85,-25,-82,-37,-72,-47,-60,-35,-69,-20,-78,-16,-77,-9,-68,-5,-49);
      poly('r',1,-43,-6,-69,-16,-82,-20,-84,-25,-81,-37,-71,-20,-80,-17,-80,-10,-72,-6,-62);
      seg('R',-1,-49,-6,-68,-15,-81,-19,-84,-24,-82,-38,-71,-51,-55);
      seg('L',-7,-69,-16,-82,-19,-84,-24,-82,-33,-75);
      spike(-18,-82,-20,-89,2);
      spike(-24,-78,-29,-83,1);
      spike(-7,-66,-4,-74,1);
      spike(-4,-59,0,-65,1);
      // Spine, neck and chest
      for(let [x,y] of [[3,-46],[6,-52],[9,-58],[13,-62],[18,-65],[24,-66],[29,-66]])spike(x,y,x-6,y-7);
      poly('n',-29,-30,-21,-39,-10,-42,-2,-39,2,-46,10,-60,19,-66,27,-68,36,-66,42,-60,39,-52,30,-51,27,-47,26,-38,22,-27,14,-20,3,-14,-9,-15,-23,-20);
      poly('q',-26,-31,-21,-37,-10,-41,-1,-38,6,-50,13,-61,20,-65,28,-67,36,-64,40,-58,34,-53,29,-52,25,-45,24,-36,20,-28,13,-22,2,-16,-11,-17,-21,-21);
      poly('m',-23,-32,-15,-38,-3,-35,3,-43,9,-55,18,-63,29,-65,36,-61,26,-57,21,-51,18,-40,13,-28,3,-24,-12,-22);
      poly('r',-12,-37,-2,-35,6,-48,12,-56,20,-62,28,-64,34,-61,24,-57,19,-53,16,-45,12,-36,6,-32,-4,-30);
      poly('R',1,-36,6,-46,14,-57,22,-62,28,-63,19,-59,13,-52,9,-43,6,-39);
      seg('L',4,-43,9,-52,16,-59,23,-63);
      for(let [x,y] of [[8,-46],[12,-52],[17,-54],[6,-41],[10,-40],[4,-37],[-4,-32],[-8,-33],[-3,-23]]){
        seg('m',x-2,y,x,y+1,x+1,y);seg('R',x-1,y-2,x,y-1,x+1,y-2);
      }
      poly('o',27,-56,32,-52,27,-47,25,-38,22,-29,16,-23,5,-17,-5,-16,-10,-20,-2,-20,6,-23,12,-29,16,-37,18,-46,22,-53);
      poly('y',27,-56,31,-52,26,-46,24,-38,21,-30,15,-24,6,-18,1,-18,9,-24,15,-32,19,-44,22,-52);
      poly('Y',29,-53,26,-49,25,-44,24,-40,22,-36,23,-44,26,-53);
      for(let [x,y,a,b] of [[21,-51,29,-49],[19,-47,27,-45],[18,-43,26,-41],[17,-39,25,-37],[16,-35,23,-33],[14,-31,21,-29],[12,-28,18,-26],[9,-26,15,-23],[6,-24,11,-20],[3,-22,7,-18]]){
        seg('q',x,y,a,b);seg('L',x+2,y+1,a-1,b+1);
      }
    });
    // Hind leg
    poly('n',-25,-31,-20,-35,-12,-36,-6,-31,-5,-21,-12,-14,-18,-11,-18,-6,-11,-5,-7,-1,-26,-1,-27,-7,-30,-12,-25,-19);
    poly('q',-25,-30,-20,-34,-13,-35,-8,-31,-7,-23,-13,-16,-22,-11,-20,-5,-13,-4,-11,-2,-25,-2,-26,-8,-28,-12,-23,-19);
    poly('m',-23,-31,-17,-34,-11,-32,-9,-28,-11,-21,-19,-19,-15,-18,-23,-13,-24,-8,-26,-12,-22,-22);
    poly('r',-22,-31,-16,-33,-12,-31,-11,-27,-14,-23,-21,-22,-19,-25);
    seg('R',-22,-30,-19,-33,-14,-33,-10,-29,-10,-26);
    seg('R',-27,-11,-22,-15,-19,-16);
    seg('L',-23,-29,-19,-32,-16,-32);
    for(let [x,y] of [[-23,-25],[-17,-28],[-16,-24],[-22,-18]])seg('q',x-1,y,x,y+1,x+1,y);
    // Foreleg
    poly('n',-2,-35,4,-36,9,-32,10,-27,7,-21,2,-14,9,-7,16,-4,18,-1,0,-1,-5,-9,-10,-14,-7,-19,-8,-28);
    poly('q',-1,-34,4,-35,8,-31,8,-26,5,-20,0,-14,8,-6,15,-4,16,-2,1,-2,-4,-10,-8,-14,-6,-20,-6,-27);
    poly('m',-2,-33,3,-34,7,-29,3,-22,-4,-16,-1,-16,0,-11,7,-5,10,-4,3,-4,-3,-10,-7,-14,-4,-21,-6,-25);
    poly('r',-2,-33,4,-33,6,-29,2,-24,-3,-23,-4,-29);
    seg('R',-4,-31,-1,-34,2,-34,6,-31);
    seg('R',-6,-13,-4,-17,2,-23);
    seg('R',-3,-14,-2,-12,4,-6);
    spike(-5,-17,-12,-19,2);spike(-3,-22,-10,-25,2);
    for(let x of [-24,3]){
      for(let j=0;j<3;j++){
        const p=x+j*4, y=-2-(j===2?1:0);
        box('r',p,y-2,4,3);box('R',p+1,y-2,2);
        poly('o',p+2,y-1,p+4,y-2,p+7,-1,p+4,-1);
        seg('F',p+3,y-2,p+4,y-2,p+6,-1);put('i',p+4,y-2);
      }
    }
    at(0,lift,()=>{
      // Jaw, tongue and teeth
      at(0,frame===2?2:1,()=>{
        poly('k',29,-59,40,-56,49,-49,43,-48,49,-39,45,-36,37,-40,31,-48,26,-50);
        poly('q',31,-55,42,-51,41,-46,46,-41,41,-39,35,-45);
        poly('R',34,-51,39,-48,47,-43,54,-43,51,-41,45,-41,38,-45);
        seg('Y',37,-48,42,-45,48,-42,52,-43);
        for(let x of [39,42,45,48])spike(x,-40+(x-42)/3,x+1,-44+(x-42)/3,1);
        poly('q',29,-52,37,-44,43,-40,50,-39,49,-36,42,-36,36,-39,33,-44);
        poly('r',33,-47,40,-41,48,-39,46,-37,39,-39);
        seg('L',39,-41,43,-39,49,-38);
      });
      // Layered horns behind the brow.
      poly('o',30,-60,22,-67,17,-75,29,-69,37,-65);
      poly('F',29,-62,19,-73,28,-68,35,-66);
      seg('i',17,-75,26,-69,34,-66);
      poly('o',39,-62,32,-70,30,-75,36,-70,43,-66);
      poly('F',39,-64,31,-74,41,-67);
      poly('n',22,-61,33,-66,43,-65,46,-59,51,-55,56,-55,59,-50,56,-45,51,-45,45,-48,36,-50,31,-48,26,-43,26,-51,20,-49,24,-56,18,-57);
      poly('q',24,-61,33,-65,42,-64,45,-58,50,-54,55,-54,58,-50,56,-46,50,-47,44,-49,35,-51,28,-47,30,-54,23,-52,27,-57,21,-58);
      poly('r',25,-61,32,-64,42,-63,45,-57,51,-53,55,-54,57,-50,55,-48,50,-49,44,-52,35,-53,31,-50,33,-56,25,-54,30,-58,23,-59);
      poly('R',28,-61,35,-64,41,-63,45,-58,42,-60,37,-61,34,-58);
      poly('R',44,-56,52,-53,55,-54,56,-51,51,-50,45,-53);
      seg('L',33,-64,40,-64,45,-59);
      seg('L',49,-54,55,-54,56,-52);
      box('n',53,-51,3);put('k',54,-52);
      poly('k',34,-60,39,-59,45,-56,39,-54,36,-55);
      poly('Y',36,-59,42,-56,38,-55);
      box('i',38,-57,3);put('R',40,-55);
      seg('L',33,-61,38,-61,44,-57);
      if(frame===2)glint(40,-56);
      seg('m',30,-59,33,-57,32,-56);seg('R',29,-54,34,-56);
      for(let x of [40,43,46,50,54]){
        const y=-50+Math.floor((x-40)/3);
        poly('F',x-1,y,x+1,y,x-1,y+(x===50?6:3));seg('i',x,y,x-1,y+2);
      }
      seg('r',36,-51,44,-50,51,-47,56,-46);
      spike(47,-56,45,-62,1);
      spike(52,-54,51,-57,1);
    });
  }
  function bounty(id){
    const info={
      king:[wolf,{a:'#f2f6ff',b:'#b3d1dd',c:'#58759e',d:'#3f457f'},7,-29],
      queen:[leech,{s:'#6e2c79',z:'#291b51',p:'#ac53aa',P:'#ffe0eb'},4,-29],
      master:[undead,{a:'#ffd899',b:'#bb8866',c:'#8b544a'},-3,-35],
      leader:[undead,{i:'#faeb5a',a:'#fc931a'},-4,-37]
    }[id];
    Object.assign(pal,info[1]);info[0](id==='leader'?'cultist':id);
    stamp(info[2],info[3]+bob,`
      .....G
      G...YGY...G
      YY..YGY..YY
      yGYYGYYYGYo
      .YyYYrYYYy
      .YGGGGGGGy
      .oyyyyyyyo
    `);
  }
  const style={
    warrior:['#b2d9fc','#94a8c7'],
    mage:['#56efff','#8261d0'],
    rogue:['#aadee2','#25978a'],
    cleric:['#efc56e','#efeee2'],
  };
  const ids={
    dragon,guardian,grak:brute,troll:brute,wolf,leech,wraith,bat,scout:goblin,guard:goblin,nest:goblin,
    cultist:undead,skeleton:undead,king:bounty,queen:bounty,master:bounty,leader:bounty,
    chest:prop,sign:prop,door:prop,board:prop,fire:prop,trap:prop,herb:prop,anvil:prop,
    shieldRelic:prop,swordRelic:prop,eyeRelic:prop,coin:prop,potion:prop,
    warrior,mage,rogue,cleric,orna:npc,smith:npc,merchant:npc,miner:npc,boy:npc,witch:npc,woodman:npc,villager:npc
  };
  function make(id,opts,f){
    dots.fill(null); ox=oy=0;
    frame=f; walk=!!opts.walk; stride=walk ? [-2,0,2,0][frame] : 0;
    bob=walk ? -(frame%2) : Number(frame===3);
    pal={...base};
    const [wpn,arm]=style[id]||['#a9c6e1','#996299'];
    const armor=typeof opts.armor==='string'&&opts.armor||arm;
    tint(opts.weapon||wpn,'01234');tint(armor,'QMmVU');
    pal.T=mix(armor,15,.78);
    if(id==='warrior'&&opts.armor)tint(opts.armor,'iabcd');
    if(id==='cleric'&&!opts.armor)Object.assign(pal,{M:'#fff1ca',m:'#adacba',V:'#726e8a',U:'#514768'});
    if(id==='mage'&&!opts.armor)Object.assign(pal,{Q:'#c5baff',M:'#a98aff',m:'#7152cb',V:'#4e388a',U:'#302353',T:'#201e36'});
    ids[id](id);
    const ink=pal.k;
    let x1=W,x2=0,y1=H,y2=0;
    const out=dots.slice();
    for(let i=0;i<dots.length;i++) if(dots[i]) {
      let x=i%W,y=(i/W)|0;
      x1=Math.min(x1,x-1);x2=Math.max(x2,x+1);y1=Math.min(y1,y-1);y2=Math.max(y2,y+1);
      if(!dots[i-1])out[i-1]=ink;
      if(!dots[i+1])out[i+1]=ink;
      if(!dots[i-W])out[i-W]=ink;
      if(!dots[i+W])out[i+W]=ink;
    }
    const cv=document.createElement('canvas');
    cv.width=x2-x1+1;cv.height=y2-y1+1;
    const c=cv.getContext('2d');
    for(let y=y1;y<=y2;y++) for(let x=x1;x<=x2;x++) {
      const col=out[x+y*W];
      if(!col)continue;
      c.fillStyle=col;c.fillRect(x-x1,y-y1,1,1);
    }
    return {cv,x:x1-CX,y:y1-CY};
  }
  window.sprite=function(ctx,id,x,y,opts={}){
    if(!Object.hasOwn(ids,id))id='villager';
    const t=opts.t||0;
    const f=(Math.floor(t*(opts.walk?9:id==='fire'?9:id==='bat'?8:3.4))%4+4)%4;
    const k=[id,+!!opts.walk,opts.armor||'',opts.weapon||'',f].join('|');
    if(!atlas.has(k)){
      if(atlas.size>=360)atlas.delete(atlas.keys().next().value);
      atlas.set(k,make(id,opts,f));
    }
    const s=atlas.get(k), scale=opts.scale||1;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    ctx.scale(opts.flip?-scale:scale,scale);
    ctx.imageSmoothingEnabled=false;
    if(opts.glow) {
      const gy=s.y*.55, rad=23+Math.sin(3*t);
      const g=ctx.createRadialGradient(0,gy,1,0,gy,rad);
      g.addColorStop(0,'#fff4a9a8');g.addColorStop(.48,'#ffc35961');g.addColorStop(1,'#ff9b4000');
      ctx.fillStyle=g;ctx.fillRect(-25,gy-25,50,50);
    }
    ctx.drawImage(s.cv,s.x,s.y);
    ctx.restore();
  };
})();
