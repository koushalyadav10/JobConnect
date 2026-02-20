/**
 * ============================================================
 * JobConnect – Smart Job & Opportunity Platform
 * ============================================================
 * DSA Data Structures Used:
 *   1. Arrays & Objects    – Store users, jobs, applications
 *   2. HashMap (Map)       – O(1) user lookup by email
 *   3. Set                 – Prevent duplicate job applications
 *   4. Queue (Array-based) – Email notification system (FIFO)
 *   5. Sorting Algorithm   – Rank jobs by match score
 *   6. Searching Algorithm – Binary search on sorted results,
 *                            linear search with filters
 * ============================================================
 */

// ==================== DATA STORES ====================

/**
 * DSA: Array of Objects – stores all registered users.
 * Each user object contains profile data and an application Set.
 */
let users = [];

/**
 * DSA: HashMap (Map) – O(1) lookup of users by email.
 * Avoids O(n) linear scan when checking login credentials
 * or looking up user profiles.
 */
const userMap = new Map();

/**
 * DSA: Array of Objects – stores all job postings.
 */
let jobs = [];

/**
 * DSA: Queue (Array used as FIFO queue) – email notifications.
 * enqueue() pushes to end, dequeue() shifts from front.
 * Simulates an email delivery system.
 */
const emailQueue = [];

/** Currently logged-in user (reference into users array) */
let currentUser = null;

// ==================== SEED DATA ====================

function seedData() {
  const seedJobs = [
    {
      id: 'j1', title: 'Frontend Developer', company: 'TechCorp',
      skills: ['JavaScript', 'React', 'CSS', 'HTML'],
      location: 'Mumbai', experience: 2, salaryMin: 8, salaryMax: 15,
      description: 'Build modern web interfaces using React and JavaScript. Work with a talented team on cutting-edge products.',
      postedBy: 'admin', postedAt: Date.now() - 86400000
    },
    {
      id: 'j2', title: 'Backend Engineer', company: 'DataSoft',
      skills: ['Node.js', 'Python', 'MongoDB', 'REST API'],
      location: 'Bangalore', experience: 3, salaryMin: 12, salaryMax: 22,
      description: 'Design and build scalable backend services. Experience with microservices architecture preferred.',
      postedBy: 'admin', postedAt: Date.now() - 172800000
    },
    {
      id: 'j3', title: 'Full Stack Developer', company: 'InnovateTech',
      skills: ['JavaScript', 'React', 'Node.js', 'SQL'],
      location: 'Hyderabad', experience: 2, salaryMin: 10, salaryMax: 18,
      description: 'End-to-end development of web applications. Strong problem-solving skills required.',
      postedBy: 'admin', postedAt: Date.now() - 259200000
    },
    {
      id: 'j4', title: 'Data Scientist', company: 'AnalyticsPro',
      skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'],
      location: 'Pune', experience: 3, salaryMin: 15, salaryMax: 28,
      description: 'Apply ML models to solve real business problems. Research and deploy production-ready models.',
      postedBy: 'admin', postedAt: Date.now() - 345600000
    },
    {
      id: 'j5', title: 'DevOps Engineer', company: 'CloudNine',
      skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
      location: 'Mumbai', experience: 4, salaryMin: 14, salaryMax: 25,
      description: 'Manage cloud infrastructure and deployment pipelines. Automate everything.',
      postedBy: 'admin', postedAt: Date.now() - 432000000
    },
    {
      id: 'j6', title: 'UI/UX Designer', company: 'DesignHub',
      skills: ['Figma', 'CSS', 'HTML', 'User Research'],
      location: 'Delhi', experience: 1, salaryMin: 6, salaryMax: 12,
      description: 'Create beautiful and intuitive user interfaces. Conduct user research and usability testing.',
      postedBy: 'admin', postedAt: Date.now() - 518400000
    },
    {
      id: 'j7', title: 'Mobile Developer', company: 'AppWorks',
      skills: ['React Native', 'JavaScript', 'iOS', 'Android'],
      location: 'Bangalore', experience: 2, salaryMin: 10, salaryMax: 20,
      description: 'Build cross-platform mobile applications using React Native.',
      postedBy: 'admin', postedAt: Date.now() - 604800000
    },
    {
      id: 'j8', title: 'Junior Web Developer', company: 'StartupXYZ',
      skills: ['HTML', 'CSS', 'JavaScript'],
      location: 'Remote', experience: 0, salaryMin: 3, salaryMax: 6,
      description: 'Great opportunity for freshers. Learn and grow with a fast-paced startup.',
      postedBy: 'admin', postedAt: Date.now() - 691200000
    },
    {
      id: 'j9', title: 'Senior Python Developer', company: 'PyTech',
      skills: ['Python', 'Django', 'REST API', 'PostgreSQL'],
      location: 'Chennai', experience: 5, salaryMin: 18, salaryMax: 30,
      description: 'Lead Python development team. Architect scalable backend solutions.',
      postedBy: 'admin', postedAt: Date.now() - 777600000
    },
    {
      id: 'j10', title: 'QA Engineer', company: 'QualitySoft',
      skills: ['Selenium', 'JavaScript', 'Manual Testing', 'Automation'],
      location: 'Noida', experience: 2, salaryMin: 6, salaryMax: 12,
      description: 'Ensure software quality through automated and manual testing.',
      postedBy: 'admin', postedAt: Date.now() - 864000000
    }
  ];

  // Only seed if no jobs exist in storage
  if (jobs.length === 0) {
    jobs = seedJobs;
    saveData();
  }
}

