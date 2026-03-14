// ===== CURRICULUM =====
const MODULES = [
  {
    id: 1,
    title: 'Blockchain & Mantle 101',
    icon: '&#127760;',
    lessons: [
      { id: '1-1', title: 'What is Blockchain?', xp: 100 },
      { id: '1-2', title: 'What is Mantle Network?', xp: 100 },
      { id: '1-3', title: 'MNT Token & Gas Fees', xp: 100 },
    ]
  },
  {
    id: 2,
    title: 'Wallets & Transactions',
    icon: '&#128091;',
    lessons: [
      { id: '2-1', title: 'Setting Up MetaMask', xp: 150 },
      { id: '2-2', title: 'Connecting to Mantle Network', xp: 150 },
      { id: '2-3', title: 'Sending Your First Transaction', xp: 150 },
    ]
  },
  {
    id: 3,
    title: 'Smart Contracts',
    icon: '&#128220;',
    lessons: [
      { id: '3-1', title: 'What are Smart Contracts?', xp: 200 },
      { id: '3-2', title: 'Reading Contract Data', xp: 200 },
      { id: '3-3', title: 'Interacting with Contracts', xp: 200 },
    ]
  },
  {
    id: 4,
    title: 'DeFi on Mantle',
    icon: '&#128176;',
    lessons: [
      { id: '4-1', title: 'What is DeFi?', xp: 250 },
      { id: '4-2', title: 'Swapping on Agni Finance', xp: 250 },
      { id: '4-3', title: 'Lending on Lendle', xp: 250 },
      { id: '4-4', title: 'Providing Liquidity', xp: 250 },
    ]
  },
  {
    id: 5,
    title: 'Building on Mantle',
    icon: '&#127959;',
    lessons: [
      { id: '5-1', title: 'Mantle Developer Tools', xp: 300 },
      { id: '5-2', title: 'Deploying Your First Contract', xp: 300 },
      { id: '5-3', title: 'Best Practices & Security', xp: 300 },
    ]
  }
];

const LEVELS = [
  { name: 'Novice', minXP: 0 },
  { name: 'Learner', minXP: 500 },
  { name: 'Explorer', minXP: 1500 },
  { name: 'Expert', minXP: 3000 },
  { name: 'Mantle Master', minXP: 5000 },
];

const SUGGESTIONS = {
  '1-1': ['Explain like I\'m 5', 'How is it different from a database?', 'What problems does it solve?'],
  '1-2': ['What makes Mantle special?', 'How does it compare to Ethereum?', 'What is modular architecture?'],
  '1-3': ['How cheap are Mantle gas fees?', 'Where do I get MNT?', 'What is EigenDA?'],
  '2-1': ['Walk me through the setup', 'Is MetaMask safe?', 'What about mobile wallets?'],
  '2-2': ['What is Chain ID 5000?', 'How to add Mantle RPC?', 'Mainnet vs Sepolia?'],
  '2-3': ['What happens during a transaction?', 'How long does it take?', 'What if it fails?'],
  '3-1': ['Give me a simple example', 'Who writes smart contracts?', 'Can they be hacked?'],
  '3-2': ['How to read on a block explorer?', 'What is ABI?', 'Show me an example'],
  '3-3': ['How to call a function?', 'What is approve and transfer?', 'Gas estimation?'],
  '4-1': ['What can I do in DeFi?', 'Is DeFi safe?', 'How is it different from banks?'],
  '4-2': ['How does a DEX work?', 'What is slippage?', 'Walk me through a swap'],
  '4-3': ['How does lending work?', 'What is collateral?', 'What are the risks?'],
  '4-4': ['What is an LP token?', 'What is impermanent loss?', 'How do I earn fees?'],
  '5-1': ['What tools do I need?', 'Hardhat vs Foundry?', 'How to get testnet MNT?'],
  '5-2': ['Show me a simple contract', 'How to deploy step by step?', 'How to verify on explorer?'],
  '5-3': ['Common vulnerabilities?', 'How to audit my code?', 'Gas optimization tips?'],
};

