    const schoolSections = createSchoolSectionRules(groups);

    function addText(parent, tag, className, value) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      element.textContent = value;
      parent.appendChild(element);
      return element;
    }

    function renderGradeOptions() {
      [1, 2, 3, 4].forEach(function (grade) {
        const isSelected = selectedGrades.has(grade);
        const existing = gradeGrid.children[grade - 1];
        if (existing) {
          existing.setAttribute("aria-pressed", String(isSelected));
          existing.setAttribute("aria-label", grade + ". Klasse " + (isSelected ? "abwählen" : "auswählen"));
          return;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.className = "grade-option";
        button.setAttribute("aria-pressed", String(isSelected));
        button.setAttribute("aria-label", grade + ". Klasse " + (isSelected ? "abwählen" : "auswählen"));
        addText(button, "span", "grade-number", grade + ".");
        addText(button, "span", "grade-name", "Klasse");
        button.addEventListener("click", function () {
          if (selectedGrades.has(grade)) selectedGrades.delete(grade);
          else selectedGrades.add(grade);
          updateGradeView();
        });
        gradeGrid.appendChild(button);
      });
    }

    function activeGroups() {
      return selectedGrades.size === 0 ? [] : groups.filter(function (group) {
        return selectedGrades.has(group.grade);
      });
    }

    function updateGradeView() {
      renderGradeOptions();
      classEmpty.textContent = "";
      updateNavigation();
      if (selectedGrades.size === 0) {
        updateAnimatedText(selectionTitle, "Klassen", 4);
        selectionContent.hidden = true;
        classEmpty.hidden = true;
        saveProgress();
        return;
      }

      const grades = Array.from(selectedGrades).sort(function (a, b) { return a - b; });
      const active = activeGroups();
      selectedGroups.forEach(function (id) {
        const group = schoolSections.groupFor(id);
        if (!group || !active.includes(group)) selectedGroups.delete(id);
      });
      updateAnimatedText(selectionTitle, "Schulvokabeln", 4);
      selectionContent.hidden = active.length === 0;
      if (active.length) renderOptions();

      const missingGrades = grades.filter(function (grade) {
        return !groups.some(function (group) { return group.grade === grade; });
      });
      classEmpty.hidden = missingGrades.length === 0;
      if (missingGrades.length) {
        const missingNames = missingGrades.map(function (grade) { return grade + "."; });
        const missingText = missingNames.length === 1 ? missingNames[0] + " Klasse" : missingNames.slice(0, -1).join(", ") + " und " + missingNames[missingNames.length - 1] + " Klasse";
        addText(classEmpty, "strong", "", "Für die " + missingText + " sind noch keine Vokabeln eingetragen.");
      }
      saveProgress();
    }

    function needsErrorPractice(card) {
      return learningRules.needsPractice(card, wordProgress);
    }

    function renderOptions() {
      setGrid.textContent = "";
      activeGroups().forEach(function (group) {
        const container = document.createElement("div");
        container.className = "school-unit";
        const label = document.createElement("label");
        label.className = "set-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = group.id;
        checkbox.checked = schoolSections.selected(group, selectedGroups, "A") && schoolSections.selected(group, selectedGroups, "B");
        checkbox.indeterminate = schoolSections.selected(group, selectedGroups) && !checkbox.checked;
        checkbox.setAttribute("aria-label", group.kicker + ": " + group.title);
        const copy = document.createElement("span");
        addText(copy, "span", "set-kicker", group.grade + ". Klasse · " + group.kicker);
        addText(copy, "span", "set-title", group.title);
        label.append(checkbox, copy);
        const partInputs = [];
        function refreshChecks() {
          const a = schoolSections.selected(group, selectedGroups, "A"), b = schoolSections.selected(group, selectedGroups, "B");
          checkbox.checked = a && b; checkbox.indeterminate = (a || b) && !(a && b);
          partInputs.forEach(function (input) { input.checked = schoolSections.selected(group, selectedGroups, input.dataset.section); });
        }
        checkbox.addEventListener("change", function () {
          schoolSections.all(selectedGroups, group, checkbox.checked);
          refreshChecks();
          updateSelection();
          animateTap(label);
        });
        container.appendChild(label);
        if (schoolSections.hasParts(group)) {
          const parts = document.createElement("div");
          parts.className = "school-section-options";
          parts.setAttribute("role", "group");
          parts.setAttribute("aria-label", group.title + ": Abschnitte auswählen");
          ["A", "B"].forEach(function (part) {
            const option = document.createElement("label"); option.className = "practice-option school-section-option";
            const input = document.createElement("input"); input.type = "checkbox"; input.value = group.id + "#" + part;
            input.dataset.section = part; input.setAttribute("data-section", part); input.checked = schoolSections.selected(group, selectedGroups, part);
            input.setAttribute("aria-label", group.kicker.replace("A + B", part) + ": " + group.title);
            option.appendChild(input); addText(option, "span", "", "Teil " + part);
            input.addEventListener("change", function () {
              schoolSections.toggle(selectedGroups, group, part, input.checked); refreshChecks(); updateSelection(); animateTap(option);
            });
            partInputs.push(input); parts.appendChild(option);
          });
          container.appendChild(parts);
        }
        setGrid.appendChild(container);
      });
      updateSelection();
    }

    function selectedWordCount() {
      return activeGroups().reduce(function (total, group) {
        return total + schoolSections.cards(group, selectedGroups).length;
      }, 0);
    }

    function updateSelection() {
      const count = activeGroups().filter(function (group) { return schoolSections.selected(group, selectedGroups); }).length;
      const words = selectedWordCount();
      updateAnimatedText(selectionCount, count + (count === 1 ? " Thema ausgewählt" : " Themen ausgewählt") + " · " + words + (words === 1 ? " Vokabel" : " Vokabeln"));
      updateAnimatedText(startNote, count ? words + " Vokabeln bereit zum Lernen." : "Wähle zuerst ein Thema aus.");
      startButton.disabled = count === 0;
      saveProgress();
    }