// ==================== PERSISTENCE (localStorage) ====================

function saveData() {
  // Convert Sets to Arrays for JSON serialization
  const usersForStorage = users.map(u => ({
    ...u,
    appliedJobs: Array.from(u.appliedJobs)
  }));
  localStorage.setItem('jc_users', JSON.stringify(usersForStorage));
  localStorage.setItem('jc_jobs', JSON.stringify(jobs));
  localStorage.setItem('jc_emails', JSON.stringify(emailQueue));
  if (currentUser) {
    localStorage.setItem('jc_currentUser', currentUser.email);
  }
}

function loadData() {
  try {
    const storedUsers = JSON.parse(localStorage.getItem('jc_users') || '[]');
    users = storedUsers.map(u => ({
      ...u,
      /**
       * DSA: Set – each user's applied jobs are stored in a Set.
       * Provides O(1) has() check to prevent duplicate applications.
       */
      appliedJobs: new Set(u.appliedJobs || [])
    }));

    // Rebuild the HashMap from the loaded users array
    userMap.clear();
    users.forEach(u => userMap.set(u.email, u));

    jobs = JSON.parse(localStorage.getItem('jc_jobs') || '[]');

    const storedEmails = JSON.parse(localStorage.getItem('jc_emails') || '[]');
    emailQueue.length = 0;
    storedEmails.forEach(e => emailQueue.push(e));

    const currentEmail = localStorage.getItem('jc_currentUser');
    if (currentEmail) {
      /** DSA: HashMap O(1) lookup to restore current session */
      currentUser = userMap.get(currentEmail) || null;
    }
  } catch (e) {
    console.error('Error loading data:', e);
  }
}

// ==================== INITIALIZATION ====================

function initApp() {
  loadData();
  seedData();

  // Mobile nav toggle
  const toggle = document.getElementById('mobileToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      document.querySelector('.nav-links').classList.toggle('open');
    });
  }

  updateAuthUI();
  renderEmailPanel();
}

// ==================== AUTH UI ====================

function updateAuthUI() {
  const authLinks = document.getElementById('authLinks');
  const userMenu = document.getElementById('userMenu');
  const navUserName = document.getElementById('navUserName');

  if (currentUser) {
    if (authLinks) authLinks.classList.add('hidden');
    if (userMenu) {
      userMenu.classList.remove('hidden');
      if (navUserName) navUserName.textContent = currentUser.name;
    }
  } else {
    if (authLinks) authLinks.classList.remove('hidden');
    if (userMenu) userMenu.classList.add('hidden');
  }
}