const MANTLE_MAINNET = {
  chainId: '0x1388',
  chainName: 'Mantle',
  nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 },
  rpcUrls: ['https://rpc.mantle.xyz'],
  blockExplorerUrls: ['https://mantlescan.xyz']
};

// ===== STATE =====
let walletAddress = null;
let currentLesson = null;
let chatHistory = {};
let quizData = null;
let quizIndex = 0;
let quizScore = 0;

// ===== WALLET CONNECTION =====
async function connectWallet() {
  if (!window.ethereum) {
    showToast('Please install MetaMask!');
    return;
  }

  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    walletAddress = accounts[0];

    // Switch to Mantle
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: MANTLE_MAINNET.chainId }]
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [MANTLE_MAINNET]
        });
      }
    }

    onWalletConnected();
    showToast('Wallet connected! Progress synced.');
  } catch (error) {
    showToast('Connection failed: ' + error.message);
  }
}

function onWalletConnected() {
  const btn = document.getElementById('connectWallet');
  btn.classList.add('connected');
  btn.innerHTML = `<span class="wallet-dot"></span>${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;

  // Show sidebar wallet panel
  const panel = document.getElementById('sidebarWallet');
  panel.classList.remove('hidden');
  document.getElementById('swAddr').textContent = `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;

  // Load progress for this wallet
  renderSidebar();
  updateXPDisplay();
  updateWalletPanel();
}

function updateWalletPanel() {
  if (!walletAddress) return;
  const progress = getProgress();
  const level = getLevel(progress.xp);

  document.getElementById('swXP').textContent = progress.xp;
  document.getElementById('swCompleted').textContent = progress.completed.length;
  document.getElementById('swLevel').textContent = level.name;
}

// Listen for account changes
if (window.ethereum) {
  window.ethereum.on('accountsChanged', (accounts) => {
    if (accounts.length === 0) {
      walletAddress = null;
      const btn = document.getElementById('connectWallet');
      btn.classList.remove('connected');
      btn.innerHTML = '<span class="wallet-dot"></span>Connect Wallet';
      document.getElementById('sidebarWallet').classList.add('hidden');
    } else {
      walletAddress = accounts[0];
      onWalletConnected();
    }
    renderSidebar();
    updateXPDisplay();
  });
}

// ===== PROGRESS (localStorage, keyed by wallet) =====
function getStorageKey() {
  // If wallet connected, use wallet-specific key; otherwise use generic
  if (walletAddress) {
    return `mantleai-learn-${walletAddress.toLowerCase()}`;
  }
  return 'mantleai-learn-guest';
}

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(getStorageKey())) || { xp: 0, completed: [] };
  } catch {
    return { xp: 0, completed: [] };
  }
}

function saveProgress(progress) {
  localStorage.setItem(getStorageKey(), JSON.stringify(progress));
}

function addXP(amount) {
  const progress = getProgress();
  progress.xp += amount;
  saveProgress(progress);
  updateXPDisplay();
  updateWalletPanel();
}

function markLessonComplete(lessonId) {
  const progress = getProgress();
  if (!progress.completed.includes(lessonId)) {
    progress.completed.push(lessonId);
    saveProgress(progress);
  }
  renderSidebar();
  updateXPDisplay();
  updateWalletPanel();
}

function isLessonComplete(lessonId) {
  return getProgress().completed.includes(lessonId);
}

// ===== LEVEL HELPER =====
function getLevel(xp) {
  let level = LEVELS[0];
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXP) {
      level = LEVELS[i];
      break;
    }
  }
  return level;
}

// ===== XP DISPLAY =====
function updateXPDisplay() {
  const progress = getProgress();
  const xp = progress.xp;

  document.getElementById('xpText').textContent = `${xp} XP`;

  const level = getLevel(xp);
  let nextLevel = null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (LEVELS[i].name === level.name && i + 1 < LEVELS.length) {
      nextLevel = LEVELS[i + 1];
      break;
    }
  }

  document.getElementById('levelBadge').textContent = level.name;

  // XP bar
  const bar = document.getElementById('xpBar');
  if (nextLevel) {
    const rangeXP = nextLevel.minXP - level.minXP;
    const currentXP = xp - level.minXP;
    bar.style.width = Math.min((currentXP / rangeXP) * 100, 100) + '%';
  } else {
    bar.style.width = '100%';
  }

  // Completed count
  document.getElementById('completedCount').textContent = progress.completed.length;

  const totalLessons = MODULES.reduce((sum, m) => sum + m.lessons.length, 0);
  document.getElementById('totalCount').textContent = totalLessons;
}

