    // Explicit self-assessment only; original OCR/text answers are retained as history.
    function createPaperSelfRules(numberRules) {
      function validate(tasks,answers){
        if(!Array.isArray(answers)||answers.some(answer=>!answer||typeof answer.text!=="string"||answer.text.length>2000||typeof answer.selfCorrect!=="boolean"))return false;
        return numberRules.validateReview(tasks,answers.map(answer=>({...answer,text:"",blank:true}))).valid;
      }
      function evaluate(tasks,answers){
        if(!validate(tasks,answers))throw Error("Bitte jede Antwort selbst mit deinem Blatt vergleichen und Richtig oder Falsch wählen.");
        const byNumber=new Map(answers.map(answer=>[answer.number,answer]));
        const rows=tasks.map(task=>({number:task.number,cardId:task.cardId,german:task.german,answer:byNumber.get(task.number).text,expected:task.english,correct:byNumber.get(task.number).selfCorrect,selfChecked:true}));
        const wrongCards=tasks.filter((task,index)=>!rows[index].correct).map(task=>({id:task.cardId,german:task.german,english:task.english}));
        const correct=rows.length-wrongCards.length;
        return {total:rows.length,correct,incorrect:wrongCards.length,percentage:Math.round(correct*100/rows.length),rows,wrongCards,cardIds:wrongCards.map(card=>card.id),selfChecked:true};
      }
      return {validate,evaluate};
    }
