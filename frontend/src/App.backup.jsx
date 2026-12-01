import './App.css';
import { useMemo, useState } from 'react'
import {
  LayoutDashboard, ListTodo, CheckCircle2, Settings,
  Search, Plus, Bell, ChevronDown, MoreHorizontal,
  CalendarDays, Clock3, ArrowUpRight, X, Menu,
  Circle, CircleDot, Check, Trash2
} from 'lucide-react'

const initialTasks = [
  { id: 1, title: 'Complete project proposal', description: 'Prepare the final proposal document', status: 'In Progress', priority: 'High', date: '2026-12-02' },
  { id: 2, title: 'Design dashboard interface', description: 'Create the monochrome dashboard layout', status: 'Completed', priority: 'Medium', date: '2026-12-01' },
  { id: 3, title: 'Review database structure', description: 'Check tables and relationships', status: 'Pending', priority: 'High', date: '2026-12-04' },
  { id: 4, title: 'Prepare presentation slides', description: 'Create slides for the team meeting', status: 'In Progress', priority: 'Medium', date: '2026-12-05' },
  { id: 5, title: 'Update documentation', description: 'Document API endpoints and features', status: 'Pending', priority: 'Low', date: '2026-12-08' },
  { id: 6, title: 'Test authentication flow', description: 'Verify login and registration', status: 'Completed', priority: 'High', date: '2026-11-29' },
]

const filters = ['All Tasks', 'In Progress', 'Pending', 'Completed']