// ==================== AUTH: SIGNUP & LOGIN ====================

function showSignup() {
  document.getElementById('loginCard').classList.add('hidden');
  document.getElementById('signupCard').classList.remove('hidden');
}

function showLogin() {
  document.getElementById('signupCard').classList.add('hidden');
  document.getElementById('loginCard').classList.remove('hidden');
}

/**
 * Validates email format using regex.
 * DSA: Pattern matching / string searching.
 */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function handleSignup(e) {
  e.preventDefault();
  const errorEl = document.getElementById('signupError');
  errorEl.classList.add('hidden');

  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim().toLowerCase();
  const password = document.getElementById('signupPassword').value;
  const skills = document.getElementById('signupSkills').value.split(',').map(s => s.trim()).filter(Boolean);
  const education = document.getElementById('signupEducation').value.trim();
  const location = document.getElementById('signupLocation').value.trim();
  const experience = parseInt(document.getElementById('signupExperience').value) || 0;

  // Validation
  if (!validateEmail(email)) {
    errorEl.textContent = 'Please enter a valid email address.';
    errorEl.classList.remove('hidden');
    return;
  }
  if (password.length < 6) {
    errorEl.textContent = 'Password must be at least 6 characters.';
    errorEl.classList.remove('hidden');
    return;
  }

  /**
   * DSA: HashMap O(1) lookup – check if email already registered.
   * Without a Map, this would require O(n) scan of users array.
   */
  if (userMap.has(email)) {
    errorEl.textContent = 'An account with this email already exists.';
    errorEl.classList.remove('hidden');
    return;
  }

  const newUser = {
    id: 'u' + Date.now(),
    name, email, password, skills, education, location, experience,
    /** DSA: Set – initialized empty, prevents duplicate applications */
    appliedJobs: new Set(),
    createdAt: Date.now()
  };

  /** DSA: Array push – O(1) amortized insertion */
  users.push(newUser);
  /** DSA: HashMap set – O(1) insertion for fast lookup */
  userMap.set(email, newUser);

  currentUser = newUser;
  saveData();

  // Simulate welcome email
  enqueueEmail({
    to: email,
    subject: 'Welcome to JobConnect!',
    body: `Hi ${name}, your account has been created successfully. Start exploring jobs that match your skills!`
  });

  // Check for matching jobs and notify
  const matches = getMatchedJobs(newUser);
  if (matches.length > 0) {
    enqueueEmail({
      to: email,
      subject: `${matches.length} Jobs Match Your Profile!`,
      body: `We found ${matches.length} jobs matching your skills: ${matches.slice(0, 3).map(m => m.job.title).join(', ')}${matches.length > 3 ? '...' : ''}`
    });
  }

  showToast('Account created successfully!', 'success');
  setTimeout(() => window.location.href = 'dashboard.html', 800);
}

function handleLogin(e) {
  e.preventDefault();
  const errorEl = document.getElementById('loginError');
  errorEl.classList.add('hidden');

  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;

  if (!validateEmail(email)) {
    errorEl.textContent = 'Please enter a valid email address.';
    errorEl.classList.remove('hidden');
    return;
  }

  /**
   * DSA: HashMap O(1) lookup – find user by email instantly.
   * Compared to O(n) linear search through users array.
   */
  const user = userMap.get(email);

  if (!user || user.password !== password) {
    errorEl.textContent = 'Invalid email or password.';
    errorEl.classList.remove('hidden');
    return;
  }

  currentUser = user;
  saveData();
  showToast('Login successful!', 'success');
  setTimeout(() => window.location.href = 'dashboard.html', 800);
}

function logout() {
  currentUser = null;
  localStorage.removeItem('jc_currentUser');
  window.location.href = 'index.html';
}

// ==================== JOB MATCHING (CORE DSA LOGIC) ====================

