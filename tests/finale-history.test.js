import test from 'node:test';import assert from 'node:assert/strict';
import {endingSlides} from '../finale.js';import {finaleFrame} from '../ending-ui.js';import {GameAudio} from '../audio.js';import {closingParagraphs,projectDescription} from '../conclusion.js';
test('the epilogue shows one message growing into a conditional threat, without time codes or the old crowd scenes',()=>{
 assert.equal(endingSlides.length,10);assert.deepEqual(endingSlides.slice(1,7).map(s=>s.art),['epilogueCitySilence','epilogueOrigin:1','epilogueOrigin:2','epilogueOrigin:3','epilogueWarning:0','epilogueWarning:1']);
 assert.match(endingSlides[2].text,/Контекст убрали.*Источник не проверили/);assert.match(endingSlides[3].text,/Инфошум обретал силу/);assert.match(endingSlides[4].text,/Манипулятор.*Агитатор/);assert.match(endingSlides[6].text,/Если не сопротивляться.*может/);assert.match(endingSlides[9].text,/Город спасён.*новый шанс/);
 for(const s of endingSlides){assert.equal(s.hud,undefined);assert.equal(s.labels,undefined);assert.ok(!/\d\d:\d\d/.test(s.text));assert.ok(!/finaleHistory|finaleReach|finaleWait/.test(s.art));}
 assert.ok(!closingParagraphs.join(' ').includes('И я вам'));assert.match(projectDescription,/распознавать манипуляции/);
});
test('the original rescue, return and embrace remain intact before the final notification and conclusion',()=>{assert.deepEqual([endingSlides[0],endingSlides[7],endingSlides[8]],[
 {title:'УМА ПОБЕДИЛА',art:'extra:1',text:'Инфошум распадается. Из осколков экрана выбирается Юрий Шмаков — бледный, но живой. Ума бросается к нему.'},
 {title:'ВОЗВРАЩЕНИЕ ДОМОЙ',art:'ending:2',text:'Помехи стихают. Юрий садится за свой стол и впервые за долгое время слышит тишину. Ума узнаёт его голос без треска.'},
 {title:'ТЕПЕРЬ МЫ ВМЕСТЕ',art:'ending:3',text:'Юрий обнимает Уму. «Одному было не справиться, — шепчет он. — Хорошо, что я был не один». Ума тихо мурлычет.'}
]);});
test('every story image uses a complete 3:2 cell within its sheet',()=>{const a={epilogueCitySilence:{width:768,height:512},epilogueOrigin:{width:1536,height:1024},epilogueWarning:{width:1536,height:1024},ending:{width:1536,height:1024},storyExtra:{width:1536,height:512}};for(let i=0;i<endingSlides.length;i++){const{a:image,box:[x,y,w,h]}=finaleFrame(a,i);assert.equal(w/h,1.5);assert.ok(x>=0&&y>=0&&x+w<=image.width&&y+h<=image.height);}});
test('epilogue audio grows from silence to repeated signals, stops voices on pause and restores home/menu music',()=>{
 const a=new GameAudio({enabled:true}),g={mode:'ending',room:8,ending:{index:1}},voices=[];a.voice=o=>voices.push(o);
 a.setScene('game',g);for(let i=0;i<16;i++)a.scheduleStep(i,i*.4);assert.deepEqual(voices,[]);
 const pulses=[];for(const index of [2,3,4,6]){g.ending.index=index;a.setScene('game',g);voices.length=0;for(let i=0;i<16;i++)a.scheduleStep(i,i*.4);pulses.push(voices.filter(v=>v.frequency>500).length);assert.ok(voices.every(v=>v.group==='music'));}assert.deepEqual(pulses,[1,4,8,8]);
 let stopped=0;a.voices.add({source:{stop(){stopped++;}},group:'music'});g.pausedFrom='ending';g.mode='paused';a.setScene('game',g);assert.ok(a.paused);assert.equal(stopped,1);
 g.mode='ending';g.ending.index=7;a.setScene('game',g);assert.equal(a.epilogueCue,null);assert.equal(a.theme,'ending');a.setScene('menu',g);assert.equal(a.theme,'menu');assert.equal(a.epilogueCue,null);
 a.context={currentTime:1,state:'running'};a.voice=o=>{const v={group:o.group||'effects',source:{stop(){stopped++;}}};a.voices.add(v);return v;};g.ending.index=9;a.play({type:'endingSlide',index:9},g);assert.equal(a.voices.size,2);a.setScene('game',g);assert.equal(a.voices.size,2,'the frame update must not cancel the new message signal');
});
