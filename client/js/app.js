// ================= CONFIGURATION =================
const API_URL = window.location.origin.includes('localhost') ? 'http://localhost:5000/api' : '/api';
let authToken = localStorage.getItem('token') || '';
let currentUser = JSON.parse(localStorage.getItem('user') || '{}');
let currentChatId = null;

// ================= HELPERS =================
function showLoading(show = true) {
    document.getElementById('loading-overlay').classList.toggle('hidden', !show);
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 5000);
}

async function apiCall(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        ...options
    };
    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Request failed');
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ================= AUTH =================
function toggleAuth() {
    document.getElementById('login-box').classList.toggle('hidden');
    document.getElementById('signup-box').classList.toggle('hidden');
}

async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showError('login-error', 'Please fill in all fields');
        return;
    }
    
    document.getElementById('login-btn-text').innerHTML = '<div class="spinner"></div>';
    
    try {
        const data = await apiCall('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        
        authToken = data.token;
        currentUser = data.user;
        localStorage.setItem('token', authToken);
        localStorage.setItem('user', JSON.stringify(currentUser));
        
        initializeApp();
    } catch (error) {
        showError('login-error', error.message || 'Login failed');
    } finally {
        document.getElementById('login-btn-text').textContent = 'Log In';
    }
}

async function handleSignup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    if (!name || !email || !password) {
        showError('signup-error', 'Please fill in all fields');
        return;
    }
    if (password.length < 6) {
        showError('signup-error', 'Password must be at least 6 characters');
        return;
    }
    
    document.getElementById('signup-btn-text').innerHTML = '<div class="spinner"></div>';
    
    try {
        const data = await apiCall('/auth/register', {
            method: 'POST',
            body: { name, email, password }
        });
        
        authToken = data.token;
        currentUser = data.user;
        localStorage.setItem('token', authToken);
        localStorage.setItem('user', JSON.stringify(currentUser));
        
        initializeApp();
    } catch (error) {
        showError('signup-error', error.message || 'Registration failed');
    } finally {
        document.getElementById('signup-btn-text').textContent = 'Sign Up';
    }
}

function logout() {
    authToken = '';
    currentUser = {};
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    document.getElementById('app-container').classList.add('hidden');
    document.getElementById('auth-container').classList.remove('hidden');
    document.getElementById('login-box').classList.remove('hidden');
    document.getElementById('signup-box').classList.add('hidden');
}

// ================= NAVIGATION =================
function navigateTo(viewName) {
    ['dashboard', 'chat', 'mock', 'resume'].forEach(v => {
        document.getElementById('view-' + v).classList.add('hidden');
    });
    ['chat', 'mock', 'resume'].forEach(h => {
        document.getElementById('history-' + h).classList.add('hidden');
    });
    
    const title = document.getElementById('page-title');
    const subtitle = document.getElementById('page-subtitle');
    const backBtn = document.getElementById('back-btn');
    const sidebar = document.getElementById('app-sidebar');
    
    if (viewName === 'dashboard') {
        title.innerText = 'Dashboard';
        subtitle.classList.remove('hidden');
        document.getElementById('view-dashboard').classList.remove('hidden');
        backBtn.classList.add('hidden');
        sidebar.classList.add('hidden');
        refreshDashboard();
    } else {
        subtitle.classList.add('hidden');
        backBtn.classList.remove('hidden');
        sidebar.classList.remove('hidden');
        document.getElementById('view-' + viewName).classList.remove('hidden');
        document.getElementById('history-' + viewName).classList.remove('hidden');
        
        if(viewName === 'chat') {
            title.innerText = 'Placement Chatbot';
            loadChatHistory();
        }
        if(viewName === 'mock') {
            title.innerText = 'Mock Interview Test';
            showMockConfig();
        }
        if(viewName === 'resume') {
            title.innerText = 'Resume Readiness';
            showResumeConfig();
        }

        
    }
}

function initializeApp() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    
    document.querySelectorAll('.user-name-display').forEach(el => {
        el.innerText = currentUser.name || currentUser.email?.split('@')[0] || 'User';
    });
    
    navigateTo('dashboard');
}

// ================= DASHBOARD =================
let performanceChart = null;

