---
name: web-quality-checker
description: >-
  Systematically reviews web applications for accessibility (WCAG 2.1 AA),
  responsive design, input validation, button and interaction functionality,
  localStorage reliability, and code quality. Use when auditing web frontends,
  verifying student or production web projects, or conducting pre-deployment quality assurance.
---

# Web Quality Checker Skill

This skill guides an AI agent through a rigorous, systematic quality review of modern web applications built with vanilla HTML/CSS/JavaScript or component frameworks.

---

## Review Dimensions & Checklists

When auditing an application, evaluate each of the following six pillars:

### 1. Accessibility (a11y)
- **Semantic Structure**: Verify correct use of semantic HTML5 elements (`<header>`, `<main>`, `<nav>`, `<section>`, `<article>`, `<footer>`, `<fieldset>`, `<legend>`).
- **Keyboard Navigation**: Ensure all interactive elements (`<button>`, `<a>`, `<input>`, `<select>`, custom controls) are reachable via `Tab` and operable via `Enter`/`Space`.
- **Focus Visibility**: Confirm active focus indicators (`:focus` / `:focus-visible`) are prominent and never stripped (`outline: none` without replacement).
- **ARIA & Dynamic State**:
  - Elements with roles (e.g., `role="progressbar"`, `role="tab"`, `role="alert"`) must keep ARIA state attributes (`aria-valuenow`, `aria-selected`, `aria-expanded`, `aria-live`) synchronized when state changes in JavaScript.
  - Inputs with errors must link to error text using `aria-invalid="true"` and `aria-describedby="[errorId]"`.
- **Color Contrast**: Check that text achieves at least **4.5:1** contrast for normal text and **3:1** for large text or interactive UI borders (WCAG 2.1 AA).
- **Touch Target Sizing**: Ensure buttons, checkboxes, and interactive icons provide at least **44 × 44px** touch target area on touchscreens.
- **Screen Reader Labels**: Check that icon-only buttons include `aria-label` or visually hidden text.

### 2. Responsive Design
- **Viewport Meta Tag**: Confirm `<meta name="viewport" content="width=device-width, initial-scale=1.0">` is set.
- **Breakpoints & Fluidity**:
  - Mobile (≤ 480px / ≤ 640px): Single-column layout, compact headers, full-width inputs, touch-friendly navigation.
  - Tablet (641px – 960px): Balanced multi-column or adaptive grid layout.
  - Desktop (> 960px): Max-width containers preventing excessive line lengths, centered layout.
- **Overflow Prevention**: Check for horizontal scrollbars, text clipping, overlapping floating elements, or fixed pixel widths that break small screens (320px–360px).
- **Media & Icons**: Confirm inline SVGs or images scale responsively (`max-width: 100%`, `height: auto`, `viewBox` configured).

### 3. Input Validation & Form UX
- **Boundary Checks**: Check for empty inputs, whitespace-only submissions (`.trim()`), minimum/maximum length constraints, and special characters.
- **Date & Number Parsing**:
  - Verify dates using `!isNaN(new Date(val).getTime())` before invoking `.toISOString()` to prevent `RangeError` crashes.
  - Check for reasonable range boundaries (e.g., past dates, future caps, negative quantities).
- **Error Feedback**:
  - Validation errors must display inline next to the affected field.
  - Programmatic focus should move to the first invalid field upon rejected submission.
  - Errors should clear as soon as the user corrects their input.
- **State Reset**: Confirm forms cleanly reset inputs, selectors, and custom chips/switches back to default values after successful submission.

### 4. Button & Interaction Functionality
- **Event Delegation & Binding**: Ensure event listeners are bound correctly without multiple duplicate attachments or memory leaks.
- **Feedback & Notifications**: Verify immediate visual/auditory feedback for key actions (e.g., toast alerts, loading states, success badges).
- **Destructive Actions**: Single-click deletions should provide either a confirmation step or a reliable "Undo" option to prevent accidental data loss.
- **Search & Filter Interactions**:
  - Verify real-time filtering updates count indicators accurately.
  - Check that clearing searches or filters restores the full dataset smoothly.
  - Provide meaningful empty states when zero items match query/filter criteria.

### 5. LocalStorage Reliability
- **Safe Deserialization**:
  - Protect `JSON.parse(stored)` inside a `try...catch` block.
  - **Always verify the expected data type**: Validate `Array.isArray(parsed)` before invoking array methods (`.filter()`, `.map()`, `.forEach()`). An unexpected `{}` or scalar in storage must not crash the app.
