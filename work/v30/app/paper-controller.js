    let paperAccount=null;
    function canUsePaper(){try{cloudWorkspace.assertCurrent();return paperState&&paperAccount===(cloudWorkspace.uid||"guest")&&cloudCanUseLocalData();}catch(_){return false;}}
    function cancelPaperOCR(){paperOCRGeneration++;if(paperOCRController)paperOCRController.abort();paperOCRController=null;paperOCRBusy=false;}
    function clearPaperPhotos(){cancelPaperOCR();paperPhotos.forEach(photo=>URL.revokeObjectURL(photo.url));paperPhotos=[];paperPhotosMissing=false;}
    function newPaperState(cards,number,stage="test"){
      return {stage,reviewMethod:"self",roundNumber:number,taskIndex:0,reviewIndex:0,writingFinished:false,tasks:paperRules.createRound(cards,number),answers:cards.map((_,i)=>({number:i+1,text:"",confirmed:false,blank:false,selfCorrect:null,issues:[]})),rawPages:[],issues:[],result:null,hadPhotos:false};
    }
    function startPaperTest(cards){
      if(!cards.length)return;clearPaperPhotos();learningMode="paper";learningRules.start(learningSessionState,cards,"all",studyOrder);captureErrorSelection(cards);
      paperAccount=cloudWorkspace.uid||"guest";paperState=newPaperState(queue,1,appStorage.getItem(paperHelpStorageKey)==="yes"?"test":"instructions");paperOCRStatus="";paperHelpOpen=false;paperTaskExpanded=false;
      showScreen(paperScreen);renderPaperTest();saveProgress();
    }
    function restorePaperTest(saved){
      clearPaperPhotos();paperState=paperCodec.read(saved);paperAccount=cloudWorkspace.uid||"guest";paperHelpOpen=false;paperTaskExpanded=false;paperOCRStatus="";
      if(paperState.stage!=="result"){
        paperState.reviewMethod="self";
        if(paperState.reviewIndex===undefined)paperState.reviewIndex=Math.max(0,paperState.answers.findIndex(a=>typeof a.selfCorrect!=="boolean"));
        if(paperState.stage==="test"&&paperState.writingFinished)paperState.stage="review";
        if(paperState.stage==="review"&&typeof paperState.answers[paperState.reviewIndex]?.selfCorrect==="boolean"&&paperState.answers[paperState.reviewIndex].confirmed){
          const pending=paperState.answers.findIndex(answer=>typeof answer.selfCorrect!=="boolean"||!answer.confirmed);
          paperState.reviewIndex=pending<0?paperState.tasks.length-1:pending;
        }
      }
      showScreen(paperState.stage==="result"?paperResultScreen:paperScreen);renderPaperTest();
    }
    function beginPaperTest(){
      if(!canUsePaper())return;paperState.stage="test";
      try{appStorage.setItem(paperHelpStorageKey,"yes");}catch(_){paperOCRStatus="Die gelesene Anleitung konnte nicht gespeichert werden. Dein Test bleibt in dieser Seite benutzbar.";}
      updateUsageTracking();renderPaperTest();saveProgress();
    }
    function paperActions(){const owner=paperState;return {
      begin:beginPaperTest,previousTask:()=>movePaperTask(-1),nextTask:()=>movePaperTask(1),
      help:()=>{paperHelpOpen=true;renderPaperTest();},closeHelp:()=>{paperHelpOpen=false;renderPaperTest();},
      pick:(correct,number)=>{if(paperState===owner)pickPaperSelf(correct,number);},nextReview:nextPaperReview,previousReview:()=>{if(!canUsePaper()||paperState.stage!=="review"||!paperState.reviewIndex)return;paperState.reviewIndex--;renderPaperTest();saveProgress();},
      backToTasks:showPaperTasks,repeatWrong:repeatPaperWrongRound,repeatSelection:repeatPaperSelection,
      chooseSelection:()=>{cancelPaperOCR();renderModeChoices();openLearningScreen(modeScreen);}
    };}
    function movePaperTask(direction){
      if(!canUsePaper()||currentScreen!==paperScreen||paperState.stage!=="test")return;
      const next=paperState.taskIndex+direction;
      if(direction===1&&next===paperState.tasks.length){paperState.writingFinished=true;paperState.stage="review";paperState.reviewIndex=0;}
      else if(next>=0&&next<paperState.tasks.length)paperState.taskIndex=next;else return;
      paperTaskExpanded=false;renderPaperTest();saveProgress();
      document.getElementById(paperState.stage==="review"?"paperSelfSolution":"paperNextTaskButton").focus({preventScroll:true});
    }
    function showPaperTasks(){
      if(!canUsePaper()||paperState.stage==="result")return;paperState.stage="test";paperState.writingFinished=false;paperTaskExpanded=false;renderPaperTest();saveProgress();
    }
    function pickPaperSelf(correct,number){
      if(!canUsePaper()||currentScreen!==paperScreen||paperState.stage!=="review"||typeof correct!=="boolean")return;
      const answer=paperState.answers[paperState.reviewIndex];if(!answer||number!==undefined&&answer.number!==number)return;answer.selfCorrect=correct;answer.confirmed=true;nextPaperReview();
    }
    function nextPaperReview(){
      if(!canUsePaper()||currentScreen!==paperScreen||paperState.stage!=="review")return;
      const answer=paperState.answers[paperState.reviewIndex];if(!answer||typeof answer.selfCorrect!=="boolean"||!answer.confirmed)return;
      if(paperState.reviewIndex===paperState.tasks.length-1){evaluatePaperTest();return;}
      paperState.reviewIndex++;renderPaperTest();saveProgress();document.getElementById("paperSelfSolution").focus({preventScroll:true});
    }
    function renderPaperTest(){
      if(!paperState)return;
      if(paperState.stage==="result"){
        const ids=new Set(paperState.tasks.map(task=>task.cardId));
        const remaining=readModeErrors().filter(error=>error.open&&error.mode==="paper"&&ids.has(error.cardId)&&currentErrorSources.has(error.cardId)&&error.sourceId===currentErrorSources.get(error.cardId).sourceId).length;
        paperView.renderResult({...paperState.result,remaining},paperActions());
      }else{
        const names=new Set(paperState.tasks.map(task=>currentErrorSources.get(task.cardId)?.sourceName||"Deine Vokabelauswahl"));
        paperView.render({...paperState,selectionLabel:Array.from(names).join(" · "),helpOpen:paperHelpOpen,expanded:paperTaskExpanded,status:paperOCRStatus},paperActions());
      }
      updatePaperWritingLayout();updateWritingViewport();updateNavigation();
    }
    function updatePaperWritingLayout(){const writing=currentScreen===paperScreen&&paperState&&paperState.stage==="test"&&!paperState.writingFinished&&!paperHelpOpen,review=currentScreen===paperScreen&&paperState?.stage==="review"&&!paperHelpOpen;paperView.setWritingLayout({locked:Boolean(writing&&!paperTaskExpanded||review),expanded:Boolean(writing&&paperTaskExpanded)});}
    function evaluatePaperTest(){
      if(!canUsePaper()||currentScreen!==paperScreen||paperState.stage!=="review"||!paperSelfRules.validate(paperState.tasks,paperState.answers))return;
      const result=paperSelfRules.evaluate(paperState.tasks,paperState.answers);
      result.rows.forEach(row=>{
        const card=cardCatalog.get(row.cardId),previous=wordProgress.get(card.id)||null,hadError=(difficulty.get(card.id)||0)>0,now=Date.now();
        progressStore.rate(card,row.correct,roundNumber===1,hadError,now,errorContextFor(card));
        wordProgress.set(card.id,learningRules.wordResult(card,previous,row.correct,roundNumber===1,hadError,now));
        if(!row.correct)difficulty.set(card.id,(difficulty.get(card.id)||0)+1);
      });
      paperState.result=result;paperState.stage="result";queueIndex=queue.length;wrongThisRound=[];showScreen(paperResultScreen);saveProgress();renderPaperTest();
    }
    function beginPaperRound(cards,number){clearPaperPhotos();queue=shuffle(cards);queueIndex=0;roundNumber=number;wrongThisRound=[];captureErrorTargets(cards);paperAccount=cloudWorkspace.uid||"guest";paperState=newPaperState(queue,number);paperOCRStatus="";paperTaskExpanded=false;showScreen(paperScreen);renderPaperTest();saveProgress();}
    function repeatPaperWrongRound(){if(!canUsePaper()||paperState.stage!=="result"||!paperState.result.wrongCards.length)return;beginPaperRound(paperState.result.wrongCards.map(card=>cardCatalog.get(card.id)),roundNumber+1);}
    function repeatPaperSelection(){if(!canUsePaper()||paperState.stage!=="result"||!studyCards.length)return;difficulty=new Map();captureErrorSelection(studyCards);beginPaperRound(studyCards.slice(),1);}