/**
 * DSA: Sorting Algorithm – Custom comparator sort.
 * Computes a match score for each job based on:
 *   - Skill match percentage (weighted 60%)
 *   - Location match (weighted 25%)
 *   - Experience fit (weighted 15%)
 * Then sorts using Array.sort() (TimSort – O(n log n))
 * to rank jobs from best match to worst.
 */
function getMatchedJobs(user) {
  if (!user) return [];

  const userSkills = new Set(user.skills.map(s => s.toLowerCase()));

  const scored = jobs.map(job => {
    const jobSkills = job.skills.map(s => s.toLowerCase());

    // --- Skill match (0-60 points) ---
    // DSA: Set has() – O(1) per lookup for skill matching
    let matchedSkillCount = 0;
    jobSkills.forEach(skill => {
      if (userSkills.has(skill)) matchedSkillCount++;
    });
    const skillScore = jobSkills.length > 0
      ? (matchedSkillCount / jobSkills.length) * 60
      : 0;

    // --- Location match (0-25 points) ---
    const locationScore =
      job.location.toLowerCase() === user.location.toLowerCase() ? 25 :
      job.location.toLowerCase() === 'remote' ? 20 : 0;

    // --- Experience fit (0-15 points) ---
    const expDiff = Math.abs(user.experience - job.experience);
    const experienceScore = expDiff === 0 ? 15 : expDiff <= 1 ? 12 : expDiff <= 2 ? 8 : expDiff <= 3 ? 4 : 0;

    const totalScore = skillScore + locationScore + experienceScore;

    return { job, score: totalScore, skillPercent: jobSkills.length > 0 ? Math.round((matchedSkillCount / jobSkills.length) * 100) : 0 };
  });

  /**
   * DSA: Sorting – Array.sort() uses TimSort O(n log n).
   * Sort descending by match score so best matches appear first.
   */
  scored.sort((a, b) => b.score - a.score);

  // Return only jobs with meaningful match (score > 10)
  return scored.filter(s => s.score > 10);
}

// ==================== SEARCH & FILTER (DSA: Searching) ====================

/**
 * DSA: Linear Search – scans jobs array, checking each job's
 * title and skills against the query string.
 * For small datasets this is efficient. For larger datasets,
 * we could build an inverted index (HashMap of keywords -> job IDs).
 */
function searchJobs(query) {
  if (!query) return jobs;
  const q = query.toLowerCase();
  return jobs.filter(job =>
    job.title.toLowerCase().includes(q) ||
    job.skills.some(s => s.toLowerCase().includes(q)) ||
    job.company.toLowerCase().includes(q)
  );
}

/**
 * DSA: Filtering with multiple predicates – each filter
 * narrows the result set progressively.
 */
function filterJobs(jobList, filters) {
  return jobList.filter(job => {
    // Location filter
    if (filters.location && job.location.toLowerCase() !== filters.location.toLowerCase()) {
      return false;
    }

    // Experience filter
    if (filters.experience) {
      const [min, max] = filters.experience === '5+'
        ? [5, Infinity]
        : filters.experience.split('-').map(Number);
      if (job.experience < min || job.experience > max) return false;
    }

    // Salary filter
    if (filters.salary) {
      const [min, max] = filters.salary === '20+'
        ? [20, Infinity]
        : filters.salary.split('-').map(Number);
      if (job.salaryMax < min || job.salaryMin > max) return false;
    }

    return true;
  });
}

/**
 * DSA: Binary Search – Once jobs are sorted by salary,
 * we can binary search to find jobs within a salary range.
 * Demonstrates O(log n) search on sorted data.
 */
function binarySearchBySalary(sortedJobs, targetMin) {
  let low = 0, high = sortedJobs.length - 1;
  let result = -1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedJobs[mid].salaryMin >= targetMin) {
      result = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }
  return result;
}

// ==================== EMAIL QUEUE (DSA: Queue – FIFO) ====================

/**
 * DSA: Queue enqueue – pushes to the end of the array.
 * Simulates sending an email by adding it to the queue.
 */
