const API = 'http://localhost:3000/api'

// Token save karo
function saveToken(token, name) {
  localStorage.setItem('token', token)
  localStorage.setItem('name', name)
}

// Token lao
function getToken() {
  return localStorage.getItem('token')
}

// agar token nahi hai toh login page pe bhejo
function checkAuth() {
  if (!getToken()) {
    window.location.href = 'index.html'
  }
}

// Register function
async function register() {
  const name = document.getElementById('regName').value
  const email = document.getElementById('regEmail').value
  const password = document.getElementById('regPassword').value

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    const data = await res.json()
    if (res.ok) {
      alert('Registered successfully! Ab login karo')
      showLogin()
    } else {
      alert(data.message)
    }
  } catch (err) {
    alert('Server se connection nahi ho raha')
  }
}

// Login function
async function login() {
  const email = document.getElementById('loginEmail').value
  const password = document.getElementById('loginPassword').value

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (res.ok) {
      saveToken(data.token, data.name)
      window.location.href = 'home.html'
    } else {
      alert(data.message)
    }
  } catch (err) {
    alert('Server se connection nahi ho raha')
  }
}

// Logout
function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('name')
  window.location.href = 'index.html'
}

// Add todo
async function addTask() {
  const task = document.getElementById('taskInput').value.trim()
  if (!task) return

  const today = new Date().toISOString().split('T')[0]

  try {
    const res = await fetch(`${API}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': getToken()
      },
      body: JSON.stringify({ task, date: today })
    })
    const data = await res.json()
    if (res.ok) {
      document.getElementById('taskInput').value = ''
      loadTasks()
    } else {
      alert(data.message)
    }
  } catch (err) {
    alert('Server se connection nahi ho raha')
  }
}

// Get all todos
async function loadTasks() {
  checkAuth()

  const name = localStorage.getItem('name')
  document.getElementById('welcomeName').innerText = `Welcome back, ${name}! 👋`

  try {
    const res = await fetch(`${API}/todos`, {
      headers: { 'authorization': getToken() }
    })
    const todos = await res.json()

    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

    const todayTasks = todos.filter(t => t.date === today)
    const yesterdayTasks = todos.filter(t => t.date === yesterday && t.is_done)
    const tomorrowTasks = todos.filter(t => t.date === today && !t.is_done)

    renderSection('todayList', todayTasks, true)
    renderSection('yesterdayList', yesterdayTasks, false)
    renderSection('tomorrowList', tomorrowTasks, false)

  } catch (err) {
    alert('Server se connection nahi ho raha')
  }
}

// Render tasks
function renderSection(sectionId, tasks, showActions) {
  const section = document.getElementById(sectionId)
  if (tasks.length === 0) {
    section.innerHTML = `<p class="text-gray-600 text-sm text-center py-4">Koi task nahi</p>`
    return
  }
  section.innerHTML = tasks.map(task => `
    <div class="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
      ${showActions ? `
        <input type="checkbox" ${task.is_done ? 'checked' : ''}
          onchange="markDone(${task.id}, ${!task.is_done})"
          class="accent-violet-500 w-4 h-4 cursor-pointer"/>
      ` : ''}
      <span class="flex-1 text-sm ${task.is_done ? 'line-through text-gray-500' : 'text-white'}">
        ${task.task}
      </span>
      ${showActions ? `
        <button onclick="deleteTask(${task.id})"
          class="text-gray-600 hover:text-red-400 text-xs transition">✕</button>
      ` : ''}
    </div>
  `).join('')
}

// Mark as done
async function markDone(id, is_done) {
  await fetch(`${API}/todos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'authorization': getToken()
    },
    body: JSON.stringify({ is_done })
  })
  loadTasks()
}

// Delete task
async function deleteTask(id) {
  await fetch(`${API}/todos/${id}`, {
    method: 'DELETE',
    headers: { 'authorization': getToken() }
  })
  loadTasks()
}

// Page load pe
window.onload = () => {
  if (window.location.pathname.includes('home.html')) {
    loadTasks()
  }
}