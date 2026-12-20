const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const icon = (name, cls = '') =>
  '<svg aria-hidden="true" class="ic ' + cls + '"><use href="marks/ui.svg#' + name + '"/></svg>'
const btn = (label, action, ic = '', cls = 'outline small', att = '') =>
  '<button type="button" class="btn ' +
  cls +
  '" data-do="' +
  action +
  '" ' +
  att +
  '>' +
  (ic ? icon(ic) : '') +
  esc(label) +
  '</button>'
const ib = (title, action, ic, att = '') =>
  '<button class="icon-btn" type="button" aria-label="' +
  title +
  '" title="' +
  title +
  '" data-do="' +
  action +
  '" ' +
  att +
  '>' +
  icon(ic) +
  '</button>'
const brand = '<a href="#home" class="brand"><img src="marks/relay.svg" alt="">Relay</a>'
const dialog = $('#dialog')
const clients = ['ChatGPT', 'Claude', 'Gemini', 'Cursor']
const mark = (i, tag = true) =>
  '<img class="mark" src="marks/' +
  ['openai', 'claude-color', 'gemini-color', 'cursor', 'relay'][i] +
  '.svg" alt="' +
  (tag ? clients[i] || 'Relay' : '') +
  '">'
const meta = [
  ['Project overview', 'Layers'],
  ['Tech stack', 'CodeXml'],
  ['Key decisions', 'GitBranch'],
  ['Open issues', 'CircleDot'],
  ['Next steps', 'ListChecks'],
]
const today = () => new Date().toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })
const tokens = (text) => Math.ceil(text.length / 4)
const number = (n) => n.toLocaleString('en-US')
const uid = () => crypto.randomUUID()
const memoryText = (m) => m.filter(Boolean).join(' ')
const samples = [
  {
    id: 'hive',
    name: 'Hive',
    logo: 0,
    memory: [
      'Hive lets developers share idle GPU power with friends to run AI workloads remotely.',
      'Next.js, TypeScript, Supabase, Tailwind CSS',
      'Use invite-only connections between devices.\nStore jobs in a shared queue with live status updates.',
      'Workers can lose their connection during long jobs.',
      'Add a heartbeat check for each worker.\nTest job recovery after a disconnect.',
    ],
    sources: [
      [
        0,
        'GPU sharing architecture',
        'Build a way for friends to share their idle GPUs. Only invited devices should be allowed to connect.',
      ],
      [
        1,
        'Job queue and database',
        'Use Supabase for live updates. Jobs can be pending, in progress or completed.',
      ],
      [
        2,
        'Worker reconnection',
        'Long jobs sometimes lose the worker connection. Add heartbeats and test recovery.',
      ],
    ],
    count: 842,
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    logo: 1,
    memory: [
      'A personal website for showcasing software projects, research and design work.',
      'React, Vite, Supabase, Vercel',
      'Use a monochrome theme with custom cursors.\nSave contact form submissions to Supabase.',
      'Contact requests are saved but email notifications are missing.',
      'Add email notifications.\nCheck mobile navigation and the project gallery.',
    ],
    sources: [
      [3, 'Project gallery', 'Use compact project cards and a monochrome theme.'],
      [0, 'Contact form setup', 'Contact requests arrive in Supabase. Next, set up notification emails.'],
    ],
    count: 372,
  },
  {
    id: 'relay',
    name: 'Relay',
    logo: 2,
    memory: [
      'Relay turns conversations from different AI tools into a project brief that travels with you.',
      'JavaScript, CSS, Supabase',
      'Start with a read-only sample dashboard.\nRequire signup to copy or download a handoff.',
      'The frontend currently simulates email confirmation.',
      'Connect Supabase Auth and store separate project memories per account.',
    ],
    sources: [
      [
        0,
        'Relay product brief',
        'Create portable memory with a project overview, decisions and next steps.',
      ],
      [1, 'Signup flow', 'Allow people to explore sample projects. Require confirmation before export.'],
    ],
    count: 576,
  },
]
function sampleProjects() {
  return samples.map((s) => {
    const p = structuredClone(s)
    p.sources = p.sources.map(([client, name, text]) => ({ client, name, text, date: 'Sample', id: uid() }))
    p.versions = p.sources
      .map((source, i) => ({
        title: source.name,
        date: 'Sample',
        m: p.memory.map((t, j) => (j <= 2 + i || i === p.sources.length - 1 ? t : '')),
      }))
      .reverse()
    return p
  })
}
const fallback = new Map()
function getSaved(key) {
  if (fallback.has(key)) return fallback.get(key)
  try {
    return JSON.parse(sessionStorage.getItem('relay:' + key))
  } catch {
    return null
  }
}
function putSaved(key, val) {
  try {
    sessionStorage.setItem('relay:' + key, JSON.stringify(val))
    fallback.delete(key)
    return true
  } catch {
    fallback.set(key, val)
    return false
  }
}
let email = getSaved('session'),
  demoProjects = sampleProjects(),
  projects = email ? getSaved('ws:' + email) || [] : demoProjects
let current = projects[0]?.id,
  tab = 0,
  collapsed = false,
  mobileNav = false,
  toastId,
  activity = 0,
  queued = '',
  destination = 1,
  outputType = 'Markdown',
  selected = [true, true, true, true, true]
