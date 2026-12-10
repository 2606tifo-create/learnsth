    // Local matching only. Callers provide the currently available catalog.
    function createHomeSearchRules() {
      function normalize(value) {
        return String(value || "").toLowerCase().replace(/ß/g,"ss").normalize("NFD")
          .replace(/[\u0300-\u036f]/g,"").replace(/ae/g,"a").replace(/oe/g,"o").replace(/ue/g,"u")
          .replace(/([a-z])([0-9])/g,"$1 $2").replace(/([0-9])([a-z])/g,"$1 $2")
          .replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
      }
      function search(entries, value, limit = 12, allowEmpty = false) {
        const query=normalize(String(value || "").slice(0,128));
        if (!query && !allowEmpty) return {results:[],total:0};
        const words=query ? query.split(" ") : [],seen=new Set(),matches=[];
        const capacity=Math.max(1,Math.min(24,Number.isInteger(limit)?limit:12));
        let total=0;
        (Array.isArray(entries)?entries:[]).forEach(function(entry,index){
          if (!entry || entry.available===false || typeof entry.id!=="string" || typeof entry.title!=="string" || !entry.title || seen.has(entry.id)) return;
          seen.add(entry.id);
          if (!query) {
            total++;
            if (matches.length < capacity) matches.push({entry});
            return;
          }
          const title=normalize(entry.title),subject=normalize(entry.subject),keywords=normalize(entry.keywords);
          const haystack=title+" "+subject+" "+keywords;
          if (!words.every(word=>haystack.includes(word))) return;
          const titleWords=title.split(" ");
          const score=(title===query?1000:title.startsWith(query)?700:title.includes(query)?450:keywords===query?400:0)
            +words.reduce((sum,word)=>sum+(titleWords.some(part=>part.startsWith(word))?80:title.includes(word)?45:keywords.includes(word)?15:5),0);
          total++;
          // Equal scores arrive in original catalog order. Keep only the
          // visible leaders; count every match without retaining all of them.
          if(matches.length===capacity&&score<=matches[matches.length-1].score)return;
          let low=0,high=matches.length;
          while(low<high){const middle=(low+high)>>>1;if(score>matches[middle].score)high=middle;else low=middle+1;}
          matches.splice(low,0,{entry,score,index});
          if(matches.length>capacity)matches.pop();
        });
        return {results:matches.map(match=>match.entry),total};
      }
      return Object.freeze({normalize,search});
    }