// ===== SIDEBAR =====
function renderSidebar() {
  const list = document.getElementById('moduleList');
  const progress = getProgress();

  list.innerHTML = MODULES.map(mod => {
    const completedInModule = mod.lessons.filter(l => progress.completed.includes(l.id)).length;
    const totalInModule = mod.lessons.length;
    const isExpanded = currentLesson && currentLesson.id.startsWith(mod.id + '-');

    return `
      <div class="module-group ${isExpanded ? 'expanded' : ''}">
        <div class="module-header" onclick="toggleModule(this)">
          <span class="module-icon">${mod.icon}</span>
          <div class="module-info">
            <div class="module-title">${mod.title}</div>
            <div class="module-progress">${completedInModule}/${totalInModule} completed</div>
          </div>
          <span class="module-arrow">&#9654;</span>
        </div>
        <div class="lesson-list">
          ${mod.lessons.map(lesson => {
            const completed = progress.completed.includes(lesson.id);
            const active = currentLesson && currentLesson.id === lesson.id;
            return `
              <div class="lesson-item ${active ? 'active' : ''} ${completed ? 'completed' : ''}" onclick="selectLesson('${lesson.id}')">
                <span class="lesson-dot"></span>
                <span class="lesson-name">${lesson.title}</span>
                ${completed ? '<span class="lesson-check">&#10003;</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function toggleModule(header) {
  const group = header.parentElement;
  group.classList.toggle('expanded');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== LESSON SELECTION =====
function findLesson(lessonId) {
  for (const mod of MODULES) {
    for (const lesson of mod.lessons) {
      if (lesson.id === lessonId) {
        return { module: mod, lesson };
      }
    }
  }
  return null;
}

function selectLesson(lessonId) {
  const found = findLesson(lessonId);
  if (!found) return;

  currentLesson = found.lesson;
  const mod = found.module;

  // Update UI
  document.getElementById('welcomeScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.add('hidden');
  document.getElementById('chatScreen').classList.remove('hidden');

  document.getElementById('chatLessonTitle').textContent = found.lesson.title;
  document.getElementById('chatModuleName').textContent = mod.title;

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');

  // Render sidebar with active state
  renderSidebar();

  // Load chat history or start fresh
  const messages = document.getElementById('chatMessages');
  if (chatHistory[lessonId] && chatHistory[lessonId].length > 0) {
    renderChatHistory(lessonId);
  } else {
    messages.innerHTML = '';
    chatHistory[lessonId] = [];
    sendInitialMessage(lessonId, found.lesson.title);
  }

  // Show suggestions
  renderSuggestions(lessonId);
}

function renderSuggestions(lessonId) {
  const container = document.getElementById('chatSuggestions');
  const suggestions = SUGGESTIONS[lessonId] || ['Tell me more', 'Give me an example', 'Why is this important?'];

  container.innerHTML = suggestions.map(s =>
    `<button class="suggestion-chip" onclick="useSuggestion('${escapeAttr(s)}')">${escapeHtml(s)}</button>`
  ).join('');
}

function useSuggestion(text) {
  document.getElementById('chatInput').value = text;
  sendMessage();
}

function goHome() {
  currentLesson = null;
  document.getElementById('chatScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.add('hidden');
  document.getElementById('welcomeScreen').classList.remove('hidden');
  renderSidebar();
}

// ===== CHAT =====
async function sendInitialMessage(lessonId, title) {
  const msg = `Hi! I'd like to learn about "${title}". Can you teach me?`;
  appendMessage('user', msg);
  chatHistory[lessonId] = chatHistory[lessonId] || [];
  chatHistory[lessonId].push({ role: 'user', content: msg });

  await getAIResponse(lessonId, title);
}

async function sendMessage() {
  if (!currentLesson) return;

  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';

  const lessonId = currentLesson.id;
  const found = findLesson(lessonId);

  appendMessage('user', text);
  chatHistory[lessonId] = chatHistory[lessonId] || [];
  chatHistory[lessonId].push({ role: 'user', content: text });

  await getAIResponse(lessonId, found.lesson.title);
}

async function getAIResponse(lessonId, lessonTitle) {
  appendTyping();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lessonId,
        lessonTitle,
        message: chatHistory[lessonId][chatHistory[lessonId].length - 1].content,
        history: chatHistory[lessonId].slice(-10)
      })
    });

    const data = await response.json();
    removeTyping();

    if (!data.success) throw new Error(data.error);

    appendMessage('ai', data.reply);
    chatHistory[lessonId].push({ role: 'assistant', content: data.reply });

  } catch (error) {
    removeTyping();
    appendMessage('ai', 'Sorry, I encountered an error. Please try again.');
    showToast('Error: ' + error.message);
  }
}

function appendMessage(type, content) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `msg ${type}`;

  const avatar = type === 'ai' ? '&#129302;' : '&#128100;';
  const formattedContent = type === 'ai' ? formatMarkdown(content) : escapeHtml(content);

  div.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-bubble">${formattedContent}</div>
  `;

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendTyping() {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'msg ai msg-loading';
  div.id = 'typingIndicator';
  div.innerHTML = `
    <div class="msg-avatar">&#129302;</div>
    <div class="msg-bubble">
      <span class="dot-typing"></span>
      <span class="dot-typing"></span>
      <span class="dot-typing"></span>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function renderChatHistory(lessonId) {
  const container = document.getElementById('chatMessages');
  container.innerHTML = '';
  const history = chatHistory[lessonId] || [];
  history.forEach(msg => {
    const type = msg.role === 'user' ? 'user' : 'ai';
    appendMessage(type, msg.content);
  });
}

// ===== QUIZ =====
async function startQuiz() {
  if (!currentLesson) return;

  const found = findLesson(currentLesson.id);
  if (!found) return;

  document.getElementById('chatScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.remove('hidden');

  const content = document.getElementById('quizContent');
  content.innerHTML = '<div class="msg ai msg-loading"><div class="msg-avatar">&#129302;</div><div class="msg-bubble"><span class="dot-typing"></span><span class="dot-typing"></span><span class="dot-typing"></span></div></div>';

  try {
    const response = await fetch('/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lessonId: currentLesson.id,
        lessonTitle: found.lesson.title
      })
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.error);

    quizData = data.questions;
    quizIndex = 0;
    quizScore = 0;
    renderQuizQuestion();

  } catch (error) {
    content.innerHTML = `<p style="color: var(--accent-error);">Failed to generate quiz: ${escapeHtml(error.message)}</p>`;
    showToast('Error: ' + error.message);
  }
}