async function refreshDashboard() {
    try {
        const stats = await apiCall('/dashboard/stats');
        
        // Update readiness score
        document.getElementById('readiness-score').textContent = stats.readinessScore + '%';
        document.getElementById('readiness-circle').style.background = 
            `conic-gradient(var(--purple-main) ${stats.readinessScore}%, #E5E7EB 0deg)`;
        
        let label = 'Start Now!';
        let title = 'Welcome! Let\'s get you placement ready.';
        let desc = 'Use the chatbot, take mock tests, and analyze your resume to improve your score.';
        
        if (stats.readinessScore > 80) {
            label = 'Excellent!';
            title = '🔥 You are placement ready!';
            desc = 'Strong profile! Start applying to your dream companies.';
        } else if (stats.readinessScore > 60) {
            label = 'Good Progress';
            title = '👍 You are on the right track!';
            desc = 'Keep practicing to reach 90%+ and boost your placement chances.';
        } else if (stats.readinessScore > 0) {
            label = 'Keep Going';
            title = '💪 Good start!';
            desc = 'Consistency is key. Take more tests and chat with the AI.';
        }
        
        document.getElementById('readiness-label').textContent = label;
        document.getElementById('readiness-title').textContent = title;
        document.getElementById('readiness-desc').textContent = desc;
        
        // Update breakdown bars
        document.getElementById('bar-chat').style.width = stats.scoreBreakdown.chatbot + '%';
        document.getElementById('text-chat').textContent = stats.scoreBreakdown.chatbot + '%';
        document.getElementById('bar-mock').style.width = stats.scoreBreakdown.mockTests + '%';
        document.getElementById('text-mock').textContent = stats.scoreBreakdown.mockTests + '%';
        document.getElementById('bar-resume').style.width = stats.scoreBreakdown.resume + '%';
        document.getElementById('text-resume').textContent = stats.scoreBreakdown.resume + '%';
        
        // Update stats
        document.getElementById('stat-mock-count').textContent = stats.totalMockTests;
        document.getElementById('stat-chat-count').textContent = stats.chatCount;
        document.getElementById('stat-resume-score').textContent = stats.latestResumeScore + '%';
        document.getElementById('stat-days').textContent = stats.daysOfPrep;
        
        document.getElementById('badge-chat').textContent = stats.chatCount + ' conversations';
        document.getElementById('badge-mock').textContent = stats.totalMockTests + ' tests completed';
        document.getElementById('badge-resume').textContent = stats.latestResumeScore > 0 ? 'Last: ' + stats.latestResumeScore + '%' : 'Not analyzed';
        
        // Recent activity
        const activityList = document.getElementById('recent-activity-list');
        if (stats.recentActivity && stats.recentActivity.length > 0) {
            activityList.innerHTML = stats.recentActivity.map(act => {
                const icons = { chat: '💬', mock: '📋', resume: '📄' };
                const colors = { chat: 'var(--purple-light)', mock: 'var(--blue-light)', resume: 'var(--green-light)' };
                const textColors = { chat: 'var(--purple-main)', mock: 'var(--blue-main)', resume: 'var(--green-main)' };
                const date = new Date(act.date).toLocaleDateString();
                return `
                    <div class="list-item">
                        <div class="list-icon" style="background: ${colors[act.type]}; color: ${textColors[act.type]};">${icons[act.type]}</div>
                        <div class="list-content"><h4>${act.title}</h4></div>
                        <div style="font-size: 0.75em; color: var(--text-muted);">${date}</div>
                    </div>
                `;
            }).join('');
        } else {
            activityList.innerHTML = '<p style="color: var(--text-muted); font-size: 0.9em; padding: 10px 0;">No activity yet. Start using the tools!</p>';
        }
        
        // Chart
        updatePerformanceChart(stats.mockPerformance);
        
        // AI Suggestions
        const suggBox = document.getElementById('aiSuggestions');
        if (stats.suggestions && stats.suggestions.length > 0) {
            suggBox.innerHTML = '<h3>🧠 AI Suggestions</h3>' + 
                stats.suggestions.map(s => `<div style="margin:10px 0; font-size: 0.9em;">✔ ${s}</div>`).join('');
        }
        
    } catch (error) {
        console.error('Dashboard error:', error);
    }
}