const project = () => projects.find((p) => p.id === current)
const landing = () => !['#demo', '#dashboard'].includes(location.hash)
const sampleMode = () => landing() || location.hash === '#demo'
const activeUser = () => !!email && !sampleMode()
// This is deliberately a UI simulation. Production reads and writes need server-side authorization.
function notify(text) {
  clearTimeout(toastId)
  const t = $('#toast')
  t.textContent = text
  t.classList.add('on')
  toastId = setTimeout(() => t.classList.remove('on'), 3300)
}
function save() {
  if (!activeUser()) return
  if (!putSaved('ws:' + email, projects)) notify('Browser storage is full. Changes will last until reload.')
}
function picon(p) {
  const symbols = [
    '<svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="m14 2 6 3.5v7l-6 3.5-6-3.5v-7Z"/><path d="m8 12.5 6 3.5v7l-6 3.5L2 23v-7Z"/><path d="m20 12.5 6 3.5v7l-6 3.5-6-3.5v-7Z"/></svg>',
    icon('Globe'),
    mark(4, false),
    icon('Box'),
    icon('CodeXml'),
    icon('Folder'),
  ]
  return '<span class="picon p' + p.logo + '">' + symbols[p.logo] + '</span>'
}
function projectList() {
  return (
    projects
      .map(
        (p) =>
          '<button class="side-link ' +
          (p.id === current ? 'selected' : '') +
          '" data-do="project" data-id="' +
          p.id +
          '">' +
          picon(p) +
          '<span>' +
          esc(p.name) +
          '</span></button>',
      )
      .join('') || '<p class="muted empty-note">No projects yet</p>'
  )
}
function sidebar() {
  return (
    '<aside class="sidebar"><div class="side-head">' +
    brand +
    ib('Toggle sidebar', 'sidebar', 'PanelLeft') +
    '</div>' +
    '<button class="side-search" data-do="search">' +
    icon('Search') +
    'Search<kbd>' +
    (navigator.platform.includes('Mac') ? '⌘' : 'Ctrl') +
    ' K</kbd></button>' +
    '<div class="side-section"><span>Projects</span>' +
    ib('New project', 'new', 'Plus') +
    '</div><div class="project-list">' +
    projectList() +
    '</div>' +
    '<div class="side-end"><button class="side-link" data-do="help">' +
    icon('CircleHelp') +
    'Help</button><button class="side-link" data-do="settings">' +
    icon('Settings') +
    'Settings</button>' +
    '<button class="profile" data-do="settings"><span class="avatar">' +
    (activeUser() ? esc(email.slice(0, 2).toUpperCase()) : 'AP') +
    '</span><span>' +
    (activeUser() ? esc(email.split('@')[0]) : 'Aryan') +
    '<small>' +
    (activeUser() ? 'Local preview' : 'Demo workspace') +
    '</small></span>' +
    icon('Ellipsis') +
    '</button></div></aside>'
  )
}
function sampleGraph(p) {
  const nodes = [0, 1, 2, 3],
    from = new Set(p.sources.map((s) => s.client))
  return (
    '<div class="context-graph"><svg aria-hidden="true" viewBox="0 0 300 154" preserveAspectRatio="none"><g stroke="#baa6ff" stroke-width="1.6" stroke-dasharray="4 4" fill="none"><path d="M51 32C106 32 91 77 150 77S194 32 249 32"/><path d="M51 122C106 122 91 77 150 77S194 122 249 122"/></g></svg><div class="gcenter">' +
    mark(4) +
    '</div>' +
    nodes
      .map(
        (i) =>
          '<button class="node n' +
          i +
          '" data-do="node" data-id="' +
          i +
          '" title="' +
          clients[i] +
          (from.has(i) ? ' sources' : ' handoff') +
          '">' +
          mark(i) +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
function memoryPane(p) {
  const m = p.memory
  const raw = p.count,
    compressed = tokens(memoryText(m)),
    pct = raw ? Math.max(0, 100 - Math.round((compressed / raw) * 100)) : 0
  const tech = m[1]
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean)
  const techIcons = {
    'next.js': 'nextjs',
    supabase: 'supabase',
    'tailwind css': 'tailwindcss',
    typescript: 'typescript',
    react: 'react',
    vercel: 'vercel',
    vite: 'vite',
    javascript: 'javascript',
  }
  const technology = tech.length
    ? '<div class="chips">' +
      tech
        .map(
          (t) =>
            '<span>' +
            (techIcons[t.toLowerCase()]
              ? '<img alt="" src="marks/' + techIcons[t.toLowerCase()] + '.svg">'
              : '') +
            esc(t) +
            '</span>',
        )
        .join('') +
      '</div>'
    : ''
  const empty =
    '<div class="fresh">' +
    icon('MessagesSquare') +
    '<h3>Start your project memory</h3><p>Paste your first conversation or upload a chat export.</p>' +
    btn('Add context', 'add', 'Plus', 'primary small') +
    '</div>'
  if (!memoryText(m)) return empty
  return (
    '<div class="memory-layout"><div class="memory-column"><section class="card overview"><div class="card-head"><h3><span class="mini">' +
    icon('Layers') +
    '</span>Project overview</h3>' +
    ib('Edit memory', 'edit', 'Pencil') +
    '</div><p>' +
    esc(m[0] || 'Add a short description of your project.') +
    '</p>' +
    technology +
    '</section>' +
    [2, 3, 4]
      .map((i) =>
        m[i]
          ? '<section class="card"><div class="card-head"><h3><span class="mini c' +
            i +
            '">' +
            icon(meta[i][1]) +
            '</span>' +
            meta[i][0] +
            '</h3>' +
            ib('Edit ' + meta[i][0].toLowerCase(), 'edit', 'Pencil', 'data-id="' + i + '"') +
            '</div><ul>' +
            m[i]
              .split('\n')
              .filter(Boolean)
              .map((x) => '<li>' + esc(x) + '</li>')
              .join('') +
            '</ul></section>'
          : '',
      )
      .join('') +
    '</div>' +
    '<div class="memory-column right-column"><section class="card graph-card"><div class="card-head"><h3><span class="mini">' +
    icon('Network') +
    '</span>Context map</h3>' +
    ib('Expand context map', 'map', 'Maximize2') +
    '</div>' +
    sampleGraph(p) +
    '</section>' +
    '<section class="card counts"><div class="card-head"><h3>Context size</h3>' +
    icon('ChartNoAxesColumn') +
    '</div><div class="bars"><span>Source chats <b>' +
    number(raw) +
    '</b></span><div><i style="width:' +
    clampBar((raw / Math.max(1, raw, compressed)) * 100) +
    '%"></i></div><span>Memory <b>' +
    number(compressed) +
    '</b></span><div><i style="width:' +
    clampBar((compressed / raw) * 100) +
    '%"></i></div></div><small>' +
    (p.sources.some((s) => s.date === 'Sample') ? 'Sample token estimates' : 'Estimated tokens') +
    (pct > 0 ? ' · ' + pct + '% smaller' : '') +
    '</small></section></div></div>'
  )
}
function clampBar(n) {
  return Math.min(100, Math.max(3, n || 0))
}
function sourcesPane(p) {
  return (
    '<div class="card list-card"><div class="card-head"><h3>Conversations</h3></div>' +
    p.sources
      .map(
        (s) =>
          '<button class="record" data-do="source" data-id="' +
          s.id +
          '"><span class="icon-box">' +
          mark(s.client) +
          '</span><span>' +
          esc(s.name) +
          '<small>' +
          clients[s.client] +
          ' · ' +
          s.date +
          '</small></span>' +
          icon('ChevronRight') +
          '</button>',
      )
      .join('') +
    '<button class="drop-zone" type="button" data-do="add">' +
    icon('FileUp') +
    '<b>Drop a chat export or paste a conversation</b><span>TXT, Markdown or JSON</span></button></div>'
  )
}
function versionsPane(p) {
  return (
    '<div class="card list-card"><div class="card-head"><h3>Version history</h3></div>' +
    p.versions
      .map(
        (v, i) =>
          '<button class="record" data-do="version" data-id="' +
          i +
          '"><span class="icon-box">' +
          icon('History') +
          '</span><span>' +
          esc(v.title) +
          '<small>Version ' +
          (p.versions.length - i) +
          ' · ' +
          v.date +
          (i === 0 ? ' · Current' : '') +
          '</small></span>' +
          icon('ChevronRight') +
          '</button>',
      )
      .join('') +
    (p.versions.length ? '' : '<p>Add context to save your first version.</p>') +
    '</div>'
  )
}
function workspace() {
  const p = project()
  const start =
    '<div class="ws-start"><button class="icon-btn open-side" aria-label="Show projects" data-do="sidebar">' +
    icon('PanelLeft') +
    '</button>'
  let body = p
    ? '<div class="ws-heading">' +
      start +
      '<button class="project-title" data-do="switcher">' +
      picon(p) +
      '<strong>' +
      esc(p.name) +
      '</strong>' +
      icon('ChevronDown') +
      '</button></div>' +
      '<div class="ws-actions">' +
      btn('Add context', 'add', 'Plus') +
      btn('Create handoff', 'handoff', 'Send', 'primary small') +
      '</div></div>' +
      '<div class="tabs">' +
      [
        ['Layers', 'Project memory'],
        ['Files', 'Sources'],
        ['History', 'History'],
      ]
        .map(
          ([ic, n], i) =>
            '<button data-do="tab" data-id="' +
            i +
            '" class="' +
            (tab === i ? 'active' : '') +
            '">' +
            icon(ic) +
            n +
            (i === 1 ? '<small>' + p.sources.length + '</small>' : '') +
            '</button>',
        )
        .join('') +
      '</div>' +
      '<div class="pane">' +
      [memoryPane, sourcesPane, versionsPane][tab](p) +
      '</div>'
    : start +
      '</div><div class="fresh">' +
      icon('FolderPlus') +
      '<h2>Create your first project</h2><p>Keep a separate memory for each project you work on.</p>' +
      btn('New project', 'new', 'Plus', 'primary small') +
      '</div>'
  return (
    '<div class="workspace-body ' +
    (collapsed ? 'collapsed ' : '') +
    (mobileNav ? 'drawer' : '') +
    '">' +
    sidebar() +
    '<div class="scrim" data-do="sidebar"></div><div class="work-main">' +
    body +
    '</div></div>'
  )
}
function render() {
  if (landing()) {
    $('#preview').innerHTML = workspace()
    $('.login').textContent = email ? 'Log out' : 'Log in'
    $('.login').dataset.do = email ? 'logout' : 'login'
    all('#site [data-do=signup]').forEach(
      (b) =>
        (b.textContent = email ? 'Dashboard' : b.closest('header') ? 'Get started' : 'Get started free'),
    )
  } else {
    const demo = sampleMode()
    $('#app').innerHTML =
      '<div class="app-top"><a href="#home">' +
      icon('House') +
      '<span>Home</span></a><div class="app-tag">' +
      (demo ? 'Demo workspace' : 'Local preview') +
      '</div><div>' +
      (demo
        ? btn(email ? 'Dashboard' : 'Sign up free', 'signup', '', 'primary small')
        : btn('New project', 'new', 'Plus')) +
      '</div></div><div class="workspace full">' +
      workspace() +
      '</div>'
  }
}
let mode = ''
function route() {
  if (location.hash === '#dashboard' && !email) {
    history.replaceState(null, '', '#home')
    openAuth('signup')
  }
  const next = landing() ? 'landing' : sampleMode() ? 'demo' : 'dashboard'
  if (next !== mode) {
    if (mode && dialog.open) dialog.close()
    if (next === 'dashboard') {
      projects = getSaved('ws:' + email) || []
      current = queued && projects.some((p) => p.id === current) ? current : projects[0]?.id
    } else {
      projects = demoProjects
      current = projects.some((p) => p.id === current) ? current : projects[0].id
    }
    tab = 0
    collapsed = mobileNav = false
    $('#site').hidden = !landing()
    $('#app').hidden = landing()
    if (landing()) $('#app').replaceChildren()
    mode = next
    render()
  }
  if (!landing() || ['', '#home'].includes(location.hash)) window.scrollTo({ top: 0, behavior: 'instant' })
  if (landing() && !['', '#home'].includes(location.hash)) {
    const target = document.getElementById(location.hash.slice(1))
    if (target) target.scrollIntoView({ behavior: motionOff() ? 'instant' : 'smooth' })
  }
  $('#primary').classList.remove('open')
  $('.hamburger').setAttribute('aria-expanded', 'false')
}
addEventListener('hashchange', route)
function modal(title, body, cls = '') {
  dialog.className = cls
  dialog.innerHTML =
    '<div class="dialog-wrap"><div class="dialog-head"><h2 id="dialog-title">' +
    esc(title) +
    '</h2>' +
    ib('Close', 'close', 'X') +
    '</div>' +
    body +
    '</div>'
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  dialog.querySelector('[autofocus]')?.focus({ preventScroll: true })
}
function end() {
  dialog.close()
}
const submit = (text, ic = '') =>
  '<button class="btn primary small" type="submit">' + (ic ? icon(ic) : '') + text + '</button>'
const actions = (content) => '<div class="dialog-actions">' + content + '</div>'
const cancel = btn('Cancel', 'close')
const tip = (text, ic = 'Info') => '<div class="tip">' + icon(ic) + '<span>' + esc(text) + '</span></div>'
const inline = (text, doWhat) =>
  '<button type="button" class="inline" data-do="' + doWhat + '">' + text + '</button>'
function showError(text) {
  const el = $('#form-error')
  if (el) {
    el.textContent = text
    el.hidden = false
    el.scrollIntoView({ block: 'nearest' })
  } else notify(text)
}
const errorBox = '<p class="error" role="alert" id="form-error" hidden></p>'
let pendingEmail = '',
  comingFrom = ''
function openAuth(type = 'signup', msg = '') {
  const login = type === 'login'
  if (email) {
    goSigned()
    return
  }
  comingFrom = type
  modal(
    login ? 'Welcome back' : 'Create your account',
    '<div class="auth-logo"><img src="marks/relay.svg" alt="Relay"></div>' +
      '<p>' +
      (msg ||
        (login
          ? 'Log in to open your project memories.'
          : 'Keep your projects together and take your context to any AI tool.')) +
      '</p>' +
      '<form id="auth-form"><label>Email address<input type="email" name="email" placeholder="you@example.com" value="' +
      esc(pendingEmail) +
      '" maxlength="160" autocomplete="off" required autofocus></label>' +
      errorBox +
      submit(login ? 'Continue with email' : 'Sign up with email', 'Mail') +
      '<div class="auth-preview">Frontend preview · ' +
      inline('Use sample email', 'sample-email') +
      '</div></form>' +
      '<div class="auth-bottom">' +
      (login
        ? 'New to Relay? ' + inline('Sign up', 'signup')
        : 'Already have an account? ' + inline('Log in', 'login')) +
      '</div>',
    'auth',
  )
}
function emailStep() {
  const signup = comingFrom === 'signup'
  modal(
    signup ? 'Confirm your email' : 'Check your email',
    '<div class="auth-logo">' +
      icon('MailCheck') +
      '</div><p>Preview the ' +
      (signup ? 'confirmation' : 'login') +
      ' link for <strong>' +
      esc(pendingEmail) +
      '</strong>.</p>' +
      tip(
        'This is a simulation. No email will be sent. Use sample data only. Your workspace stays in this browser tab.',
      ) +
      btn(signup ? 'Confirm email and continue' : 'Continue to Relay', 'confirm', '', 'primary') +
      '<div class="auth-bottom">' +
      inline('Change email', 'change-email') +
      '</div>',
    'auth',
  )
}
function goSigned() {
  if (!email) {
    openAuth()
    return
  }
  end()
  if (location.hash !== '#dashboard') {
    history.pushState(null, '', '#dashboard')
    route()
  }
  const task = queued
  queued = ''
  if (task === 'new' || (!project() && task === 'add')) createForm()
  else if (task && project()) handle(task)
}
function requireUser(task) {
  if (activeUser()) return true
  queued = task
  if (email) goSigned()
  else openAuth('signup', 'Sign up to add conversations, edit project memory and copy a handoff.')
  return false
}
function createForm(rename = false) {
  const p = project()
  modal(
    rename ? 'Rename project' : 'New project',
    '<p>' +
      (rename
        ? 'Change how this project appears in your workspace.'
        : 'Give this project a name. You can add conversations next.') +
      '</p><form id="project-form" data-rename="' +
      (rename ? 1 : 0) +
      '"><label>Project name<input name="name" required maxlength="52" autofocus placeholder="e.g. Portfolio redesign" value="' +
      (rename ? esc(p.name) : '') +
      '"></label>' +
      errorBox +
      actions(cancel + submit(rename ? 'Save changes' : 'Create project')) +
      '</form>',
  )
}
function switcher(search = false) {
  modal(
    search ? 'Search projects' : 'Projects',
    '<input type="search" id="query" aria-label="Search projects" placeholder="Search names and project memory" autofocus><div id="found">' +
      projectList() +
      '</div>' +
      actions(
        (project() && !search ? btn('Rename', 'rename', 'Pencil') : '') +
          btn('New project', 'new', 'Plus', 'primary small'),
      ),
  )
  $('#query').oninput = (e) => {
    const q = e.target.value.trim().toLowerCase()
    const items = all('#found .side-link')
    items.forEach(
      (b, i) =>
        (b.hidden = !(projects[i].name + ' ' + memoryText(projects[i].memory)).toLowerCase().includes(q)),
    )
    $('#no-results')?.remove()
    if (!items.some((b) => !b.hidden) && projects.length)
      $('#found').insertAdjacentHTML('beforeend', '<p id="no-results">No matching projects</p>')
  }
}
function clientPicker(i, action) {
  return (
    '<div class="clients">' +
    clients
      .map(
        (c, j) =>
          '<button type="button" data-do="' +
          action +
          '" data-id="' +
          j +
          '" aria-pressed="' +
          (i === j) +
          '">' +
          mark(j, false) +
          c +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
let sourceClient = 0,
  draft = null
function addContext() {
  draft = null
  modal(
    'Add context',
    '<p>Import a conversation into <strong>' +
      esc(project().name) +
      '</strong>.</p><form id="add-form">' +
      '<div><div class="field-label">Source</div>' +
      clientPicker(sourceClient, 'source-client') +
      '</div>' +
      '<label>Conversation title <span class="muted">(optional)</span><input name="title" maxlength="72" placeholder="e.g. Database decisions"></label>' +
      '<label>Conversation<textarea required rows="7" name="chat" id="chat" maxlength="250000" placeholder="Paste your conversation here…" autofocus></textarea></label>' +
      '<input type="file" accept=".txt,.md,.json,.markdown" id="upload" hidden><button type="button" class="drop-zone" data-do="upload">' +
      icon('FileUp') +
      '<b>Drop an export here or choose a file</b><span>TXT, Markdown or JSON · Up to 250,000 characters</span></button>' +
      tip('Local preview uses simple rules to draft your memory. Only use sample conversations.') +
      errorBox +
      actions(cancel + submit('Generate memory', 'Sparkles')) +
      '</form>',
    'large',
  )
}
function getChat(data) {
  if (typeof data === 'string') return data
  if (!data || typeof data !== 'object') return ''
  if (Array.isArray(data)) return data.map(getChat).filter(Boolean).join('\n')
  if (data.mapping) return getChat(Object.values(data.mapping).map((x) => x.message))
  for (const k of [
    'chat_messages',
    'messages',
    'text',
    'parts',
    'content',
    'conversation',
    'message',
    'value',
  ]) {
    if (data[k] != null) {
      const res = getChat(data[k])
      if (res) return res
    }
  }
  return ''
}
async function readFile(file) {
  if (!file || !activeUser()) return
  const form = $('#add-form')
  if (!form) return
  if (!/\.(txt|md|markdown|json)$/i.test(file.name))
    return showError('Choose a TXT, Markdown or JSON file.')
  if (file.size > 1000000) return showError('This export is too large. Try one conversation at a time.')
  try {
    let t = await file.text()
    if (/\.json$/i.test(file.name)) t = getChat(JSON.parse(t))
    if (!t.trim()) return showError('No conversation text found. Try pasting the messages instead.')
    if (t.length > 250000) return showError('Choose an export under 250,000 characters.')
    if (form !== $('#add-form')) return
    form.chat.value = t
    if (!form.elements.namedItem('title').value)
      form.elements.namedItem('title').value = file.name.replace(/\.[^.]+$/, '').slice(0, 72)
    $('#form-error').hidden = true
    form.querySelector('.drop-zone b').textContent = file.name
  } catch {
    showError('Could not read that export. Try pasting the chat instead.')
  }
}
function mask(text) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email hidden]')
    .replace(/\b(?:sk-(?:proj-)?|ghp_|github_pat_|AKIA|AIza)[\w-]{12,}/g, '[key hidden]')
    .replace(
      /((?:\b[\w-]{0,48}(?:password|secret|api[_ -]?key|token))["']?\s*[:=]\s*["']?|Bearer\s+)[^\s"',}]+/gi,
      '$1[hidden]',
    )
}
const known = [
  'Next.js',
  'TypeScript',
  'React',
  'Supabase',
  'Tailwind CSS',
  'Vercel',
  'JavaScript',
  'PostgreSQL',
  'Python',
  'Node.js',
  'Firebase',
  'Django',
  'MySQL',
  'MongoDB',
  'Docker',
  'Vite',
  'Figma',
  'Java',
  'Flutter',
  'FastAPI',
  'Vue',
  'Redis',
  'Express',
  'Angular',
  'Rust',
  'Golang',
  'Framer Motion',
]
function summarize(text, prior) {
  const lines = text
    .replace(/\r/g, '')
    .split(/\n+|(?<=[.!?])\s+/)
    .map((l) => l.replace(/^[*#\s>•-]+|^(user|assistant|chatgpt|claude|gemini|cursor)\s*:\s*/gi, '').trim())
    .filter((x) => x.length > 2)
  const m = [[], [], [], [], []]
  for (const l of lines) {
    const ix =
      /\b(next steps?|todo|to do|pending|still need|to-do|need to|up next|remaining|next(?![.]js)|should add|please|implement)\b/i.test(
        l,
      )
        ? 4
        : /\b(error|failed|fails|issue|bug|fix|broken|problem|crash|blocked|not working|doesn.t work|unable|stuck|exception)\b/i.test(
              l,
            )
          ? 3
          : /\b(decided|decision|agreed|chose|chosen|instead|must|use|using|switched|avoid|keep|adopted|selected)\b/i.test(
                l,
              )
            ? 2
            : 0
    if (m[ix].length < 6) m[ix].push(l.slice(0, 465))
  }
  const stack = known.filter((k) =>
    new RegExp('(?:^|[^a-z0-9])' + k.replaceAll('.', '\\.') + '(?:$|[^a-z0-9])', 'i').test(text),
  )
  m[0] = (m[0].length ? m[0] : lines.length ? [lines[0]] : [text]).slice(0, 2)
  m[1] = [
    ...prior[1]
      .split(/[,;\n]/)
      .map((q) => q.trim())
      .filter(Boolean),
    ...stack,
  ]
  return m.map((lines, i) =>
    [...new Set([...(i !== 1 ? prior[i].split('\n').filter(Boolean) : []), ...lines])].join(
      i === 1 ? ', ' : '\n',
    ),
  )
}
function conflict(m) {
  const t = memoryText(m)
  return [
    'Supabase',
    'Firebase',
    'React',
    'Docker',
    'Tailwind',
    'Next.js',
    'Vercel',
    'PostgreSQL',
    'JavaScript',
    'TypeScript',
  ].some((k) => {
    let pos = false,
      neg = false
    for (const l of t.split(/[\n.!?] |\n/)) {
      if (!l.toLowerCase().includes(k.toLowerCase())) continue
      if (/avoid|instead of|don't|do not|never|without|stop using/i.test(l)) neg = true
      else pos = true
    }
    return pos && neg
  })
}
function editMemory(mem = project().memory, focus = 0) {
  const review = !!draft
  modal(
    review ? 'Review project memory' : 'Edit project memory',
    '<p>' +
      (review
        ? 'Check the draft before saving it to your project.'
        : 'Update your memory. Saving creates a new version.') +
      '</p><form id="edit-form">' +
      (review && draft.hidden
        ? tip(
            'Possible sensitive details were masked before import. Check the remaining text carefully.',
            'ShieldCheck',
          )
        : '') +
      (conflict(mem)
        ? tip(
            'Some instructions may disagree about the tech stack. Check the decisions before saving.',
            'TriangleAlert',
          )
        : '') +
      meta
        .map(
          ([label], i) =>
            '<label>' +
            label +
            '<textarea name="m' +
            i +
            '" rows="' +
            (i === 1 ? 1 : 3) +
            '" ' +
            (i === focus && !review ? 'autofocus' : '') +
            ' placeholder="' +
            (i === 1 ? 'Separate technologies with commas' : 'Add ' + label.toLowerCase()) +
            '">' +
            esc(mem[i]) +
            '</textarea></label>',
        )
        .join('') +
      errorBox +
      actions(cancel + submit('Save memory', 'Check')) +
      '</form>',
    'large',
  )
}
function snapshot(p, title) {
  p.versions.unshift({ m: [...p.memory], title, date: today() })
  save()
}
function memoryBlock(m) {
  return m
    .map((x, i) =>
      x ? '<section class="block"><b>' + meta[i][0] + '</b><p>' + esc(x) + '</p></section>' : '',
    )
    .join('')
}
function viewVersion(i) {
  const v = project().versions[i]
  modal(
    'Version ' + (project().versions.length - i),
    '<p>' +
      esc(v.title) +
      ' · ' +
      v.date +
      '</p>' +
      memoryBlock(v.m) +
      actions(
        btn('Close', 'close') +
          (i ? btn('Restore version', 'restore', 'RotateCcw', 'primary small', 'data-id="' + i + '"') : ''),
      ),
    'large',
  )
}
function showSource(id) {
  const s = project().sources.find((s) => s.id === id)
  modal(
    s.name,
    '<div class="source-meta">' +
      mark(s.client, false) +
      clients[s.client] +
      ' · ' +
      s.date +
      (s.date === 'Sample' ? ' excerpt' : '') +
      '</div><div class="read-text">' +
      esc(s.text) +
      '</div>' +
      actions(btn('Close', 'close')),
    'large',
  )
}
function handoffData() {
  const p = project(),
    data = {},
    title = mask(p.name)
  const brief = [
    'Continue this project from the context below. Start with the next unfinished task.',
    'Review the project context below, then help with the next open task. Flag assumptions before proceeding.',
    'Use this project brief to suggest the next concrete step. Preserve the decisions already made.',
    'Check this project brief against the codebase. Before editing, identify the relevant files and implement the next task.',
  ][destination]
  let hidden = title !== p.name
  p.memory.forEach((x, i) => {
    if (!selected[i] || !x) return
    const safe = mask(x)
    if (safe !== x) hidden = true
    data[meta[i][0]] = safe
  })
  const md = outputType === 'Markdown'
  const text =
    outputType === 'JSON'
      ? JSON.stringify(
          { project: title, target: clients[destination], instruction: brief, memory: data },
          null,
          2,
        )
      : (md ? '# ' : '') +
        title +
        '\n\n' +
        brief +
        '\n\n' +
        Object.entries(data)
          .map(([k, x]) => (md ? '## ' : '') + k + '\n' + x)
          .join('\n\n')
  return { text, hidden, empty: Object.keys(data).length === 0 }
}
function handoff(initial = true) {
  const p = project()
  if (!memoryText(p.memory)) {
    addContext()
    return
  }
  if (initial) {
    selected = sampleSelect ? [true, ...sampleSelect] : p.memory.map(Boolean)
    sampleSelect = null
    outputType = 'Markdown'
  }
  modal(
    'Create handoff',
    '<p>Prepare the context for <strong>' +
      esc(p.name) +
      '</strong>. Paste it into your next chat.</p>' +
      '<div class="field-label">Destination</div>' +
      clientPicker(destination, 'dest') +
      '<div class="pick-fields">' +
      p.memory
        .map((x, i) =>
          x
            ? '<label class="form-check"><input type="checkbox" name="pick" data-id="' +
              i +
              '" ' +
              (selected[i] ? 'checked' : '') +
              '>' +
              meta[i][0] +
              '</label>'
            : '',
        )
        .join('') +
      '</div>' +
      '<div class="between"><div class="formats">' +
      ['Markdown', 'JSON', 'Plain text']
        .map(
          (x) =>
            '<button type="button" data-do="format" data-id="' +
            x +
            '" aria-pressed="' +
            (outputType === x) +
            '">' +
            x +
            '</button>',
        )
        .join('') +
      '</div><small class="muted" id="tokens"></small></div>' +
      '<textarea id="handoff-text" readonly rows="10" aria-label="Handoff preview"></textarea><div id="warning"></div>' +
      actions(
        btn('Download', 'download', 'Download') + btn('Copy handoff', 'copy', 'Copy', 'primary small'),
      ),
    'large',
  )
  updateHandoff()
}
function updateHandoff() {
  const { text, hidden, empty } = handoffData()
  $('#handoff-text').value = empty ? 'Select at least one section.' : text
  $('#tokens').textContent = empty ? '' : '~' + number(tokens(text)) + ' tokens'
  $('#warning').innerHTML = hidden
    ? tip('Possible sensitive details were masked. Check the preview before sharing.', 'ShieldCheck')
    : tip('Review the text for private details before sharing.', 'ShieldCheck')
  all('[data-do="copy"],[data-do="download"]').forEach((b) => (b.disabled = empty))
}
async function copyHandoff() {
  const { text, empty } = handoffData()
  if (empty) return
  let ok = false
  try {
    await navigator.clipboard.writeText(text)
    ok = true
  } catch {
    $('#handoff-text').select()
    try {
      ok = document.execCommand('copy')
    } catch {}
  }
  if (ok) {
    const b = $('[data-do="copy"]')
    if (b) {
      b.innerHTML = icon('Check') + 'Copied'
      setTimeout(() => {
        b.innerHTML = icon('Copy') + 'Copy handoff'
      }, 2200)
    }
  } else
    $('#warning').innerHTML = tip(
      'Select the text and copy it using your browser. Clipboard access is unavailable here.',
    )
}
function download() {
  const { text, empty } = handoffData()
  if (empty) return
  const format = {
    Markdown: ['md', 'text/markdown'],
    JSON: ['json', 'application/json'],
    'Plain text': ['txt', 'text/plain'],
  }[outputType]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: format[1] + ';charset=utf-8' }))
  a.download =
    (mask(project().name)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-') || 'relay') +
    '-handoff.' +
    format[0]
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2500)
}
function handle(action, id, b) {
  const p = project()
  if (
    ['add', 'edit', 'new', 'rename', 'handoff', 'restore', 'copy', 'download'].includes(action) &&
    !requireUser(action === 'restore' ? '' : action)
  )
    return
  switch (action) {
    case 'menu':
      b.setAttribute('aria-expanded', $('#primary').classList.toggle('open'))
      break
    case 'close':
      end()
      break
    case 'demo':
      location.hash = 'demo'
      break
    case 'login':
    case 'signup':
      openAuth(action)
      break
    case 'sample-email':
      $('#auth-form input').value = 'demo@example.com'
      $('#auth-form input').focus()
      break
    case 'confirm': {
      if (!pendingEmail) break
      const isNew = !getSaved('ws:' + pendingEmail)
      email = pendingEmail
      pendingEmail = ''
      putSaved('session', email)
      if (isNew) {
        const seed = sampleProjects()
        seed.sort((a, b) => (a.id === current ? -1 : b.id === current ? 1 : 0))
        putSaved('ws:' + email, seed)
      }
      goSigned()
      break
    }
    case 'change-email':
      openAuth(comingFrom)
      break
    case 'logout': {
      end()
      putSaved('session', null)
      email = null
      pendingEmail = ''
      queued = ''
      current = 'hive'
      projects = demoProjects
      draft = null
      history.replaceState(null, '', '#home')
      mode = ''
      route()
      notify('Logged out of this preview')
      break
    }
    case 'sidebar':
      if (matchMedia('(max-width:850px)').matches) {
        mobileNav = !mobileNav
        collapsed = false
      } else collapsed = !collapsed
      render()
      break
    case 'project':
      end()
      current = id
      mobileNav = false
      tab = 0
      render()
      break
    case 'tab':
      tab = Number(id)
      render()
      break
    case 'new':
      createForm()
      break
    case 'rename':
      createForm(true)
      break
    case 'switcher':
    case 'search':
      switcher(action === 'search')
      break
    case 'add':
      addContext()
      break
    case 'source-client':
      sourceClient = Number(id)
      all('[data-do=source-client]').forEach((el) => el.setAttribute('aria-pressed', el === b))
      break
    case 'upload':
      $('#upload').click()
      break
    case 'edit':
      draft = null
      editMemory(p.memory, Number(id || 0))
      break
    case 'source':
      showSource(id)
      break
    case 'version':
      viewVersion(Number(id))
      break
    case 'restore': {
      p.memory = [...p.versions[id].m]
      snapshot(p, 'Restored version ' + (p.versions.length - Number(id)))
      tab = 0
      end()
      render()
      notify('Version restored')
      break
    }
    case 'map':
      modal(
        'Context map',
        '<p>Choose a connected tool to see its sources or prepare a new handoff.</p>' +
          sampleGraph(p) +
          '<div class="map-info">' +
          clients
            .map(
              (n, i) =>
                '<button data-do="node" data-id="' +
                i +
                '">' +
                mark(i, false) +
                n +
                '<small>' +
                ((x) => (x ? x + (x === 1 ? ' source' : ' sources') : 'Create handoff'))(
                  p.sources.filter((s) => s.client === i).length,
                ) +
                '</small></button>',
            )
            .join('') +
          '</div>',
        'large map-modal',
      )
      break
    case 'node': {
      const sources = p.sources.filter((s) => s.client === Number(id))
      if (sources.length)
        modal(
          clients[id] + ' sources',
          sources
            .map(
              (s) =>
                '<button data-do="source" data-id="' +
                s.id +
                '" class="record">' +
                mark(s.client, false) +
                '<span>' +
                esc(s.name) +
                '</span>' +
                icon('ChevronRight') +
                '</button>',
            )
            .join('') +
            actions(btn('Create handoff', 'to-client', 'Send', 'primary small', 'data-id="' + id + '"')),
        )
      else {
        destination = Number(id)
        handle('handoff')
      }
      break
    }
    case 'to-client':
      destination = Number(id)
      handle('handoff')
      break
    case 'handoff':
      handoff()
      break
    case 'dest':
    case 'format': {
      if (action === 'dest') destination = Number(id)
      else outputType = id
      all('dialog [data-do=' + action + ']').forEach((el) => el.setAttribute('aria-pressed', el === b))
      updateHandoff()
      break
    }
    case 'copy':
      copyHandoff()
      break
    case 'download':
      download()
      break
    case 'copy-sample': {
      current = 'hive'
      destination = 1
      const pref = all('#options input').map((x) => x.checked)
      queued = 'handoff'
      sampleSelect = pref
      if (email) goSigned()
      else openAuth('signup', 'Sign up to copy your Hive sample handoff for Claude.')
      break
    }
    case 'help':
      modal(
        'Using Relay',
        '<div class="block"><b>Add context</b><p>Choose a project and paste a chat or drop a TXT, Markdown or JSON export. Review the draft and save it.</p></div><div class="block"><b>Switch AI tools</b><p>Select Create handoff, choose a destination and copy the brief into a new chat. You can also download a file.</p></div><div class="block"><b>Track changes</b><p>Use History to review and restore versions. Press Ctrl K or ⌘ K to search your projects.</p></div>' +
          tip(
            'Sample projects are read-only until signup. This preview keeps data only in this browser tab.',
          ),
      )
      break
    case 'settings':
      modal(
        'Workspace settings',
        '<div class="block"><b>' +
          (activeUser() ? esc(email) : 'Demo workspace') +
          '</b><p>' +
          (activeUser()
            ? 'Preview account · This tab only'
            : 'Sign up to create projects, save changes and export handoffs.') +
          '</p></div>' +
          (activeUser()
            ? '<div class="field-label">Default handoff destination</div>' +
              clientPicker(destination, 'pref')
            : '') +
          tip(
            'This frontend preview simulates sign-in. Use sample data only. Closing the tab can clear all changes.',
          ) +
          actions(
            activeUser()
              ? btn('Log out', 'logout', 'LogOut') + btn('Done', 'close', '', 'primary small')
              : btn(email ? 'Open dashboard' : 'Sign up free', 'signup', '', 'primary small'),
          ),
      )
      break
    case 'pref':
      destination = Number(id)
      all('[data-do=pref]').forEach((el) => el.setAttribute('aria-pressed', el === b))
      putSaved('destination', destination)
      break
  }
}
function onSubmit(e) {
  e.preventDefault()
  const form = e.target,
    fd = new FormData(form),
    get = (k) => String(fd.get(k) || '').trim()
  if (form.id === 'auth-form') {
    pendingEmail = get('email').toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pendingEmail)) return showError('Enter a valid email address.')
    if (comingFrom === 'login' && !getSaved('ws:' + pendingEmail))
      return showError('No preview account for this email in this tab. Choose Sign up below.')
    emailStep()
    return
  }
  if (!activeUser()) return
  const p = project()
  if (form.id === 'project-form') {
    const name = get('name'),
      rename = form.dataset.rename === '1'
    if (!name) return showError('Enter a name for this project.')
    if (projects.some((x) => x.name.toLowerCase() === name.toLowerCase() && (!rename || p.id !== x.id)))
      return showError('You already have a project with that name.')
    if (rename) p.name = name
    else {
      current = uid()
      projects.unshift({
        name,
        id: current,
        memory: ['', '', '', '', ''],
        sources: [],
        versions: [],
        count: 0,
        logo: 3 + (projects.length % 3),
      })
    }
    save()
    tab = 0
    mobileNav = false
    end()
    render()
    notify(rename ? 'Project renamed' : 'Project created')
  } else if (form.id === 'add-form') {
    const raw = get('chat'),
      text = mask(raw)
    if (!text) return showError('Paste a conversation or upload a file first.')
    draft = {
      id: uid(),
      text,
      client: sourceClient,
      name: mask(get('title')) || clients[sourceClient] + ' conversation ' + (p.sources.length + 1),
      date: today(),
      hidden: text !== raw,
    }
    const result = summarize(text, p.memory)
    modal(
      'Organizing your conversation',
      '<div class="busy">' +
        icon('Sparkles') +
        '<p>Drafting your project memory…</p><div><i></i></div></div>',
    )
    const job = ++activity
    setTimeout(
      () => {
        if (job === activity && dialog.open && $('.busy')) editMemory(result)
      },
      motionOff() ? 0 : 840,
    )
  } else if (form.id === 'edit-form') {
    const memory = meta.map((_, i) => get('m' + i))
    if (!memory.some(Boolean)) return showError('Enter some project details to save a memory.')
    if (draft) {
      p.sources.unshift(draft)
      p.count += tokens(draft.text)
    }
    p.memory = memory
    snapshot(p, draft ? draft.name : 'Edited project memory')
    draft = null
    tab = 0
    end()
    render()
    notify('Project memory saved')
  }
}
const motionOff = () => matchMedia('(prefers-reduced-motion:reduce)').matches
dialog.addEventListener('submit', onSubmit)
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) end()
  }
})
dialog.addEventListener('close', () => {
  if (!dialog.open) {
    activity++
    queued = ''
    pendingEmail = ''
    draft = null
    sampleSelect = null
    dialog.innerHTML = ''
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (mobileNav && !dialog.open) {
      mobileNav = false
      render()
    }
    $('#primary').classList.remove('open')
    $('.hamburger').setAttribute('aria-expanded', 'false')
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !dialog.open) {
    e.preventDefault()
    switcher(true)
  }
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (!e.target.closest('.navbar')) {
    $('#primary').classList.remove('open')
    $('.hamburger').setAttribute('aria-expanded', 'false')
  }
  if (b && !b.disabled) handle(b.dataset.do, b.dataset.id, b)
})
document.addEventListener('change', (e) => {
  const b = e.target
  if (b.name === 'pick') {
    selected[Number(b.dataset.id)] = b.checked
    updateHandoff()
  }
  if (b.id === 'upload') readFile(b.files[0])
  if (b.closest('#options')) refreshSample()
})
document.addEventListener('dragover', (e) => {
  if (!e.dataTransfer.types.includes('Files')) return
  e.preventDefault()
  e.target.closest('.drop-zone')?.classList.add('dragging')
})
document.addEventListener('dragleave', (e) => e.target.closest('.drop-zone')?.classList.remove('dragging'))
document.addEventListener('drop', (e) => {
  if (!e.dataTransfer.files.length) return
  e.preventDefault()
  all('.dragging').forEach((t) => t.classList.remove('dragging'))
  if (!e.target.closest('.drop-zone')) return
  if (!requireUser('add')) return
  if (!$('#add-form')) addContext()
  readFile(e.dataTransfer.files[0])
})
let sampleSelect = null
const sampleFields = [1, 2, 3, 4]
$('#options').innerHTML = sampleFields
  .map((i) => '<label><input type="checkbox" checked>' + meta[i][0] + '</label>')
  .join('')
function refreshSample() {
  const values = [true, ...all('#options input').map((x) => x.checked)]
  $('#excerpt').innerHTML = samples[0].memory
    .map((x, i) => (values[i] ? '<div><b>' + meta[i][0] + '</b><br>' + esc(x) + '</div>' : ''))
    .join('')
  $('#estimate').textContent = '~' + tokens($('#excerpt').innerText) + ' tokens'
}
destination = getSaved('destination') ?? 1
refreshSample()
route()
