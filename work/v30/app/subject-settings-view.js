function createSubjectSettingsView(catalog){
  const get=id=>document.getElementById(id);
  function button(item,attribute,open){
    const node=document.createElement("button");node.type="button";node.className="module-card available subject-settings-option";node.setAttribute(attribute,item.id);
    if(item.icon){const original=get(item.icon)?.querySelector(".subject-icon");if(original)node.append(original.cloneNode(true));}
    const text=document.createElement("strong");text.textContent=item.title;node.append(text);node.addEventListener("click",()=>open(item.id));return node;
  }
  function subjects(group,open){get("subjectSettingsListTitle").textContent=group.title;get("subjectSettingsList").replaceChildren(...catalog.subjects.filter(item=>item.group===group.id).map(item=>button(item,"data-subject",open)));}
  function options(subject,open){get("subjectSettingsOptionsTitle").textContent=subject.title;get("subjectSettingsOptions").replaceChildren(...catalog.entries.filter(item=>item.subject===subject.id).map(item=>button(item,"data-subject-option",open)));}
  function initialize(){
    const source=get("settingsLearningGroup").querySelector(".settings-category-icon svg");if(source)get("subjectSettingsIcon").append(source.cloneNode(true));
  }
  return Object.freeze({initialize,subjects,options});
}