function renderQuizQuestion() {
  if (!quizData || quizIndex >= quizData.length) {
    renderQuizResults();
    return;
  }

  const q = quizData[quizIndex];
  const content = document.getElementById('quizContent');
  const letters = ['A', 'B', 'C', 'D'];

  document.getElementById('quizProgress').textContent = `${quizIndex + 1} / ${quizData.length}`;

  content.innerHTML = `
    <div class="quiz-question-card">
      <div class="quiz-question-text">${escapeHtml(q.question)}</div>
      <div class="quiz-options">
        ${q.options.map((opt, i) => `
          <div class="quiz-option" onclick="answerQuiz(${i})" data-index="${i}">
            <span class="option-letter">${letters[i]}</span>
            <span>${escapeHtml(opt)}</span>
          </div>
        `).join('')}
      </div>
      <div id="quizFeedback"></div>
    </div>
  `;
}

function answerQuiz(selectedIndex) {
  const q = quizData[quizIndex];
  const options = document.querySelectorAll('.quiz-option');
  const feedback = document.getElementById('quizFeedback');
  const isCorrect = selectedIndex === q.correctIndex;

  options.forEach((opt, i) => {
    opt.classList.add('disabled');
    if (i === q.correctIndex) opt.classList.add('correct');
    if (i === selectedIndex && !isCorrect) opt.classList.add('wrong');
  });

  if (isCorrect) quizScore++;

  feedback.innerHTML = `
    <div class="quiz-explanation">
      <strong>${isCorrect ? '&#10003; Correct!' : '&#10007; Not quite.'}</strong> ${escapeHtml(q.explanation)}
    </div>
    <button class="quiz-next-btn" onclick="nextQuizQuestion()">
      ${quizIndex < quizData.length - 1 ? 'Next Question &#8594;' : 'See Results &#8594;'}
    </button>
  `;
}