function enqueueEmail(email) {
  emailQueue.push({
    ...email,
    id: 'e' + Date.now() + Math.random().toString(36).slice(2, 6),
    timestamp: Date.now(),
    delivered: false
  });

  // Simulate processing: dequeue and mark as delivered
  processEmailQueue();
  saveData();
  renderEmailPanel();
}

/**
 * DSA: Queue dequeue – processes from the front (FIFO order).
 * shift() removes the first element, simulating email delivery.
 * We mark as delivered and keep in queue for display.
 */
function processEmailQueue() {
  for (let i = 0; i < emailQueue.length; i++) {
    if (!emailQueue[i].delivered) {
      emailQueue[i].delivered = true;
      emailQueue[i].deliveredAt = Date.now();
    }
  }
}

// ==================== APPLY FOR JOB ====================

/**
 * DSA: Set.has() – O(1) check for duplicate applications.
 * Set.add() – O(1) insertion to track applied job.
 */
function applyForJob(jobId) {
  if (!currentUser) {
    showToast('Please login to apply for jobs.', 'error');
    setTimeout(() => window.location.href = 'login.html', 800);
    return;
  }

  // DSA: Set.has() – O(1) duplicate check
  if (currentUser.appliedJobs.has(jobId)) {
    showToast('You have already applied for this job.', 'error');
    return;
  }

  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  // DSA: Set.add() – O(1) insertion
  currentUser.appliedJobs.add(jobId);
  saveData();

  // Simulate application confirmation email
  enqueueEmail({
    to: currentUser.email,
    subject: `Application Submitted: ${job.title}`,
    body: `Hi ${currentUser.name}, you have successfully applied for ${job.title} at ${job.company}. Good luck!`
  });

  showToast(`Applied for ${job.title}!`, 'success');
  closeModal();

  // Re-render views
  renderAllJobs();
  renderRecommendedJobs();
}

// ==================== RENDERING: JOB CARDS ====================

function createJobCard(job, matchInfo) {
  const card = document.createElement('div');
  card.className = 'job-card';
  card.onclick = () => openJobModal(job.id);

  const hasApplied = currentUser && currentUser.appliedJobs.has(job.id);

  // Determine which skills match (if user logged in)
  const userSkills = currentUser ? new Set(currentUser.skills.map(s => s.toLowerCase())) : new Set();

  card.innerHTML = `
    <div class="job-card-header">
      <div>
        <h3>${escapeHtml(job.title)}</h3>
        <span class="job-company">${escapeHtml(job.company)}</span>
      </div>
      ${matchInfo ? `<span class="match-badge">${matchInfo.skillPercent}% Match</span>` : ''}
    </div>
    <div class="job-meta">
      <span>&#128205; ${escapeHtml(job.location)}</span>
      <span>&#128188; ${job.experience}+ yrs</span>
      <span>&#128176; ${job.salaryMin} - ${job.salaryMax} LPA</span>
    </div>
    <div class="skill-tags">
      ${job.skills.map(s =>
        `<span class="skill-tag${userSkills.has(s.toLowerCase()) ? ' match' : ''}">${escapeHtml(s)}</span>`
      ).join('')}
    </div>
    <div class="job-card-actions" onclick="event.stopPropagation()">
      ${hasApplied
        ? '<span class="applied-badge">Applied</span>'
        : `<button class="btn btn-primary btn-sm" onclick="applyForJob('${job.id}')">Apply Now</button>`
      }
      <button class="btn btn-outline btn-sm" onclick="openJobModal('${job.id}')">View Details</button>
    </div>
  `;
  return card;
}

// ==================== RENDERING: ALL JOBS (index.html) ====================

let currentSearchQuery = '';

