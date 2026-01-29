(function () {
  const categorySpecs = [
    { key: null, id: 'keys', name: 'Keys', countsTowardSum: false },
    { key: '0', id: 'people', name: 'People', countsTowardSum: false },
    { key: '1', id: 'poolSpa', name: 'Pool/Spa', countsTowardSum: true },
    { key: '2', id: 'pickleball', name: 'Pickleball Courts', countsTowardSum: true },
    { key: '3', id: 'tennis', name: 'Tennis Courts', countsTowardSum: true },
    { key: '4', id: 'gym', name: 'Gym', countsTowardSum: true },
    { key: '5', id: 'basketball', name: 'Basketball Court', countsTowardSum: true },
    { key: '6', id: 'volleyball', name: 'Volleyball Court', countsTowardSum: true },
    { key: '7', id: 'bbq', name: 'BBQ', countsTowardSum: true },
    { key: '8', id: 'sauna', name: 'Sauna', countsTowardSum: true },
    { key: '9', id: 'park', name: 'Park', countsTowardSum: true },
  ];

  const countersEl = document.getElementById('counters');
  const totalPeopleEl = document.getElementById('totalPeople');
  const totalActivitiesEl = document.getElementById('totalActivities');
  const warningEl = document.getElementById('mismatchWarning');
  const clearAllBtn = document.getElementById('clearAll');

  const state = Object.create(null);
  categorySpecs.forEach((c) => (state[c.id] = 0));

  const idToEls = new Map();

  function createCounterRow(spec) {
    const row = document.createElement('div');
    row.className = 'counter';
    row.dataset.id = spec.id;
    row.dataset.key = spec.key;

    const name = document.createElement('div');
    name.className = 'counter__name';
    name.textContent = spec.name;

    const dec = document.createElement('button');
    dec.className = 'btn btn--small';
    dec.textContent = '−';
    dec.setAttribute('aria-label', `Decrease ${spec.name}`);

    const inc = document.createElement('button');
    inc.className = 'btn btn--small';
    inc.textContent = '+';
    inc.setAttribute('aria-label', `Increase ${spec.name}`);

    const value = document.createElement('div');
    value.className = 'counter__value';
    value.textContent = '0';

    row.appendChild(name);
    row.appendChild(dec);
    row.appendChild(inc);
    row.appendChild(value);

    countersEl.appendChild(row);
    idToEls.set(spec.id, { row, name, dec, inc, value });

    inc.addEventListener('click', () => change(spec.id, +1));
    dec.addEventListener('click', () => change(spec.id, -1));
  }

  categorySpecs.forEach(createCounterRow);

  function recalcTotals() {
    const totalPeople = state.people;
    const activitiesSum = categorySpecs
      .filter((c) => c.countsTowardSum)
      .reduce((sum, c) => sum + (state[c.id] || 0), 0);

    totalPeopleEl.textContent = String(totalPeople);
    totalActivitiesEl.textContent = String(activitiesSum);

    if (totalPeople !== activitiesSum) {
      warningEl.textContent = `# of People should equal the sum of all activity counts.`;
    } else {
      warningEl.textContent = '';
    }
  }

  function renderValue(id) {
    const el = idToEls.get(id);
    if (el) el.value.textContent = String(state[id]);
  }

  function change(id, delta) {
    const next = Math.max(0, (state[id] || 0) + delta);
    state[id] = next;
    renderValue(id);
    recalcTotals();
    saveToLocalStorage();
  }

  function clearAll() {
    for (const key in state) state[key] = 0;
    idToEls.forEach((els, id) => (els.value.textContent = '0'));
    recalcTotals();
    saveToLocalStorage();
  }

    function clearAllForms() {
    // Clear checkboxes
    document.querySelectorAll('.checkbox-item input[type="checkbox"]').forEach(checkbox => {
      checkbox.checked = false;
    });

    // Clear custom activities
    customActivities.length = 0;
    renderCustomActivities();

    // Clear vendor activities
    vendorActivities.length = 0;
    renderVendorActivities();

    // Clear violations
    violations.length = 0;
    renderViolations();

    // Clear issues
    issues.length = 0;
    renderIssues();
    updateIssuesPanelVisibility();

    // Clear form inputs
    document.getElementById('customActivity').value = '';
    document.getElementById('vendorActivity').value = '';
    document.getElementById('violationTime').value = '';
    document.getElementById('violationLastName').value = '';
    document.getElementById('violationAddress').value = '';
    document.getElementById('violationMessage').value = '';
    document.getElementById('issueDescription').value = '';

    // Update email preview
    updateEmailPreview();

    // Clear closing checklist
    clearClosingChecklist();

    // Clear from local storage
    localStorage.removeItem('shiftSummaryData');
  }

  clearAllBtn.addEventListener('click', clearAll);

  // Clear all forms functionality
  document.getElementById('clearAllForms').addEventListener('click', clearAllForms);

  // Focus management for categories and clear button
  const focusState = {
    area: 'categories', // 'categories' | 'clear'
    categoryIndex: 0,
  };

  function updateFocusVisuals() {
    // categories
    categorySpecs.forEach((spec, i) => {
      const els = idToEls.get(spec.id);
      if (!els) return;
      els.row.classList.toggle('is-focused', focusState.area === 'categories' && focusState.categoryIndex === i);
    });
    // clear button
    clearAllBtn.classList.toggle('is-focused', focusState.area === 'clear');
  }

  function setFocusArea(area) {
    focusState.area = area;
    updateFocusVisuals();
  }

  function setFocusedCategoryIndex(i) {
    const clamped = Math.max(0, Math.min(categorySpecs.length - 1, i));
    focusState.categoryIndex = clamped;
    setFocusArea('categories');
  }

  // Arrow navigation between categories and clear button
  window.addEventListener('keydown', (e) => {
    const k = e.key;

    // Arrow navigation between areas
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
      if (focusState.area === 'categories') {
        if (k === 'ArrowUp') setFocusedCategoryIndex(focusState.categoryIndex - 1);
        else if (k === 'ArrowDown') {
          // Check if we're at the last category, then move to Clear All
          if (focusState.categoryIndex === categorySpecs.length - 1) {
            setFocusArea('clear');
          } else {
            setFocusedCategoryIndex(focusState.categoryIndex + 1);
          }
        } else if (k === 'ArrowRight') {
          // Right arrow increases count of focused category
          const spec = categorySpecs[focusState.categoryIndex];
          change(spec.id, +1);
        } else if (k === 'ArrowLeft') {
          // Left arrow decreases count of focused category
          const spec = categorySpecs[focusState.categoryIndex];
          change(spec.id, -1);
        }
      } else if (focusState.area === 'clear') {
        if (k === 'ArrowUp' || k === 'ArrowLeft') {
          setFocusedCategoryIndex(0);
        }
      }
      return;
    }

    // + and - keys adjust focused category
    if (k === '+' || k === '=' || k === 'Add') {
      if (focusState.area === 'categories') {
        const spec = categorySpecs[focusState.categoryIndex];
        change(spec.id, +1);
      }
      return;
    }
    if (k === '-' || k === 'Subtract') {
      if (focusState.area === 'categories') {
        const spec = categorySpecs[focusState.categoryIndex];
        change(spec.id, -1);
      }
      return;
    }

    // Activate clear via keyboard
    if (focusState.area === 'clear' && (k === 'Enter' || k === ' ')) {
      clearAllBtn.click();
      return;
    }
  });

  // Email generation functionality
  const customActivities = [];
  const vendorActivities = [];
  const violations = [];
  const issues = [];

  // Local storage functions
  function saveToLocalStorage() {
    const data = {
      state: state,
      customActivities: customActivities,
      vendorActivities: vendorActivities,
      violations: violations,
      issues: issues
    };
    localStorage.setItem('shiftSummaryData', JSON.stringify(data));
  }

  function loadFromLocalStorage() {
    const savedData = localStorage.getItem('shiftSummaryData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);

        // Restore state
        if (data.state) {
          Object.assign(state, data.state);
          // Update display
          idToEls.forEach((els, id) => {
            els.value.textContent = String(state[id] || 0);
          });
        }

        // Restore arrays
        if (data.customActivities) {
          customActivities.push(...data.customActivities);
        }
        if (data.vendorActivities) {
          vendorActivities.push(...data.vendorActivities);
        }
        if (data.violations) {
          violations.push(...data.violations);
        }
        if (data.issues) {
          issues.push(...data.issues);
        }

        // Render restored data
        renderCustomActivities();
        renderVendorActivities();
        renderViolations();
        renderIssues();
        updateIssuesPanelVisibility();

        // Update totals and preview
        recalcTotals();
        updateEmailPreview();

        console.log('Data restored from local storage');
      } catch (error) {
        console.error('Error loading from local storage:', error);
        localStorage.removeItem('shiftSummaryData');
      }
    }
  }

  // Get today's date in MM/DD/YY format
  function getTodayDate() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const year = String(today.getFullYear()).slice(-2);
    return `${month}/${day}/${year}`;
  }

  // Custom Activities
  document.getElementById('addCustomActivity').addEventListener('click', () => {
    const input = document.getElementById('customActivity');
    const activity = input.value.trim();
    if (activity) {
      customActivities.push(activity);
      input.value = '';
      renderCustomActivities();
      updateEmailPreview();
      saveToLocalStorage();
    }
  });

  document.getElementById('customActivity').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('addCustomActivity').click();
    }
  });

  function renderCustomActivities() {
    const list = document.getElementById('customActivitiesList');
    list.innerHTML = '';
    customActivities.forEach((activity, index) => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <span>${activity}</span>
        <button class="remove-btn" onclick="removeCustomActivity(${index})">Remove</button>
      `;
      list.appendChild(item);
    });
  }

  window.removeCustomActivity = function(index) {
    customActivities.splice(index, 1);
    renderCustomActivities();
    updateEmailPreview();
    saveToLocalStorage();
  };

  // Vendor Activities
  document.getElementById('addVendorActivity').addEventListener('click', () => {
    const input = document.getElementById('vendorActivity');
    const activity = input.value.trim();
    if (activity) {
      vendorActivities.push(activity);
      input.value = '';
      renderVendorActivities();
      updateEmailPreview();
      saveToLocalStorage();
    }
  });

  document.getElementById('vendorActivity').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      document.getElementById('addVendorActivity').click();
    }
  });

  function renderVendorActivities() {
    const list = document.getElementById('vendorActivitiesList');
    list.innerHTML = '';
    vendorActivities.forEach((activity, index) => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <span>${activity}</span>
        <button class="remove-btn" onclick="removeVendorActivity(${index})">Remove</button>
      `;
      list.appendChild(item);
    });
  }

  window.removeVendorActivity = function(index) {
    vendorActivities.splice(index, 1);
    renderVendorActivities();
    updateEmailPreview();
    saveToLocalStorage();
  };

  // Violations
  document.getElementById('addViolation').addEventListener('click', () => {
    const time = document.getElementById('violationTime').value;
    const lastName = document.getElementById('violationLastName').value.trim();
    const address = document.getElementById('violationAddress').value.trim();
    const message = document.getElementById('violationMessage').value.trim();

    if (time && lastName && address && message) {
      const violation = { time, lastName, address, message };
            violations.push(violation);

      // Clear inputs
      document.getElementById('violationTime').value = '';
      document.getElementById('violationLastName').value = '';
      document.getElementById('violationAddress').value = '';
      document.getElementById('violationMessage').value = '';

      renderViolations();
      updateEmailPreview();
      saveToLocalStorage();
    }
  });

  function renderViolations() {
    const list = document.getElementById('violationsList');
    list.innerHTML = '';
    violations.forEach((violation, index) => {
      const item = document.createElement('div');
      item.className = 'violation-item';
      const formattedViolation = `${getTodayDate()} - ${violation.time} - ${violation.lastName} - ${violation.address} - ${violation.message}`;
      item.innerHTML = `
        <span>${formattedViolation}</span>
        <button class="remove-btn" onclick="removeViolation(${index})">Remove</button>
      `;
      list.appendChild(item);
    });
  }

  window.removeViolation = function(index) {
    violations.splice(index, 1);
    renderViolations();
    updateEmailPreview();
    saveToLocalStorage();
  };

      // Issues
  const addIssueBtn = document.getElementById('addIssue');
  const issueDescriptionInput = document.getElementById('issueDescription');
  const violationsIssuesPanel = document.getElementById('issuesPanel');

  console.log('Issues elements found:', { addIssueBtn, issueDescriptionInput, violationsIssuesPanel });

  if (addIssueBtn && issueDescriptionInput) {
    addIssueBtn.addEventListener('click', () => {
      const issue = issueDescriptionInput.value.trim();
      if (issue) {
        issues.push(issue);
        issueDescriptionInput.value = '';
        renderIssues();
        updateEmailPreview();
        updateIssuesPanelVisibility();
        saveToLocalStorage();
      }
    });

    issueDescriptionInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addIssueBtn.click();
      }
    });
  } else {
    console.error('Issues form elements not found!');
  }

  function renderIssues() {
    const list = document.getElementById('issuesList');
    list.innerHTML = '';
    issues.forEach((issue, index) => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <span>${issue}</span>
        <button class="remove-btn" onclick="removeIssue(${index})">Remove</button>
      `;
      list.appendChild(item);
    });
  }

  window.removeIssue = function(index) {
    issues.splice(index, 1);
    renderIssues();
    updateEmailPreview();
    updateIssuesPanelVisibility();
    saveToLocalStorage();
  };

  function updateIssuesPanelVisibility() {
    // Panel is always visible now, no need to update visibility
    console.log('Issues panel visibility updated');
  }

  // Email generation
  function generateEmailContent() {
    const todayDate = getTodayDate();

    // Get selected activities
    const selectedActivities = [];
    document.querySelectorAll('.checkbox-item input[type="checkbox"]:checked').forEach(checkbox => {
      selectedActivities.push(`-${checkbox.value}`);
    });

    // Add custom activities
    customActivities.forEach(activity => {
      selectedActivities.push(`-${activity}`);
    });

    // Generate email content
    let email = `Subject: Shift Summary - ${todayDate}\n\nHi Bridget,\n\nI have information from my shift on ${todayDate}. Please review it and let me know if you have any questions.\n\n`;

    // Activities
    if (selectedActivities.length > 0) {
      email += selectedActivities.join('\n') + '\n\n';
    }

    // Issues section
    if (issues.length > 0) {
      email += 'Issues with Property:\n';
      issues.forEach(issue => {
        email += `**${issue}**\n`;
      });
      email += '\n';
    }

    // Vendor section
    email += 'Vendor:\n';
    if (vendorActivities.length > 0) {
      vendorActivities.forEach(activity => {
        email += `${activity}\n`;
      });
    }
    email += '\n';

    // Violations section
    email += 'Violations:\n';
    if (violations.length > 0) {
      violations.forEach(violation => {
        email += `${todayDate} - ${violation.time} - ${violation.lastName} - ${violation.address} - ${violation.message}\n`;
      });
    }
    email += '\n';

    // Counts section
    email += 'Keys Used: ' + state.keys + '\n';
    email += 'People: ' + state.people + '\n';
    email += 'Pool/Spa: ' + state.poolSpa + '\n';
    email += 'Gym: ' + state.gym + '\n';
    email += 'Park: ' + state.park + '\n';
    email += 'Tennis Courts: ' + state.tennis + '\n';
    email += 'Basketball Courts: ' + state.basketball + '\n';
    email += 'Pickleball Courts: ' + state.pickleball + '\n';
    email += 'BBQ Area: ' + state.bbq + '\n';
    email += 'Volleyball: ' + state.volleyball + '\n';
    email += 'Sauna: ' + state.sauna + '\n';

    return email;
  }

  function updateEmailPreview() {
    const preview = document.getElementById('emailPreview');
    preview.textContent = generateEmailContent();
  }

  // Copy email to clipboard
  document.getElementById('copyEmail').addEventListener('click', async () => {
    const emailContent = generateEmailContent();
    try {
      await navigator.clipboard.writeText(emailContent);
      const btn = document.getElementById('copyEmail');
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
      alert('Failed to copy to clipboard. Please select and copy manually.');
    }
  });

  // Update email preview when counts change
  const originalChange = change;
  change = function(id, delta) {
    originalChange(id, delta);
    updateEmailPreview();
  };

  // Update email preview when activities change
  document.querySelectorAll('.checkbox-item input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
      updateEmailPreview();
      saveToLocalStorage();
    });
  });

    // Time-based theme and checklist button management
  function updateThemeAndChecklist() {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const currentTime = hour + (minute / 60); // Convert to decimal hours

    // Light mode: 7:00 AM (7.0) to 5:30 PM (17.5)
    // Dark mode: 5:31 PM (17.51) to 6:59 AM next day (6.99)
    const isLightMode = currentTime >= 7.0 && currentTime <= 17.5;

    const body = document.body;
    const checklistButton = document.getElementById('checklistToggle');
    const checklistModalTitle = document.getElementById('checklistModalTitle');

    if (isLightMode) {
      body.classList.add('light-mode');
      checklistButton.style.display = 'none';
    } else {
      body.classList.remove('light-mode');
      checklistButton.style.display = 'block';
      checklistButton.textContent = 'Show Closing Checklist';
      checklistModalTitle.textContent = 'Closing Checklist';
    }
  }

    // Modal functionality
  function initializeModal() {
    const checklistButton = document.getElementById('checklistToggle');
    const modal = document.getElementById('checklistModal');
    const closeModal = document.getElementById('closeModal');

    // Open modal
    checklistButton.addEventListener('click', () => {
      modal.style.display = 'flex';
    });

    // Close modal
    closeModal.addEventListener('click', () => {
      modal.style.display = 'none';
    });

    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.style.display = 'none';
      }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') {
        modal.style.display = 'none';
      }
    });
  }

  // Closing checklist functionality
  function initializeClosingChecklist() {
    const closingCheckboxes = document.querySelectorAll('.closing-checkbox');

    closingCheckboxes.forEach((checkbox, index) => {
      checkbox.addEventListener('change', () => {
        saveClosingChecklistToLocalStorage();
      });
    });

    loadClosingChecklistFromLocalStorage();
  }

  function saveClosingChecklistToLocalStorage() {
    const closingCheckboxes = document.querySelectorAll('.closing-checkbox');
    const checklistState = Array.from(closingCheckboxes).map(cb => cb.checked);

    const existingData = JSON.parse(localStorage.getItem('shiftSummaryData') || '{}');
    existingData.closingChecklist = checklistState;
    localStorage.setItem('shiftSummaryData', JSON.stringify(existingData));
  }

  function loadClosingChecklistFromLocalStorage() {
    try {
      const data = JSON.parse(localStorage.getItem('shiftSummaryData') || '{}');
      if (data.closingChecklist && Array.isArray(data.closingChecklist)) {
        const closingCheckboxes = document.querySelectorAll('.closing-checkbox');
        data.closingChecklist.forEach((isChecked, index) => {
          if (closingCheckboxes[index]) {
            closingCheckboxes[index].checked = isChecked;
          }
        });
      }
    } catch (error) {
      console.error('Error loading closing checklist from localStorage:', error);
    }
  }

  function clearClosingChecklist() {
    const closingCheckboxes = document.querySelectorAll('.closing-checkbox');
    closingCheckboxes.forEach(checkbox => {
      checkbox.checked = false;
    });
    saveClosingChecklistToLocalStorage();
  }

  // initial render
  updateThemeAndChecklist();
  recalcTotals();
  updateFocusVisuals();
  updateEmailPreview();
  initializeModal();
  initializeClosingChecklist();

  // Update theme every minute
  setInterval(updateThemeAndChecklist, 60000);

  // Initialize issues panel visibility
  updateIssuesPanelVisibility();

  // Load data from local storage
  loadFromLocalStorage();
})();