function updatePerformanceChart(data) {
    const ctx = document.getElementById('mockChart');
    if (!ctx) return;
    
    if (performanceChart) performanceChart.destroy();
    
    performanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.test),
            datasets: [{
                label: 'Mock Performance',
                data: data.map(d => d.score),
                borderColor: '#5C38ED',
                backgroundColor: 'rgba(92,56,237,0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#5C38ED'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { color: '#f0f0f0' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// ================= CHATBOT =================
async function loadChatHistory() {
    try {
        const chats = await apiCall('/chat/history');
        const list = document.getElementById('chat-history-list');
        
        if (chats.length === 0) {
            list.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85em; padding: 10px;">No previous chats</p>';
            return;
        }
        
        list.innerHTML = chats.map(chat => `
            <div class="nav-item" onclick="loadChat('${chat._id}')">
                <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${chat.title}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Chat history error:', error);
    }
}

async function loadChat(chatId) {
    currentChatId = chatId;
    try {
        const chat = await apiCall(`/chat/${chatId}`);
        const container = document.getElementById('chat-messages');
        container.innerHTML = chat.messages.map(msg => {
            if (msg.role === 'user') {
                return `<div class="msg-user-container"><div class="msg-bubble msg-user">${escapeHtml(msg.content)}</div></div>`;
            } else {
                return `<div class="msg-bot-container"><div style="width: 35px; height: 35px; background: var(--purple-main); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center;">🤖</div><div class="msg-bubble msg-bot">${formatMessage(msg.content)}</div></div>`;
            }
        }).join('');
        container.scrollTop = container.scrollHeight;
    } catch (error) {
        console.error('Load chat error:', error);
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    
    input.value = '';
    const container = document.getElementById('chat-messages');
    
    // Append user message immediately
    container.innerHTML += `<div class="msg-user-container"><div class="msg-bubble msg-user">${escapeHtml(message)}</div></div>`;
    container.scrollTop = container.scrollHeight;
    
    document.getElementById('chat-send-btn').disabled = true;
    document.getElementById('chat-send-btn').innerHTML = '<div class="spinner"></div>';
    
    try {
        const data = await apiCall('/chat/message', {
            method: 'POST',
            body: { chatId: currentChatId, message }
        });
        
        currentChatId = data.chat._id;
        
        container.innerHTML += `
            <div class="msg-bot-container">
                <div style="width: 35px; height: 35px; background: var(--purple-main); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center;">🤖</div>
                <div class="msg-bubble msg-bot">${formatMessage(data.response)}</div>
            </div>
        `;
        container.scrollTop = container.scrollHeight;
        loadChatHistory();
    } catch (error) {
        container.innerHTML += `
            <div class="msg-bot-container">
                <div style="width: 35px; height: 35px; background: var(--red-main); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center;">⚠️</div>
                <div class="msg-bubble msg-bot" style="border-color: var(--red-main);">Sorry, I couldn't process that. Please try again.</div>
            </div>
        `;
    } finally {
        document.getElementById('chat-send-btn').disabled = false;
        document.getElementById('chat-send-btn').textContent = 'Send';
    }
}

function startNewChat() {
    currentChatId = null;
    document.getElementById('chat-messages').innerHTML = `
        <div class="msg-bot-container">
            <div style="width: 35px; height: 35px; background: var(--purple-main); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center;">🤖</div>
            <div class="msg-bubble msg-bot">Hello! I'm your Placement Prep AI assistant. Ask me anything about DSA, System Design, HR rounds, or technical interviews!</div>
        </div>
    `;
}

function clearCurrentChat() {
    if (currentChatId) {
        apiCall(`/chat/${currentChatId}`, { method: 'DELETE' }).then(() => {
            startNewChat();
            loadChatHistory();
        }).catch(console.error);
    } else {
        startNewChat();
    }
}

// ================= MOCK TEST =================
let mockQuestions = [];
let mockCurrentQ = 0;
let mockSelectedAnswer = null;
let mockScore = 0;
let mockTimerInterval;
let mockStartTime;
let mockConfig = {};

function showMockConfig() {
    document.getElementById('mock-config').classList.remove('hidden');
    document.getElementById('mock-active').classList.add('hidden');
    document.getElementById('mock-result').classList.add('hidden');
    document.getElementById('mock-history-section').style.display = 'none';
}

async function startMockTest() {
    const domain = document.getElementById('mock-domain').value;
    const field = document.getElementById('mock-field').value;
    const company = document.getElementById('mock-company').value;
    
    if (!domain || !field) {
        alert('Please select Domain and Field');
        return;
    }
    
    mockConfig = { domain, field, company };
    document.getElementById('mock-start-text').innerHTML = '<div class="spinner"></div> Generating...';
    
    try {
        const data = await apiCall('/mocktest/generate', {
            method: 'POST',
            body: { domain, field, company }
        });
        
        mockQuestions = data.questions;
        mockCurrentQ = 0;
        mockScore = 0;
        mockStartTime = Date.now();
        
        document.getElementById('mock-config').classList.add('hidden');
        document.getElementById('mock-active').classList.remove('hidden');
        document.getElementById('mock-result').classList.add('hidden');
        
        startMockTimer(10, 0);
        showMockQuestion();
    } catch (error) {
        alert('Failed to generate test: ' + error.message);
    } finally {
        document.getElementById('mock-start-text').textContent = 'Generate Test';
    }
}

function startMockTimer(minutes, seconds) {
    clearInterval(mockTimerInterval);
    const display = document.getElementById('mock-timer');
    
    mockTimerInterval = setInterval(() => {
        if (seconds === 0) {
            if (minutes === 0) {
                clearInterval(mockTimerInterval);
                submitMockTest();
                return;
            }
            minutes--;
            seconds = 59;
        } else {
            seconds--;
        }
        const m = minutes < 10 ? '0' + minutes : minutes;
        const s = seconds < 10 ? '0' + seconds : seconds;
        display.textContent = `⏱ ${m}:${s}`;
    }, 1000);
}

function showMockQuestion() {
    const q = mockQuestions[mockCurrentQ];
    document.getElementById('mock-progress-text').textContent = `Question ${mockCurrentQ + 1} of ${mockQuestions.length}`;
    document.getElementById('mock-progress-bar').style.width = ((mockCurrentQ + 1) / mockQuestions.length * 100) + '%';
    document.getElementById('mock-question').textContent = q.question;
    document.getElementById('mock-total-q').textContent = mockQuestions.length;
    document.getElementById('mock-total-marks').textContent = mockQuestions.length * 2;
    
    mockSelectedAnswer = q.userAnswer !== undefined && q.userAnswer !== null ? q.userAnswer : null;
    
    const optionsHtml = q.options.map((opt, i) => `
        <label class="option-box ${mockSelectedAnswer === i ? 'selected' : ''}" onclick="selectMockAnswer(${i})">
            <input type="radio" name="mock-q" ${mockSelectedAnswer === i ? 'checked' : ''}>
            <span>${opt}</span>
        </label>
    `).join('');
    document.getElementById('mock-options').innerHTML = optionsHtml;
    
    // Update grid
    const grid = document.getElementById('mock-grid');
    grid.innerHTML = mockQuestions.map((_, i) => {
        let cls = 'num-pending';
        if (i < mockCurrentQ) cls = 'num-answered';
        else if (i === mockCurrentQ) cls = 'num-current';
        return `<div class="num-box ${cls}" onclick="jumpToQuestion(${i})">${i + 1}</div>`;
    }).join('');
    
    document.getElementById('mock-next-btn').textContent = 
        mockCurrentQ === mockQuestions.length - 1 ? 'Submit Test' : 'Next Question';
}

function selectMockAnswer(index) {
    mockSelectedAnswer = index;
    mockQuestions[mockCurrentQ].userAnswer = index;
    showMockQuestion();
}

function jumpToQuestion(index) {
    mockCurrentQ = index;
    showMockQuestion();
}

function skipQuestion() {
    mockCurrentQ++;
    if (mockCurrentQ >= mockQuestions.length) {
        submitMockTest();
    } else {
        showMockQuestion();
    }
}

function nextMockQuestion() {
    if (mockSelectedAnswer === null) {
        if (!confirm('You haven\'t selected an answer. Skip this question?')) return;
    }
    
    mockQuestions[mockCurrentQ].userAnswer = mockSelectedAnswer;
    mockCurrentQ++;
    mockSelectedAnswer = null;
    
    if (mockCurrentQ >= mockQuestions.length) {
        submitMockTest();
    } else {
        showMockQuestion();
    }
}

async function submitMockTest() {
    clearInterval(mockTimerInterval);
    const timeTaken = Math.floor((Date.now() - mockStartTime) / 1000);
    
    let score = 0;
    mockQuestions.forEach(q => {
        q.isCorrect = q.userAnswer === q.correctAnswer;
        if (q.isCorrect) score++;
    });
    
    const percentage = Math.round((score / mockQuestions.length) * 100);
    
    document.getElementById('mock-active').classList.add('hidden');
    document.getElementById('mock-result').classList.remove('hidden');
    document.getElementById('mock-result-score').textContent = percentage + '%';
    document.getElementById('mock-result-correct').textContent = score;
    document.getElementById('mock-result-total').textContent = mockQuestions.length;
    document.getElementById('mock-result-time').textContent = formatTime(timeTaken);
    
    let msg = 'Test completed!';
    if (percentage >= 80) msg = 'Excellent! You are well prepared!';
    else if (percentage >= 60) msg = 'Good job! Keep practicing to improve further.';
    else msg = 'Keep practicing! Review the topics and try again.';
    document.getElementById('mock-result-message').textContent = msg;
    
    // Save to server
    try {
        await apiCall('/mocktest/submit', {
            method: 'POST',
            body: {
                domain: mockConfig.domain,
                field: mockConfig.field,
                company: mockConfig.company,
                questions: mockQuestions,
                timeTaken
            }
        });
    } catch (error) {
        console.error('Submit error:', error);
    }
}

async function loadMockHistory() {
    document.getElementById('mock-config').classList.remove('hidden');
    document.getElementById('mock-active').classList.add('hidden');
    document.getElementById('mock-result').classList.add('hidden');
    document.getElementById('mock-history-section').style.display = 'block';
    
    try {
        const tests = await apiCall('/mocktest/history');
        const list = document.getElementById('mock-history-list');
        
        if (tests.length === 0) {
            list.innerHTML = '<p style="color: var(--text-muted);">No tests taken yet.</p>';
            return;
        }
        
        list.innerHTML = tests.map(t => `
            <div class="list-item">
                <div class="list-icon" style="background: var(--blue-light); color: var(--blue-main);">📋</div>
                <div class="list-content">
                    <h4>${t.domain} - ${t.field} ${t.company ? `(${t.company})` : ''}</h4>
                    <p>Score: ${t.percentage}% (${t.score}/${t.totalQuestions})</p>
                </div>
                <div style="font-size: 0.8em; color: var(--text-muted);">${new Date(t.createdAt).toLocaleDateString()}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Mock history error:', error);
    }
}

// ================= RESUME READINESS =================
function showResumeConfig() {
    document.getElementById('resume-config').classList.remove('hidden');
    document.getElementById('resume-result').style.display = 'none';
    document.getElementById('resume-history-section').style.display = 'none';
}

async function analyzeResume() {
    const domain = document.getElementById('resume-domain').value;
    const field = document.getElementById('resume-field').value;
    const text = document.getElementById('resumeText').value;
    
    if (!domain || !field) {
        alert('Please select Domain and Field');
        return;
    }
    
    if (!text.trim()) {
        alert('Please paste your resume text');
        return;
    }
    
    await sendResumeAnalysis(domain, field, text, 'pasted-resume.txt');
}

async function sendResumeAnalysis(domain, field, content, filename) {
    if (content.trim().length < 50) {
        alert('Resume content is too short. Please provide more details.');
        return;
    }
    
    document.getElementById('resume-btn-text').innerHTML = '<div class="spinner"></div> Analyzing...';
    showLoading(true);
    
    try {
        const data = await apiCall('/resume/analyze', {
            method: 'POST',
            body: { 
                domain, 
                field, 
                textContent: content,  // Changed from 'content' to 'textContent'
                filename 
            }
        });
        
        displayResumeResults(data.analysis);
    } catch (error) {
        alert('Analysis failed: ' + error.message);
    } finally {
        document.getElementById('resume-btn-text').textContent = 'Analyze Resume';
        showLoading(false);
    }
}

async function sendResumeAnalysis(domain, field, content, filename) {
    if (content.trim().length < 50) {
        alert('Resume content is too short. Please provide more details.');
        return;
    }
    
    document.getElementById('resume-btn-text').innerHTML = '<div class="spinner"></div> Analyzing...';
    showLoading(true);
    
    try {
        const data = await apiCall('/resume/analyze', {
            method: 'POST',
            body: { domain, field, textContent: content, filename }
        });
        
        displayResumeResults(data.analysis);
    } catch (error) {
        alert('Analysis failed: ' + error.message);
    } finally {
        document.getElementById('resume-btn-text').textContent = 'Analyze Resume';
        showLoading(false);
    }
}

function displayResumeResults(analysis) {
    document.getElementById('resume-config').classList.add('hidden');
    document.getElementById('resume-result').style.display = 'block';
    
    document.getElementById('mainScore').textContent = analysis.overallScore + '%';
    document.getElementById('scoreCircle').style.background = `conic-gradient(var(--green-main) ${analysis.overallScore}%, #E5E7EB 0deg)`;
    
    let msg = 'Your resume needs work.';
    if (analysis.overallScore >= 80) msg = 'Excellent resume! Ready for top companies.';
    else if (analysis.overallScore >= 60) msg = 'Good resume. A few improvements needed.';
    else if (analysis.overallScore >= 40) msg = 'Average. Follow the suggestions below.';
    document.getElementById('scoreMessage').textContent = msg;
    
    // Update bars
    updateResumeBar('skills', analysis.skills);
    updateResumeBar('projects', analysis.projects);
    updateResumeBar('keywords', analysis.keywords);
    updateResumeBar('format', analysis.formatting);
    
    // Suggestions
    const suggBox = document.getElementById('suggestionsBox');
    suggBox.innerHTML = analysis.suggestions.map(s => `
        <div class="suggestion-item">
            <div class="suggestion-icon">✓</div>
            <div style="font-size: 0.85em;">${s}</div>
        </div>
    `).join('');
    
    // Weak areas
    const weakBox = document.getElementById('weakAreasBox');
    weakBox.innerHTML = analysis.weakAreas.map(w => `
        <div style="margin-bottom: 10px; font-size: 0.9em; color: var(--text-dark);">⚠️ ${w}</div>
    `).join('');
    
    // Companies
    const compBox = document.getElementById('companiesBox');
    compBox.innerHTML = analysis.recommendedCompanies.map(c => `
        <div style="margin-bottom: 10px; font-size: 0.9em; color: var(--text-dark); font-weight: 500;">🏢 ${c}</div>
    `).join('');
}

function updateResumeBar(id, value) {
    const bar = document.getElementById(id + 'Bar');
    const text = document.getElementById(id + 'Text');
    if (bar) bar.style.width = value + '%';
    if (text) text.textContent = value + '%';
}

async function loadResumeHistory() {
    document.getElementById('resume-config').classList.remove('hidden');
    document.getElementById('resume-result').style.display = 'none';
    document.getElementById('resume-history-section').style.display = 'block';
    
    try {
        const resumes = await apiCall('/resume/history');
        const list = document.getElementById('resume-history-list');
        
        if (resumes.length === 0) {
            list.innerHTML = '<p style="color: var(--text-muted);">No analyses yet.</p>';
            return;
        }
        
        list.innerHTML = resumes.map(r => `
            <div class="list-item">
                <div class="list-icon" style="background: var(--green-light); color: var(--green-main);">📄</div>
                <div class="list-content">
                    <h4>${r.domain} - ${r.field}</h4>
                    <p>Score: ${r.analysis?.overallScore || 0}%</p>
                </div>
                <div style="font-size: 0.8em; color: var(--text-muted);">${new Date(r.createdAt).toLocaleDateString()}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Resume history error:', error);
    }
}

// ================= UTILS =================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatMessage(text) {
    // Simple markdown-like formatting
    text = escapeHtml(text);
    text = text.replace(/\n/g, '<br>');
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    return text;
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function showResumeFormat() {
    const formatExample = `📋 RESUME FORMAT EXAMPLE
═══════════════════════════════════════

👤 PERSONAL INFORMATION
Name: John Doe
Email: john.doe@email.com
Phone: +91-9876543210
Location: Pune, India
LinkedIn: linkedin.com/in/johndoe

🎓 EDUCATION
B.E. Computer Engineering
XYZ College of Engineering, Pune
2023 - 2027
CGPA: 8.5/10

💻 TECHNICAL SKILLS
Languages: JavaScript, Python, Java, C++
Frontend: HTML, CSS, React, Angular
Backend: Node.js, Express, Django
Database: MongoDB, MySQL, PostgreSQL
Tools: Git, Docker, AWS, VS Code

💼 PROJECTS
1. E-Commerce Website (MERN Stack)
   - Built full-stack e-commerce platform with payment integration
   - Implemented JWT authentication and MongoDB database
   - Technologies: React, Node.js, Express, MongoDB

2. AI Chatbot Application
   - Developed NLP-based chatbot using Python and TensorFlow
   - Integrated with Gemini API for intelligent responses
   - Technologies: Python, Flask, TensorFlow

🏢 INTERNSHIP EXPERIENCE
Software Development Intern - Tech Solutions Pvt. Ltd.
- Developed REST APIs for mobile application backend
- Optimized database queries improving performance by 40%

📜 CERTIFICATIONS
- AWS Certified Cloud Practitioner
- Google Data Analytics Professional Certificate

🏆 ACHIEVEMENTS
- Winner, National Level Hackathon 2024
- Top 10 in University Coding Competition
- Published research paper on ML in IEEE Conference

═══════════════════════════════════════

💡 TIPS:
• Include metrics and numbers (40% improvement, 1000+ users)
• Mention specific technologies used
• Keep it concise but detailed
• Use action verbs (Built, Developed, Implemented)`;

    // Create modal popup
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3000;
    `;
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 16px; padding: 25px; max-width: 500px; max-height: 80vh; overflow-y: auto; position: relative;">
            <button onclick="this.parentElement.parentElement.remove()" style="position: absolute; top: 15px; right: 15px; background: none; border: none; font-size: 20px; cursor: pointer;">✕</button>
            <h3 style="margin-bottom: 15px; color: var(--green-main);">📋 Resume Format Example</h3>
            <pre style="background: #f8f9fa; padding: 15px; border-radius: 8px; font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-wrap: break-word; font-family: monospace; margin-bottom: 15px;">${formatExample}</pre>
            <button onclick="copyResumeFormat(); this.parentElement.parentElement.remove()" style="background: var(--green-main); color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 500; width: 100%;">
                📋 Copy Format to Clipboard
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

function copyResumeFormat() {
    const formatText = `PERSONAL INFORMATION
Name: 
Email: 
Phone: 
Location: 

EDUCATION
Degree:
College:
Year:
CGPA:

TECHNICAL SKILLS
Languages:
Frontend:
Backend:
Database:
Tools:

PROJECTS
1. Project Name
   - Description
   - Technologies:

2. Project Name
   - Description
   - Technologies:

INTERNSHIP EXPERIENCE
Position - Company
- Responsibility 1
- Responsibility 2

CERTIFICATIONS
- Certification 1
- Certification 2

ACHIEVEMENTS
- Achievement 1
- Achievement 2`;

    navigator.clipboard.writeText(formatText).then(() => {
        alert('✅ Resume format copied! Paste it in the textarea and fill in your details.');
    }).catch(() => {
        alert('❌ Could not copy. Please select and copy manually.');
    });
}

// ================= INIT =================
window.addEventListener('DOMContentLoaded', () => {
    if (authToken && currentUser.id) {
        // Verify token validity
        apiCall('/auth/me').then(user => {
            currentUser = user;
            initializeApp();
        }).catch(() => {
            logout();
        });
    }
});