function renderAllJobs() {
  const container = document.getElementById('allJobs');
  const titleEl = document.getElementById('jobsTitle');
  const noResults = document.getElementById('noResults');
  if (!container) return;

  const filters = {
    location: document.getElementById('filterLocation')?.value || '',
    experience: document.getElementById('filterExperience')?.value || '',
    salary: document.getElementById('filterSalary')?.value || ''
  };

  let result = searchJobs(currentSearchQuery);
  result = filterJobs(result, filters);

  container.innerHTML = '';

  if (result.length === 0) {
    if (noResults) noResults.classList.remove('hidden');
    return;
  }

  if (noResults) noResults.classList.add('hidden');

  if (titleEl) {
    titleEl.textContent = currentSearchQuery ? `Search Results for "${currentSearchQuery}"` : 'All Jobs';
  }

  // Get match info if user is logged in
  const matchMap = new Map();
  if (currentUser) {
    getMatchedJobs(currentUser).forEach(m => matchMap.set(m.job.id, m));
  }

  result.forEach(job => {
    container.appendChild(createJobCard(job, matchMap.get(job.id)));
  });
}

function handleSearch(query) {
  currentSearchQuery = query.trim();
  renderAllJobs();
}

function applyFilters() {
  renderAllJobs();
}

function clearFilters() {
  const loc = document.getElementById('filterLocation');
  const exp = document.getElementById('filterExperience');
  const sal = document.getElementById('filterSalary');
  if (loc) loc.value = '';
  if (exp) exp.value = '';
  if (sal) sal.value = '';
  renderAllJobs();
}

function populateLocationFilter() {
  const select = document.getElementById('filterLocation');
  if (!select) return;

  /** DSA: Set – collect unique locations, avoiding duplicates */
  const locations = new Set(jobs.map(j => j.location));
  locations.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = loc;
    opt.textContent = loc;
    select.appendChild(opt);
  });
}

// ==================== RENDERING: RECOMMENDED JOBS ====================

