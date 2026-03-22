import type { EditorBlock, EditorCourse, Section } from "../types";

const BASE_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: var(--course-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  line-height: 1.7; color: #1a1a2e; background: #fff;
}
.course-container { max-width: 800px; margin: 0 auto; padding: 32px 24px; }
.course-header { text-align: center; margin-bottom: 40px; }
.course-header h1 { font-size: 32px; margin-bottom: 8px; color: #111; }
.course-header p { color: #666; font-size: 16px; }
.section-title { font-size: 12px; font-weight: 700; color: var(--accent, #3b82f6); text-transform: uppercase; letter-spacing: 1px; margin: 32px 0 12px; padding-bottom: 8px; border-bottom: 2px solid var(--accent, #3b82f6); }
.lesson-title { font-size: 24px; font-weight: 700; margin: 24px 0 16px; color: #111; }
h2 { font-size: 22px; margin: 24px 0 12px; color: #222; }
h3 { font-size: 18px; margin: 20px 0 10px; color: #333; }
p { margin-bottom: 14px; }
ul, ol { margin: 0 0 14px 24px; }
img { max-width: 100%; height: auto; border-radius: 8px; margin: 16px 0; }
video { max-width: 100%; border-radius: 8px; margin: 16px 0; }
.block { margin-bottom: 28px; }
.statement-block { padding: 24px 28px; border-radius: 12px; margin: 24px 0; font-size: 18px; line-height: 1.6; }
.statement-block.accent { background: color-mix(in srgb, var(--accent, #3b82f6) 10%, white); border-left: 4px solid var(--accent, #3b82f6); }
.statement-block.dark { background: #1a1a2e; color: #fff; }
.statement-block.light { background: #f8f9fb; border: 1px solid #e5e7eb; }
.statement-attr { font-size: 13px; margin-top: 8px; opacity: 0.7; }
.image-text-block { display: flex; gap: 24px; align-items: flex-start; margin: 24px 0; }
.image-text-block.right { flex-direction: row-reverse; }
.image-text-block img { width: 45%; border-radius: 8px; object-fit: cover; }
.image-text-block .content { flex: 1; }
.quote-block { border-left: 4px solid var(--accent, #3b82f6); padding: 16px 24px; margin: 24px 0; background: #f8f9fb; border-radius: 0 8px 8px 0; }
.quote-block .text { font-size: 18px; font-style: italic; color: #333; line-height: 1.6; }
.quote-block .attribution { font-size: 13px; color: #666; margin-top: 8px; }
.list-block ul, .list-block ol { margin: 0 0 0 24px; }
.list-block li { margin-bottom: 6px; }
.divider-line { border: none; border-top: 1px solid #e5e7eb; margin: 32px 0; }
.divider-dots { text-align: center; color: #aaa; font-size: 20px; letter-spacing: 12px; margin: 32px 0; }
.divider-space { height: 48px; }
.accordion { margin: 24px 0; }
.accordion-item { border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 8px; overflow: hidden; }
.accordion-header { padding: 14px 18px; background: #f8f9fb; cursor: pointer; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
.accordion-header:hover { background: #f0f2f5; }
.accordion-body { padding: 14px 18px; display: none; border-top: 1px solid #e5e7eb; }
.accordion-item.open .accordion-body { display: block; }
.tabs-block { margin: 24px 0; }
.tab-headers { display: flex; border-bottom: 2px solid #e5e7eb; margin-bottom: 0; }
.tab-header { padding: 10px 20px; cursor: pointer; font-weight: 600; color: #666; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.15s; }
.tab-header:hover { color: #333; }
.tab-header.active { color: var(--accent, #3b82f6); border-bottom-color: var(--accent, #3b82f6); }
.tab-content { padding: 18px 4px; display: none; }
.tab-content.active { display: block; }
.cta-button { display: inline-block; padding: 12px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; text-decoration: none; transition: all 0.15s; }
.cta-button.primary { background: var(--accent, #3b82f6); color: #fff; }
.cta-button.outline { border: 2px solid var(--accent, #3b82f6); color: var(--accent, #3b82f6); background: transparent; }
.cta-button.ghost { color: var(--accent, #3b82f6); background: transparent; }
.cta-button:hover { opacity: 0.85; transform: translateY(-1px); }
.quiz-block {
  background: #f8f9fb; border: 1px solid #e2e6ed; border-radius: 12px;
  padding: 24px; margin: 24px 0;
}
.quiz-block h3 { margin-top: 0; color: #1a1a2e; }
.quiz-option {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; margin: 6px 0; border: 1px solid #ddd;
  border-radius: 8px; cursor: pointer; transition: all 0.15s; background: #fff;
}
.quiz-option:hover { border-color: #4a9eff; background: #f0f7ff; }
.quiz-option.selected { border-color: #4a9eff; background: #e8f2ff; }
.quiz-option input[type="radio"] { accent-color: #4a9eff; }
.quiz-btn {
  display: inline-block; padding: 10px 28px; margin-top: 14px;
  background: #3b82f6; color: #fff; border: none; border-radius: 8px;
  font-size: 14px; font-weight: 600; cursor: pointer;
}
.quiz-btn:hover { background: #2563eb; }
.quiz-feedback {
  margin-top: 14px; padding: 12px 16px; border-radius: 8px;
  font-weight: 500; display: none;
}
.quiz-feedback.correct { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
.quiz-feedback.incorrect { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
.quiz-feedback.show { display: block; }
.kc-block { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 24px; margin: 24px 0; }
.kc-badge { font-size: 10px; font-weight: 700; color: #065f46; background: #d1fae5; padding: 3px 10px; border-radius: 4px; display: inline-block; margin-bottom: 8px; text-transform: uppercase; }
.nav-bar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 0; margin-top: 32px; border-top: 1px solid #e5e7eb;
}
.nav-btn {
  padding: 10px 24px; border: 1px solid #d1d5db; border-radius: 8px;
  background: #fff; color: #374151; font-size: 14px; font-weight: 500;
  cursor: pointer; transition: all 0.15s;
}
.nav-btn:hover { background: #f9fafb; border-color: #9ca3af; }
.nav-btn.primary { background: #3b82f6; color: #fff; border-color: #3b82f6; }
.nav-btn.primary:hover { background: #2563eb; }
.nav-btn:disabled { opacity: 0.4; cursor: default; }
.progress-bar { height: 4px; background: #e5e7eb; border-radius: 2px; margin-bottom: 24px; }
.progress-fill { height: 100%; background: var(--accent, #3b82f6); border-radius: 2px; transition: width 0.3s; }
.caption { font-size: 13px; color: #666; text-align: center; margin-top: 6px; }
`;

function renderBlock(block: EditorBlock, index: number): string {
  switch (block.type) {
    case "text":
      return `<div class="block" id="block-${index}">${block.html}</div>`;
    case "heading":
      return `<div class="block" id="block-${index}"><h${block.level}>${escapeHtml(block.text)}</h${block.level}></div>`;
    case "statement":
      return `<div class="block statement-block ${block.style}" id="block-${index}">
        <div>${escapeHtml(block.text)}</div>
        ${block.attribution ? `<div class="statement-attr">— ${escapeHtml(block.attribution)}</div>` : ""}
      </div>`;
    case "image":
      return `<div class="block" id="block-${index}">
        <img src="${block.src}" alt="${escapeHtml(block.alt)}" />
        ${block.caption ? `<div class="caption">${escapeHtml(block.caption)}</div>` : ""}
      </div>`;
    case "image-text":
      return `<div class="block image-text-block ${block.imagePosition === 'right' ? 'right' : ''}" id="block-${index}">
        <img src="${block.imageSrc}" alt="${escapeHtml(block.imageAlt)}" />
        <div class="content">${block.html}</div>
      </div>`;
    case "video":
      return `<div class="block" id="block-${index}">
        ${block.src.includes("youtube") || block.src.includes("vimeo")
          ? `<iframe src="${block.src}" width="100%" height="400" frameborder="0" allowfullscreen></iframe>`
          : `<video controls><source src="${block.src}" /></video>`}
        ${block.caption ? `<div class="caption">${escapeHtml(block.caption)}</div>` : ""}
      </div>`;
    case "quote":
      return `<div class="block quote-block" id="block-${index}">
        <div class="text">${escapeHtml(block.text)}</div>
        ${block.attribution ? `<div class="attribution">— ${escapeHtml(block.attribution)}</div>` : ""}
      </div>`;
    case "list":
      const tag = block.style === "numbered" ? "ol" : "ul";
      return `<div class="block list-block" id="block-${index}">
        <${tag}>${block.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>
      </div>`;
    case "divider":
      if (block.style === "line") return `<hr class="divider-line" />`;
      if (block.style === "dots") return `<div class="divider-dots">···</div>`;
      return `<div class="divider-space"></div>`;
    case "accordion":
      return `<div class="block accordion" id="block-${index}">
        ${block.items.map((item, i) => `
          <div class="accordion-item" id="acc-${index}-${i}">
            <div class="accordion-header" onclick="toggleAccordion('acc-${index}-${i}')">${escapeHtml(item.title)} <span>▾</span></div>
            <div class="accordion-body">${escapeHtml(item.content)}</div>
          </div>`).join("")}
      </div>`;
    case "tabs":
      return `<div class="block tabs-block" id="block-${index}">
        <div class="tab-headers">
          ${block.items.map((item, i) => `<div class="tab-header ${i === 0 ? 'active' : ''}" onclick="switchTab('block-${index}', ${i})">${escapeHtml(item.title)}</div>`).join("")}
        </div>
        ${block.items.map((item, i) => `<div class="tab-content ${i === 0 ? 'active' : ''}" id="tab-${index}-${i}">${escapeHtml(item.content)}</div>`).join("")}
      </div>`;
    case "button":
      return `<div class="block" id="block-${index}" style="text-align:center;">
        <a href="${escapeHtml(block.url)}" class="cta-button ${block.style}" target="_blank">${escapeHtml(block.text)}</a>
      </div>`;
    case "quiz-mc":
      return `<div class="block quiz-block" id="block-${index}" data-quiz="mc" data-correct="${escapeHtml(block.correctOptionId)}" data-graded="true">
        <h3>${escapeHtml(block.question)}</h3>
        <div class="quiz-options">
          ${block.options.map(opt =>
            `<label class="quiz-option" data-id="${opt.id}">
              <input type="radio" name="quiz-${index}" value="${opt.id}" />
              <span>${escapeHtml(opt.text)}</span>
            </label>`).join("\n")}
        </div>
        <button class="quiz-btn" onclick="checkQuiz(${index})">Check Answer</button>
        <div class="quiz-feedback correct" id="fb-correct-${index}">${block.feedback || "Correct!"}</div>
        <div class="quiz-feedback incorrect" id="fb-incorrect-${index}">Incorrect. Try again.</div>
      </div>`;
    case "quiz-tf":
      return `<div class="block quiz-block" id="block-${index}" data-quiz="tf" data-correct="${block.correctAnswer}" data-graded="true">
        <h3>${escapeHtml(block.statement)}</h3>
        <div class="quiz-options">
          <label class="quiz-option"><input type="radio" name="quiz-${index}" value="true" /><span>True</span></label>
          <label class="quiz-option"><input type="radio" name="quiz-${index}" value="false" /><span>False</span></label>
        </div>
        <button class="quiz-btn" onclick="checkQuiz(${index})">Check Answer</button>
        <div class="quiz-feedback correct" id="fb-correct-${index}">${block.feedback || "Correct!"}</div>
        <div class="quiz-feedback incorrect" id="fb-incorrect-${index}">Incorrect.</div>
      </div>`;
    case "knowledge-check":
      return `<div class="block kc-block" id="block-${index}" data-quiz="mc" data-correct="${escapeHtml(block.correctOptionId)}" data-graded="false">
        <span class="kc-badge">Knowledge Check</span>
        <h3>${escapeHtml(block.question)}</h3>
        <div class="quiz-options">
          ${block.options.map(opt =>
            `<label class="quiz-option" data-id="${opt.id}">
              <input type="radio" name="quiz-${index}" value="${opt.id}" />
              <span>${escapeHtml(opt.text)}</span>
            </label>`).join("\n")}
        </div>
        <button class="quiz-btn" onclick="checkQuiz(${index})">Check</button>
        <div class="quiz-feedback correct" id="fb-correct-${index}">${block.explanation || "That's right!"}</div>
        <div class="quiz-feedback incorrect" id="fb-incorrect-${index}">${block.explanation || "Not quite."}</div>
      </div>`;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderSection(section: Section, _sectionIdx: number, blockOffset: { val: number }): string {
  let html = `<div class="section-title">${escapeHtml(section.title)}</div>\n`;
  for (const lesson of section.lessons) {
    html += `<div class="lesson-title">${escapeHtml(lesson.title)}</div>\n`;
    for (const block of lesson.blocks) {
      html += renderBlock(block, blockOffset.val) + "\n";
      blockOffset.val++;
    }
  }
  return html;
}

export function generateCourseHTML(course: EditorCourse): string {
  const blockOffset = { val: 0 };
  const allBlocks = course.sections.flatMap(s => s.lessons.flatMap(l => l.blocks));
  const totalGradedQuizzes = allBlocks.filter(
    b => (b.type === "quiz-mc" || b.type === "quiz-tf")
  ).length;

  const sectionsHtml = course.sections.map((s, i) => renderSection(s, i, blockOffset)).join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(course.settings.title)}</title>
  <style>
    :root { --accent: ${course.theme.accentColor || '#3b82f6'}; --course-font: ${course.theme.fontFamily || 'Inter'}, sans-serif; }
    ${BASE_CSS}
  </style>
</head>
<body>
  <script src="scormapi.js"></script>
  <script>
    var totalQuizzes = ${totalGradedQuizzes};
    var quizResults = {};
    var passingScore = ${course.settings.passingScore};

    if (typeof ScormAPI !== 'undefined') {
      ScormAPI.initialize();
      ScormAPI.setStatus("incomplete");
    }

    function checkQuiz(index) {
      var block = document.getElementById("block-" + index);
      if (!block) return;
      var selected = block.querySelector("input[type=radio]:checked");
      if (!selected) return;
      var quizType = block.getAttribute("data-quiz");
      var correct = block.getAttribute("data-correct");
      var isGraded = block.getAttribute("data-graded") === "true";
      var isCorrect = selected.value === correct;

      if (isGraded) quizResults[index] = isCorrect;

      var fbCorrect = document.getElementById("fb-correct-" + index);
      var fbIncorrect = document.getElementById("fb-incorrect-" + index);
      if (fbCorrect) fbCorrect.className = "quiz-feedback correct" + (isCorrect ? " show" : "");
      if (fbIncorrect) fbIncorrect.className = "quiz-feedback incorrect" + (!isCorrect ? " show" : "");

      var options = block.querySelectorAll(".quiz-option");
      options.forEach(function(opt) { opt.classList.remove("selected"); });
      selected.closest(".quiz-option").classList.add("selected");

      var answered = Object.keys(quizResults).length;
      if (answered === totalQuizzes && totalQuizzes > 0) {
        var correctCount = 0;
        for (var k in quizResults) { if (quizResults[k]) correctCount++; }
        var score = Math.round((correctCount / totalQuizzes) * 100);
        if (typeof ScormAPI !== 'undefined') {
          ScormAPI.setScore(score);
          ScormAPI.setStatus(score >= passingScore ? "passed" : "failed");
        }
      }
    }

    function toggleAccordion(id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle("open");
    }

    function switchTab(blockId, idx) {
      var block = document.getElementById(blockId);
      if (!block) return;
      block.querySelectorAll(".tab-header").forEach(function(h, i) {
        h.classList.toggle("active", i === idx);
      });
      block.querySelectorAll(".tab-content").forEach(function(c, i) {
        c.classList.toggle("active", i === idx);
      });
    }

    window.addEventListener("beforeunload", function() {
      if (typeof ScormAPI !== 'undefined') ScormAPI.finish();
    });
  </script>

  <div class="course-container">
    <div class="course-header">
      <h1>${escapeHtml(course.settings.title)}</h1>
      ${course.settings.description ? `<p>${escapeHtml(course.settings.description)}</p>` : ""}
    </div>

    ${sectionsHtml}
  </div>

  <script>
    if (totalQuizzes === 0 && typeof ScormAPI !== 'undefined') {
      ScormAPI.setStatus("completed");
    }
  </script>
</body>
</html>`;
}