function nextQuizQuestion() {
  quizIndex++;
  renderQuizQuestion();
}

function renderQuizResults() {
  const content = document.getElementById('quizContent');
  const total = quizData.length;
  const percent = Math.round((quizScore / total) * 100);
  const found = findLesson(currentLesson.id);
  const lessonXP = found ? found.lesson.xp : 100;

  let icon, title;
  if (percent >= 75) {
    icon = '&#127942;';
    title = 'Excellent!';
    addXP(lessonXP);
    markLessonComplete(currentLesson.id);
  } else if (percent >= 50) {
    icon = '&#128170;';
    title = 'Good effort!';
    addXP(Math.round(lessonXP * 0.5));
  } else {
    icon = '&#128218;';
    title = 'Keep learning!';
    addXP(Math.round(lessonXP * 0.25));
  }

  const xpEarned = percent >= 75 ? lessonXP : percent >= 50 ? Math.round(lessonXP * 0.5) : Math.round(lessonXP * 0.25);

  document.getElementById('quizProgress').textContent = 'Done!';

  content.innerHTML = `
    <div class="quiz-results">
      <div class="quiz-results-icon">${icon}</div>
      <h2 class="quiz-results-title">${title}</h2>
      <div class="quiz-results-score">You got ${quizScore} out of ${total} correct (${percent}%)</div>
      <div class="quiz-results-xp">+${xpEarned} XP earned!</div>
      ${percent >= 75 ? '<p style="color: var(--accent-success); margin-bottom: 20px;">&#10003; Lesson completed!</p>' : '<p style="color: var(--text-muted); margin-bottom: 20px;">Get 75% or higher to complete the lesson</p>'}
      <div class="quiz-results-actions">
        <button class="btn-secondary" onclick="backToChat()">Back to Lesson</button>
        ${percent < 75 ? '<button class="quiz-next-btn" onclick="startQuiz()">Retry Quiz</button>' : '<button class="quiz-next-btn" onclick="nextLesson()">Next Lesson &#8594;</button>'}
      </div>
    </div>
  `;
}

function backToChat() {
  document.getElementById('quizScreen').classList.add('hidden');
  document.getElementById('chatScreen').classList.remove('hidden');
}

function nextLesson() {
  if (!currentLesson) return goHome();

  let foundCurrent = false;
  for (const mod of MODULES) {
    for (const lesson of mod.lessons) {
      if (foundCurrent) {
        selectLesson(lesson.id);
        return;
      }
      if (lesson.id === currentLesson.id) {
        foundCurrent = true;
      }
    }
  }

  goHome();
  showToast('Congratulations! You completed all lessons!');
}

// ===== UTILITIES =====
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(text) {
  return text.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

function formatMarkdown(text) {
  let html = escapeHtml(text);

  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  html = html.replace(/^[\s]*[-*] (.+)/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
  html = html.replace(/<\/ul>\s*<ul>/g, '');

  html = html.replace(/^[\s]*\d+\. (.+)/gm, '<li>$1</li>');

  html = html.replace(/\n\n/g, '</p><p>');
  html = '<p>' + html + '</p>';
  html = html.replace(/<p><\/p>/g, '');

  return html;
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  renderSidebar();
  updateXPDisplay();
});