function App() {
  const [tasks, setTasks] = useState(initialTasks)
  const [activeFilter, setActiveFilter] = useState('All Tasks')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '', description: '', priority: 'Medium', date: ''
  })

  const stats = [
    { label: 'Total Tasks', value: tasks.length, icon: ListTodo },
    { label: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length, icon: Clock3 },
    { label: 'Completed', value: tasks.filter(t => t.status === 'Completed').length, icon: CheckCircle2 },
    { label: 'Pending', value: tasks.filter(t => t.status === 'Pending').length, icon: Circle },
  ]

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = activeFilter === 'All Tasks' || task.status === activeFilter
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  }), [tasks, activeFilter, search])

  function addTask(e) {
    e.preventDefault()
    if (!newTask.title.trim()) return
    setTasks(prev => [{
      ...newTask,
      id: Date.now(),
      status: 'Pending'
    }, ...prev])
    setNewTask({ title: '', description: '', priority: 'Medium', date: '' })
    setShowModal(false)
  }

  function cycleStatus(id) {
    const order = ['Pending', 'In Progress', 'Completed']
    setTasks(prev => prev.map(task => {
      if (task.id !== id) return task
      return { ...task, status: order[(order.indexOf(task.status) + 1) % 3] }
    }))
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(task => task.id !== id))
  }

  return (
    <div className="app-shell">
      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}

      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Check size={19} strokeWidth={3} /></div>
          <span>taskflow<span className="brand-dot">.</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}><X size={20} /></button>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-menu">
          <button className="nav-item active">
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button className="nav-item" onClick={() => { setActiveFilter('All Tasks'); setMobileMenu(false) }}>
            <ListTodo size={18} /> My Tasks
            <span className="nav-count">{tasks.length}</span>
          </button>
          <button className="nav-item" onClick={() => { setActiveFilter('Completed'); setMobileMenu(false) }}>
            <CheckCircle2 size={18} /> Completed
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><ArrowUpRight size={17} /></div>
            <strong>Stay focused.</strong>
            <p>Small steps every day lead to big results.</p>
          </div>
          <button className="nav-item settings-item"><Settings size={18} /> Settings</button>
          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-info">
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>
            <MoreHorizontal size={19} className="profile-more" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}><Menu size={21} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>Dashboard</strong></div>
          <div className="topbar-actions">
            <button className="icon-button notification"><Bell size={19} /><i /></button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">MONDAY, NOVEMBER 30, 2026</div>
              <h1>Good afternoon<span>.</span></h1>
              <p>Here's what's happening with your tasks today.</p>
            </div>
            <button className="primary-button" onClick={() => setShowModal(true)}>
              <Plus size={18} /> Create task
            </button>
          </section>

          <section className="stats-grid">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div className="stat-card" key={stat.label}>
                  <div className="stat-top">
                    <span>{stat.label}</span>
                    <div className={`stat-icon stat-icon-${index}`}><Icon size={18} /></div>
                  </div>
                  <div className="stat-number">{stat.value.toString().padStart(2, '0')}</div>
                  <div className="stat-foot">
                    <span>{index === 0 ? 'Tasks in your workspace' : 'Current task count'}</span>
                  </div>
                </div>
              )
            })}
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">YOUR WORKSPACE</div>
                <h2>My Tasks</h2>
                <p>Manage and track your daily activities.</p>
              </div>
              <button className="secondary-button" onClick={() => setShowModal(true)}>
                <Plus size={17} /> Add task
              </button>
            </div>

            <div className="task-toolbar">
              <div className="filter-tabs">
                {filters.map(filter => (
                  <button
                    key={filter}
                    className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                    {filter === 'All Tasks' && <span>{tasks.length}</span>}
                  </button>
                ))}
              </div>
              <label className="search-box">
                <Search size={17} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." />
              </label>
            </div>

            <div className="task-list">
              <div className="task-list-header">
                <span>TASK NAME</span>
                <span>PRIORITY</span>
                <span>STATUS</span>
                <span>DUE DATE</span>
                <span></span>
              </div>

              {visibleTasks.length ? visibleTasks.map(task => (
                <div className="task-row" key={task.id}>
                  <div className="task-name">
                    <button className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`} onClick={() => cycleStatus(task.id)}>
                      {task.status === 'Completed' ? <Check size={13} /> : <span />}
                    </button>
                    <div>
                      <strong className={task.status === 'Completed' ? 'task-done' : ''}>{task.title}</strong>
                      <p>{task.description}</p>
                    </div>
                  </div>
                  <div className="priority-cell">
                    <span className={`priority-dot priority-${task.priority.toLowerCase()}`} />
                    {task.priority}
                  </div>
                  <div><span className={`status-pill status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></div>
                  <div className="date-cell"><CalendarDays size={15} /> {task.date || 'No date'}</div>
                  <div className="task-actions">
                    <button title="Change status" onClick={() => cycleStatus(task.id)}><CircleDot size={17} /></button>
                    <button title="Delete task" onClick={() => deleteTask(task.id)}><Trash2 size={16} /></button>
                  </div>
                </div>
              )) : (
                <div className="empty-state">
                  <ListTodo size={30} />
                  <strong>No tasks found</strong>
                  <p>Try another filter or create a new task.</p>
                </div>
              )}
            </div>
            <div className="list-footer">
              Showing <strong>{visibleTasks.length}</strong> of <strong>{tasks.length}</strong> tasks
            </div>
          </section>

          <footer className="page-footer">© 2026 TaskFlow. Keep moving forward.</footer>
        </div>
      </main>

      {showModal && (
        <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowModal(false) }}>
          <form className="task-modal" onSubmit={addTask}>
            <div className="modal-heading">
              <div><span className="eyebrow">NEW TASK</span><h2>Create a task</h2></div>
              <button type="button" className="icon-button" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <label>Task title<input required autoFocus placeholder="What needs to be done?" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} /></label>
            <label>Description<textarea placeholder="Add some details..." rows="3" value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} /></label>
            <div className="modal-fields">
              <label>Priority<select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label>Due date<input type="date" value={newTask.date} onChange={e => setNewTask({ ...newTask, date: e.target.value })} /></label>
            </div>
            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="primary-button"><Plus size={17} /> Create task</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App

