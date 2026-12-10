function createPrimeView(rules){
  const get=id=>document.getElementById(id),buttons=new Map();let ready=false;
  const descriptions={prime:'Primzahl',selected:'ausgewählt',correct:'richtig',incorrect:'falsch',missed:'vergessen'};
  const marks={correct:'✓',incorrect:'×',missed:'!'};
  function initialize(onToggle){
    if(ready)return;ready=true;const grid=get('primeGrid');
    for(let row=0;row<10;row++){
      const line=document.createElement('div');line.className='prime-row';line.setAttribute('role','row');
      for(let col=0;col<10;col++){
        const value=row*10+col+1,button=document.createElement('button'),number=document.createElement('span'),mark=document.createElement('span');
        button.type='button';button.className='prime-cell';button.dataset.number=String(value);button.setAttribute('role','gridcell');button.tabIndex=value===1?0:-1;
        number.textContent=String(value);mark.className='prime-cell-mark';mark.setAttribute('aria-hidden','true');button.append(number,mark);
        button.addEventListener('click',()=>onToggle(value));
        button.addEventListener('focus',()=>{for(const other of buttons.values())other.tabIndex=other===button?0:-1;});
        button.addEventListener('keydown',event=>{
          let next=value;
          if(event.key==='ArrowLeft'&&col>0)next--;else if(event.key==='ArrowRight'&&col<9)next++;
          else if(event.key==='ArrowUp'&&row>0)next-=10;else if(event.key==='ArrowDown'&&row<9)next+=10;
          else if(event.key==='Home')next=row*10+1;else if(event.key==='End')next=row*10+10;
          else if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
          event.preventDefault();buttons.get(next)?.focus({preventScroll:true});
        });
        buttons.set(value,button);line.appendChild(button);
      }
      grid.appendChild(line);
    }
  }
  function render(state,message=''){
    const learning=state.mode==='learn',graded=!learning&&!!state.result;
    get('primeDefinition').hidden=!learning;get('primeTaskInstruction').hidden=learning;
    get('primeLearnTab').setAttribute('aria-pressed',String(learning));get('primeTasksTab').setAttribute('aria-pressed',String(!learning));
    get('primeCheckButton').hidden=learning||graded;get('primeRetryButton').hidden=!graded;get('primeLearnTasksButton').hidden=!learning;
    get('primeResult').hidden=!graded;get('primeStatus').textContent=message;
    get('primeGrid').setAttribute('aria-readonly',String(learning||graded));
    for(const[value,button]of buttons){
      const cell=rules.cell(state,value);button.dataset.tone=cell.tone;button.setAttribute('aria-selected',String(!learning&&cell.selected));
      button.setAttribute('aria-label',String(value)+(descriptions[cell.tone]?', '+descriptions[cell.tone]:''));
      button.querySelector('.prime-cell-mark').textContent=marks[cell.tone]||'';
    }
    if(graded){get('primeFound').textContent=state.result.found+' von '+state.result.totalPrimes;get('primeIncorrect').textContent=String(state.result.incorrect);get('primeMissed').textContent=String(state.result.missed);}
    else for(const id of['primeFound','primeIncorrect','primeMissed'])get(id).textContent='';
  }
  return Object.freeze({initialize,render});
}