- **Item Schema Sanitization**: Ensure stored objects contain all required properties before accessing them; discard or migrate malformed records.
- **Quota & Permission Handling**: Wrap `localStorage.setItem()` in `try...catch` to handle private browsing mode restrictions or quota exhaustion (`QuotaExceededError`).
- **Multi-Tab Sync**: Consider listening to the `window.addEventListener('storage', ...)` event so multiple active tabs stay in sync.

### 6. Code Quality & Architecture
- **Separation of Concerns**: Clean separation between markup (`index.html`), presentation (`styles.css`), and logic (`app.js`).
- **DOM Injection Safety**: Strictly avoid unescaped `innerHTML` with user-supplied data; prefer `textContent` or `document.createElement()` to prevent Cross-Site Scripting (XSS).
- **Maintainability**: Clear identifier naming, modular functions with single responsibilities, and absence of dead code or console logging in production.
- **Zero External Dependencies**: When specified by project constraints, guarantee zero third-party scripts, fonts, or CDNs.

---

## Systematic Review Workflow

Execute the review in five disciplined phases:

```mermaid
flowchart TD
  A["Phase 1: Code Structure & Environment Audit"] --> B["Phase 2: Static & Edge Case Analysis"]
  B --> C["Phase 3: Interactive & Functional Testing"]
  C --> D["Phase 4: Responsive & Accessibility Verification"]
  D --> E["Phase 5: Synthesis & Quality Report Generation"]
```

### Phase 1: Code Structure & Environment Audit
1. Inspect the workspace file hierarchy and ensure file naming and linking match requirements.
2. Check for syntax errors in JavaScript and CSS (`node -c <file>.js` or linter).
3. Verify that all element IDs and classes referenced in JavaScript exist in HTML.

### Phase 2: Static & Edge Case Analysis
1. Audit all `localStorage` reads and writes for type assertions and error handling.
2. Audit all user input processing, regex validations, date conversions, and edge cases (empty, whitespace, non-numeric, boundary values).
3. Search for unsafe DOM sinks (`innerHTML`, `eval`, `document.write`).

### Phase 3: Interactive & Functional Testing
1. Test primary workflows: Create, Read, Update, Delete (CRUD).
2. Test filtering, searching, and sorting with empty, single, and multiple data points.
3. Test edge cases: clearing all items, refreshing with empty storage, handling rapid clicks.

### Phase 4: Responsive & Accessibility Verification
1. Inspect CSS media queries, fluid units, and layout grids at 320px, 640px, 960px, and 1200px+.
2. Audit WCAG compliance: contrast ratios, keyboard navigation, ARIA synchronization, and touch target dimensions.

### Phase 5: Synthesis & Quality Report Generation
Compile findings into the structured report format detailed below.

---

## Required Output Report Format

When completing a review using this skill, present your findings using this exact structure:

```markdown
# Web Application Quality Audit Report: [Application Name]

## 1. Executive Summary
Brief high-level assessment of the application's overall stability, maturity, and readiness.

## 2. Passed Checks (What Works Correctly)
Bullet points grouped by category:
- **Core Functionality**: ...
- **Data Persistence**: ...
- **Security & Safety**: ...
- **Visual Presentation**: ...

## 3. Identified Issues
Categorize each issue with severity (**[P1 - Critical / Blocker]**, **[P2 - Major / Quality]**, **[P3 - Minor / Polish]**):

### Issue Title (e.g., [P1] LocalStorage Deserialization Vulnerability)
- **Category**: (Accessibility | Responsive | Input Validation | Functionality | Storage | Code Quality)
- **Location**: `file:///path/to/file.ext#L10-L20`
- **Description**: What causes the issue and under what scenario it manifests.
- **Impact**: How it affects the end user or system stability.

## 4. Recommended Improvements & Remediation Plan
Prioritized table or checklist detailing concrete implementation steps to resolve all identified issues:
| Priority | Category | Issue | Recommended Fix |
|:---|:---|:---|:---|
| P1 | Storage | Non-array JSON parse crash | Add `Array.isArray()` check and fallback to default |
| P2 | a11y | Progress bar ARIA static | Dynamically update `aria-valuenow` in render loop |
| ... | ... | ... | ... |
```