function renderRecommendedJobs() {
  const section = document.getElementById('recommendedSection');
  const container = document.getElementById('recommendedJobs');
  if (!section || !container) return;

  if (!currentUser) {
    section.classList.add('hidden');
    return;
  }

  const matches = getMatchedJobs(currentUser);
  if (matches.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  container.innerHTML = '';

  matches.slice(0, 6).forEach(m => {
    container.appendChild(createJobCard(m.job, m));
  });
}

// ==================== RENDERING: DASHBOARD ====================

function renderDashboard() {
  const prompt = document.getElementById('loginPrompt');
  const content = document.getElementById('dashboardContent');

  if (!currentUser) {
    if (prompt) prompt.classList.remove('hidden');
    if (content) content.classList.add('hidden');
    return;
  }

  if (prompt) prompt.classList.add('hidden');
  if (content) content.classList.remove('hidden');

  // Profile
  const avatar = document.getElementById('profileAvatar');
  if (avatar) avatar.textContent = currentUser.name.charAt(0).toUpperCase();
  setText('profileName', currentUser.name);
  setText('profileEmail', currentUser.email);
  setText('profileEducation', currentUser.education);
  setText('profileLocation', currentUser.location);
  setText('profileExperience', currentUser.experience + ' years');

  const skillsEl = document.getElementById('profileSkills');
  if (skillsEl) {
    skillsEl.innerHTML = currentUser.skills.map(s =>
      `<span class="skill-tag">${escapeHtml(s)}</span>`
    ).join('');
  }

  // Stats
  const matches = getMatchedJobs(currentUser);
  const userEmails = emailQueue.filter(e => e.to === currentUser.email);
  setText('statApplied', currentUser.appliedJobs.size);
  setText('statRecommended', matches.length);
  setText('statEmails', userEmails.length);

  // Recommended jobs
  const recContainer = document.getElementById('dashRecommended');
  if (recContainer) {
    recContainer.innerHTML = '';
    if (matches.length === 0) {
      recContainer.innerHTML = '<p class="empty-state">No recommended jobs yet. Update your skills!</p>';
    } else {
      matches.slice(0, 4).forEach(m => {
        recContainer.appendChild(createJobCard(m.job, m));
      });
    }
  }

  // Applied jobs
  const appliedContainer = document.getElementById('dashApplied');
  if (appliedContainer) {
    appliedContainer.innerHTML = '';
    if (currentUser.appliedJobs.size === 0) {
      appliedContainer.innerHTML = '<p class="empty-state">You haven\'t applied to any jobs yet.</p>';
    } else {
      /** DSA: Set iteration + Array find – lookup each applied job */
      currentUser.appliedJobs.forEach(jobId => {
        const job = jobs.find(j => j.id === jobId);
        if (job) {
          const card = createJobCard(job, null);
          appliedContainer.appendChild(card);
        }
      });
    }
  }

  updateAuthUI();
}

// ==================== RENDERING: ADMIN ====================

function handlePostJob(e) {
  e.preventDefault();

  const newJob = {
    id: 'j' + Date.now(),
    title: document.getElementById('jobTitle').value.trim(),
    company: document.getElementById('jobCompany').value.trim(),
    skills: document.getElementById('jobSkills').value.split(',').map(s => s.trim()).filter(Boolean),
    location: document.getElementById('jobLocation').value.trim(),
    experience: parseInt(document.getElementById('jobExperience').value) || 0,
    salaryMin: parseInt(document.getElementById('jobSalaryMin').value) || 0,
    salaryMax: parseInt(document.getElementById('jobSalaryMax').value) || 0,
    description: document.getElementById('jobDescription').value.trim(),
    postedBy: currentUser ? currentUser.email : 'admin',
    postedAt: Date.now()
  };

  /** DSA: Array unshift – O(n) insertion at beginning so newest jobs appear first */
  jobs.unshift(newJob);
  saveData();

  // Notify matching users
  users.forEach(user => {
    const userSkills = new Set(user.skills.map(s => s.toLowerCase()));
    const matchCount = newJob.skills.filter(s => userSkills.has(s.toLowerCase())).length;
    if (matchCount > 0) {
      enqueueEmail({
        to: user.email,
        subject: `New Job Match: ${newJob.title}`,
        body: `Hi ${user.name}, a new job "${newJob.title}" at ${newJob.company} matches ${matchCount} of your skills!`
      });
    }
  });

  showToast('Job posted successfully!', 'success');
  document.getElementById('postJobForm').reset();
  renderAdminJobs();
}

function renderAdminJobs() {
  const container = document.getElementById('adminJobList');
  if (!container) return;

  if (jobs.length === 0) {
    container.innerHTML = '<p class="empty-state">No jobs posted yet.</p>';
    return;
  }

  container.innerHTML = '';
  jobs.forEach(job => {
    const applicants = users.filter(u => u.appliedJobs.has(job.id));
    const item = document.createElement('div');
    item.className = 'admin-job-item';
    item.innerHTML = `
      <h4>${escapeHtml(job.title)}</h4>
      <span class="job-company">${escapeHtml(job.company)}</span>
      <div class="job-meta">
        <span>&#128205; ${escapeHtml(job.location)}</span>
        <span>&#128188; ${job.experience}+ yrs</span>
        <span>&#128176; ${job.salaryMin}-${job.salaryMax} LPA</span>
        <span>&#128101; ${applicants.length} applicant${applicants.length !== 1 ? 's' : ''}</span>
      </div>
      <div class="skill-tags">
        ${job.skills.map(s => `<span class="skill-tag">${escapeHtml(s)}</span>`).join('')}
      </div>
      <div class="admin-job-actions">
        <button class="btn btn-outline btn-sm" onclick="viewApplicants('${job.id}')">View Applicants</button>
        <button class="btn btn-danger btn-sm" onclick="deleteJob('${job.id}')">Delete</button>
      </div>
    `;
    container.appendChild(item);
  });

  updateAuthUI();
}

function deleteJob(jobId) {
  /** DSA: Array filter – creates new array without the deleted job, O(n) */
  jobs = jobs.filter(j => j.id !== jobId);
  saveData();
  renderAdminJobs();
  showToast('Job deleted.', 'info');
}

function viewApplicants(jobId) {
  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  const modal = document.getElementById('applicantsModal');
  const title = document.getElementById('applicantsTitle');
  const list = document.getElementById('applicantsList');

  title.textContent = `Applicants for ${job.title}`;

  const applicants = users.filter(u => u.appliedJobs.has(jobId));

  if (applicants.length === 0) {
    list.innerHTML = '<p class="empty-state">No applicants yet.</p>';
  } else {
    list.innerHTML = applicants.map(a => `
      <div class="applicant-item">
        <div class="applicant-info">
          <h4>${escapeHtml(a.name)}</h4>
          <p>${escapeHtml(a.email)} &middot; ${a.experience} yrs &middot; ${escapeHtml(a.location)}</p>
          <div class="skill-tags" style="margin-top:6px">
            ${a.skills.map(s => `<span class="skill-tag">${escapeHtml(s)}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');
  }

  modal.classList.remove('hidden');
}

function closeApplicantsModal() {
  document.getElementById('applicantsModal').classList.add('hidden');
}

// ==================== JOB DETAIL MODAL ====================

function openJobModal(jobId) {
  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  const modal = document.getElementById('jobModal');
  const body = document.getElementById('modalBody');
  const hasApplied = currentUser && currentUser.appliedJobs.has(jobId);

  const userSkills = currentUser ? new Set(currentUser.skills.map(s => s.toLowerCase())) : new Set();

  body.innerHTML = `
    <h2>${escapeHtml(job.title)}</h2>
    <span class="job-company" style="font-size:1.05rem">${escapeHtml(job.company)}</span>
    <div class="job-meta" style="margin:16px 0">
      <span>&#128205; ${escapeHtml(job.location)}</span>
      <span>&#128188; ${job.experience}+ years experience</span>
      <span>&#128176; ${job.salaryMin} - ${job.salaryMax} LPA</span>
    </div>
    <h4 style="margin-bottom:8px">Required Skills</h4>
    <div class="skill-tags" style="margin-bottom:20px">
      ${job.skills.map(s =>
        `<span class="skill-tag${userSkills.has(s.toLowerCase()) ? ' match' : ''}">${escapeHtml(s)}</span>`
      ).join('')}
    </div>
    ${job.description ? `<h4 style="margin-bottom:8px">Description</h4><p style="color:var(--text-secondary);line-height:1.7;margin-bottom:20px">${escapeHtml(job.description)}</p>` : ''}
    <div style="margin-top:20px">
      ${hasApplied
        ? '<span class="applied-badge" style="font-size:1rem;padding:10px 24px">Already Applied</span>'
        : `<button class="btn btn-primary" onclick="applyForJob('${job.id}')">Apply Now</button>`
      }
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeModal() {
  const modal = document.getElementById('jobModal');
  if (modal) modal.classList.add('hidden');
}

// Close modals on background click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.add('hidden');
  }
});

// ==================== EMAIL PANEL RENDERING ====================

function renderEmailPanel() {
  const badge = document.getElementById('emailBadge');
  const list = document.getElementById('emailList');
  if (!list) return;

  const displayEmails = currentUser
    ? emailQueue.filter(e => e.to === currentUser.email)
    : emailQueue;

  if (badge) badge.textContent = displayEmails.length;

  if (displayEmails.length === 0) {
    list.innerHTML = '<p class="empty-state">No notifications yet.</p>';
    return;
  }

  // Show newest first
  list.innerHTML = [...displayEmails].reverse().map(e => `
    <div class="email-item">
      <div class="email-subject">${escapeHtml(e.subject)}</div>
      <div class="email-body">${escapeHtml(e.body)}</div>
      <div class="email-time">${new Date(e.timestamp).toLocaleString()}</div>
    </div>
  `).join('');
}

function toggleEmailPanel() {
  const body = document.getElementById('emailPanelBody');
  if (body) body.classList.toggle('hidden');
}

// ==================== UTILITY FUNCTIONS ====================

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
