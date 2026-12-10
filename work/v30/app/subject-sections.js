    function initializeSubjectSections() {
      for (const name of ["major", "minor"]) {
        const button=document.getElementById(name+"SubjectsToggle"),list=document.getElementById(name+"SubjectsList");
        const chevron=document.getElementById("dailyGoalSettings").querySelector(".settings-chevron");
        if(chevron)button.querySelector(".section-chevron").replaceChildren(chevron.cloneNode(true));
        button.addEventListener("click",()=>{
          const expanded=button.getAttribute("aria-expanded")!=="true";
          if(expanded){const other=name==="major"?"minor":"major";document.getElementById(other+"SubjectsToggle").setAttribute("aria-expanded","false");document.getElementById(other+"SubjectsList").hidden=true;}
          button.setAttribute("aria-expanded",String(expanded));list.hidden=!expanded;
        });
      }
    }
