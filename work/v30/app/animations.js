    const progressMotionValues = new WeakMap();
    function animateProgress(fill) {
      if (!fill) return;
      const percent = parseFloat(fill.style.width);
      if (!Number.isFinite(percent)) return;
      // Clip the unfilled rail at the exact visual boundary, including Undo.
      if (fill.parentElement) fill.parentElement.style.setProperty("--progress-end", Math.max(0, Math.min(100, percent)) + "%");
      // Quantize decoration only: daily-goal time still keeps its exact value.
      const value = Math.round(percent);
      if (!Number.isFinite(value) || progressMotionValues.get(fill) === value) return;
      progressMotionValues.set(fill, value);
      if (value <= 0) {
        const previous = contentAnimations.get(fill);
        if (previous) previous.cancel();
        return;
      }
      playMotion(fill, [{ maskPosition: "0px 50%" }, { maskPosition: "-24px 50%" }], 480);
    }
    function playMotion(element, keyframes, duration = 240) {
      if (!element) return;
      const previous = contentAnimations.get(element);
      if (previous) previous.cancel();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof element.animate !== "function") return;
      let animation;
      try {
        animation = window.LearnMotion ? window.LearnMotion.run(element, keyframes, duration) : element.animate(keyframes, { duration: duration, easing: "cubic-bezier(.2, .9, .2, 1)" });
      } catch (_) {
        animation = element.animate(keyframes, { duration: duration, easing: "cubic-bezier(.2, .9, .2, 1)" });
      }
      contentAnimations.set(element, animation);
      return animation;
    }

    function usesPhoneMotion() {
      return window.matchMedia("(max-width: 599px), (pointer: coarse) and (max-width: 999px) and (max-height: 479px)").matches;
    }

    function animateContent(element, distance = 4) {
      if (usesPhoneMotion()) {
        playMotion(element, [{ opacity: .35 }, { opacity: 1 }], 260);
        return;
      }
      playMotion(element, [
        { opacity: 0, transform: "translateY(" + distance + "px)" },
        { opacity: 1, transform: "translateY(0)" }
      ]);
    }

    function animateTap(element) {
      // Keep wide controls inside their layout bounds throughout the feedback.
      playMotion(element, [
        { filter: "brightness(.96)" },
        { filter: "brightness(1)" }
      ], 180);
    }

    function endPressFeedback(event) {
      if (!activePress || (event && event.pointerId !== activePress.pointerId)) return;
      activePress.element.removeAttribute("data-pressed");
      activePress = null;
    }

    function beginPressFeedback(event) {
      if (!event.isPrimary || event.button !== 0) return;
      const control = event.target.closest("button, .set-option, .practice-option, .study-order-option, .math-toggle, .paper-answer-confirm, summary");
      if (!control || control.disabled) return;
      endPressFeedback();
      activePress = { element: control, pointerId: event.pointerId };
      control.setAttribute("data-pressed", "");
    }

    // These controls can be viewport-fixed at different breakpoints.
    const viewportActions = [
      ".task-start", ".task-next", ".start-row", ".selection-actions", ".grammar-start-row",
      ".paper-task-actions", ".paper-self-choices", ".grammar-paper-actions", ".grammar-paper-self-actions",
      "#homeResumeCard", "#musicCorrectCount", "#musicFinishButton"
    ].join(",");

    function animateScreen(screen, direction = 1) {
      contentAnimations.get(screen)?.cancel();
      contentAnimations.delete(screen);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const phone = usesPhoneMotion();
      const zoomed = document.body.classList.contains("home-zoomed") || document.body.classList.contains("math-zoomed");
      const settings = settingsView.isPage(screen) || screen.classList.contains("subject-settings-screen");
      const distance = settings ? (phone ? 62 : 36) : (phone ? 100 : 52);
      const duration = settings ? (phone ? 200 : 165) : (phone ? 245 : 210);
      const fade = [{ opacity: .76 }, { opacity: 1 }];
      if (zoomed) {
        playMotion(screen, fade, duration);
        return;
      }

      const slide = [
        { opacity: .76, transform: "translate3d(" + direction * distance + "px,0,0)" },
        { opacity: 1, transform: "translate3d(0,0,0)" }
      ];
      if (!screen.querySelector(viewportActions)) {
        playMotion(screen, slide, duration);
        return;
      }

      // A transform would re-anchor a fixed descendant. Move the neighboring
      // content together, with the original screen retaining cancellation ownership.
      const content = Array.from(screen.children).filter(element => !element.hidden &&
        element.closest(viewportActions) !== element && !element.querySelector(viewportActions));
      if (!content.length) {
        playMotion(screen, fade, duration);
        return;
      }

      const motions = content.map(element => playMotion(element, slide, duration)).filter(Boolean);
      contentAnimations.set(screen, { cancel() { motions.forEach(motion => motion.cancel()); } });
    }

    function animateTyping(event) {
      if (event.isComposing || typedAnswer.readOnly || !typedAnswer.value) return;
      const now = performance.now();
      if (now - lastTypingMotionAt < 160) return;
      lastTypingMotionAt = now;
      playMotion(typedAnswer, [
        { boxShadow: "inset 0 0 0 1px rgba(var(--accent-rgb), .24)" },
        { boxShadow: "inset 0 0 0 1px rgba(var(--accent-rgb), 0)" }
      ], 300);
    }

    function animateCard() {
      const phone = usesPhoneMotion();
      playMotion(document.querySelector("#quizScreen .study-card"), [
        { opacity: phone ? .5 : .85 },
        { opacity: 1 }
      ], phone ? 260 : 240);
    }

    function updateAnimatedText(element, text, distance = 0) {
      if (element.textContent === text) return;
      element.textContent = text;
      animateContent(element, distance);
    }

    function animateRating(wasCorrect) {
      const card = document.querySelector("#quizScreen .study-card");
      playMotion(card, [
        { opacity: .85 },
        { opacity: 1 }
      ], 200);
    }

