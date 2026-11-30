
import './App.css'
import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import Auth from './Auth'

import {
  LayoutDashboard,
  ListTodo,
  CheckCircle2,
  Settings,
  Search,
  Plus,
  Bell,
  MoreHorizontal,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  X,
  Menu,
  Circle,
  CircleDot,
  Check,
  Trash2,
  LogOut
} from 'lucide-react'

const filters = ['All Tasks', 'In Progress', 'Pending', 'Completed']

// Convert database tasks into the format used by the dashboard
function formatTask(task) {
  return {
    ...task,
    date: task.due_date
      ? String(task.due_date).slice(0, 10)
      : '',
    time: task.due_time
      ? String(task.due_time).slice(0, 5)
      : ''
  }
}

// Main application: checks whether the user is logged in
function App() {
  const [user, setUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    async function checkSession() {
      try {
        const result = await api.me()
        setUser(result.user)
      } catch {
        setUser(null)
      } finally {
        setCheckingSession(false)
      }
    }

    checkSession()
  }, [])

  if (checkingSession) {
    return (
      <div className="auth-page">
        <div>Loading TaskFlow...</div>
      </div>
    )
  }

  if (!user) {
    return <Auth onLogin={setUser} />
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => setUser(null)}
    />
  )
}

// Dashboard
function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [taskError, setTaskError] = useState('')

  const [activeFilter, setActiveFilter] = useState('All Tasks')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [savingTask, setSavingTask] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    date: '',
    time: ''
  })

  // Load tasks from PostgreSQL
  async function loadTasks() {
    try {
      setTaskError('')

      const result = await api.getTasks()

      setTasks(result.tasks.map(formatTask))
    } catch (error) {
      setTaskError(error.message)
    } finally {
      setLoadingTasks(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  // Dashboard statistics
  const stats = [
    {
      label: 'Total Tasks',
      value: tasks.length,
      icon: ListTodo
    },
    {
      label: 'In Progress',
      value: tasks.filter(t => t.status === 'In Progress').length,
      icon: Clock3
    },
    {
      label: 'Completed',
      value: tasks.filter(t => t.status === 'Completed').length,
      icon: CheckCircle2
    },
    {
      label: 'Pending',
      value: tasks.filter(t => t.status === 'Pending').length,
      icon: Circle
    }
  ]

  // Search and filter
  const visibleTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesFilter =
        activeFilter === 'All Tasks' ||
        task.status === activeFilter

      const matchesSearch =
        `${task.title} ${task.description || ''}`
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesFilter && matchesSearch
    })
  }, [tasks, activeFilter, search])

  // Create a task in PostgreSQL
  async function addTask(e) {
    e.preventDefault()

    if (!newTask.title.trim()) return

    setSavingTask(true)
    setTaskError('')

    try {
      const result = await api.createTask({
        title: newTask.title.trim(),
        description: newTask.description.trim() || null,
        priority: newTask.priority,
        status: 'Pending',
        due_date: newTask.date || null,
        due_time: newTask.time || null
      })

      setTasks(prev => [
        formatTask(result.task),
        ...prev
      ])

      setNewTask({
        title: '',
        description: '',
        priority: 'Medium',
        date: '',
        time: ''
      })

      setShowModal(false)
    } catch (error) {
      setTaskError(error.message)
    } finally {
      setSavingTask(false)
    }
  }

  // Update task status in PostgreSQL
  async function cycleStatus(id) {
    const order = [
      'Pending',
      'In Progress',
      'Completed'
    ]

    const task = tasks.find(t => t.id === id)

    if (!task) return

    const nextStatus =
      order[(order.indexOf(task.status) + 1) % order.length]

    try {
      setTaskError('')

      const result = await api.updateStatus(id, nextStatus)

      setTasks(prev =>
        prev.map(t =>
          t.id === id
            ? formatTask(result.task)
            : t
        )
      )
    } catch (error) {
      setTaskError(error.message)
    }
  }

  // Delete task from PostgreSQL
  async function deleteTask(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmed) return

    try {
      setTaskError('')

      await api.deleteTask(id)

      setTasks(prev =>
        prev.filter(task => task.id !== id)
      )
    } catch (error) {
      setTaskError(error.message)
    }
  }

  // Logout
  async function handleLogout() {
    try {
      setLogoutError('')
      await api.logout()
      onLogout()
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  const userInitial =
    user?.full_name?.charAt(0)?.toUpperCase() || 'U'

  const today = new Date()

  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).toUpperCase()

  const hour = today.getHours()

  const greeting =
    hour < 12
      ? 'Good morning'
      : hour < 18
        ? 'Good afternoon'
        : 'Good evening'

  return (
    <div className="app-shell">

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>

        <div className="brand">
          <div className="brand-icon">
            <Check size={19} strokeWidth={3} />
          </div>

          <span>
            taskflow<span className="brand-dot">.</span>
          </span>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="nav-menu">

          <button className="nav-item active">
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => {
              setActiveFilter('All Tasks')
              setMobileMenu(false)
            }}
          >
            <ListTodo size={18} />
            My Tasks

            <span className="nav-count">
              {tasks.length}
            </span>
          </button>

          <button
            className="nav-item"
            onClick={() => {
              setActiveFilter('Completed')
              setMobileMenu(false)
            }}
          >
            <CheckCircle2 size={18} />
            Completed
          </button>

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-tip">
            <div className="tip-icon">
              <ArrowUpRight size={17} />
            </div>

            <strong>Stay focused.</strong>

            <p>
              Small steps every day lead to big results.
            </p>
          </div>

          <button className="nav-item settings-item">
            <Settings size={18} />
            Settings
          </button>

          <div className="profile">
            <div className="avatar">
              {userInitial}
            </div>

            <div className="profile-info">
              <strong>
                {user.full_name}
              </strong>

              <span>
                Personal account
              </span>
            </div>

            <button
              title="Log out"
              onClick={handleLogout}
              className="profile-more"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <LogOut size={18} />
            </button>
          </div>

        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        {/* Top bar */}
        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="topbar-actions">

            <button className="icon-button notification">
              <Bell size={19} />
              <i />
            </button>

            <div className="top-avatar">
              {userInitial}
            </div>

          </div>
        </header>

        <div className="page-content">

          {/* Welcome section */}
          <section className="welcome-row">

            <div>
              <div className="eyebrow">
                {formattedDate}
              </div>

              <h1>
                {greeting}<span>.</span>
              </h1>

              <p>
                Here's what's happening with your tasks today.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowModal(true)}
            >
              <Plus size={18} />
              Create task
            </button>

          </section>

          {/* Error messages */}
          {(taskError || logoutError) && (
            <div
              style={{
                padding: '12px 16px',
                marginBottom: '18px',
                background: '#fff0f0',
                color: '#c0392b',
                borderRadius: '8px',
                fontSize: '13px'
              }}
            >
              {taskError || logoutError}
            </div>
          )}

          {/* Statistics */}
          <section className="stats-grid">

            {stats.map((stat, index) => {
              const Icon = stat.icon

              return (
                <div className="stat-card" key={stat.label}>

                  <div className="stat-top">
                    <span>{stat.label}</span>

                    <div className={`stat-icon stat-icon-${index}`}>
                      <Icon size={18} />
                    </div>
                  </div>

                  <div className="stat-number">
                    {stat.value.toString().padStart(2, '0')}
                  </div>

                  <div className="stat-foot">
                    <span>
                      {index === 0
                        ? 'Tasks in your workspace'
                        : 'Current task count'}
                    </span>
                  </div>

                </div>
              )
            })}

          </section>

          {/* Tasks section */}
          <section className="tasks-section">

            <div className="section-heading">

              <div>
                <div className="eyebrow">
                  YOUR WORKSPACE
                </div>

                <h2>My Tasks</h2>

                <p>
                  Manage and track your daily activities.
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setShowModal(true)}
              >
                <Plus size={17} />
                Add task
              </button>

            </div>

            {/* Filters and search */}
            <div className="task-toolbar">

              <div className="filter-tabs">

                {filters.map(filter => (
                  <button
                    key={filter}
                    className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}

                    {filter === 'All Tasks' && (
                      <span>{tasks.length}</span>
                    )}
                  </button>
                ))}

              </div>

              <label className="search-box">
                <Search size={17} />

                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                />
              </label>

            </div>

            {/* Task list */}
            <div className="task-list">

              <div className="task-list-header">
                <span>TASK NAME</span>
                <span>PRIORITY</span>
                <span>STATUS</span>
                <span>DUE DATE</span>
                <span></span>
              </div>

              {loadingTasks ? (

                <div className="empty-state">
                  <Clock3 size={30} />
                  <strong>Loading tasks...</strong>
                  <p>Please wait while we retrieve your tasks.</p>
                </div>

              ) : visibleTasks.length ? (

                visibleTasks.map(task => (

                  <div className="task-row" key={task.id}>

                    <div className="task-name">

                      <button
                        className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}
                        onClick={() => cycleStatus(task.id)}
                        title="Change task status"
                      >
                        {task.status === 'Completed'
                          ? <Check size={13} />
                          : <span />}
                      </button>

                      <div>
                        <strong className={task.status === 'Completed' ? 'task-done' : ''}>
                          {task.title}
                        </strong>

                        <p>{task.description || 'No description'}</p>
                      </div>

                    </div>

                    <div className="priority-cell">
                      <span className={`priority-dot priority-${task.priority.toLowerCase()}`} />
                      {task.priority}
                    </div>

                    <div>
                      <span className={`status-pill status-${task.status.toLowerCase().replace(' ', '-')}`}>
                        {task.status}
                      </span>
                    </div>

                    <div className="date-cell">
                      {task.date ? (
                        <>
                          <CalendarDays size={15} />
                          {task.date}
                        </>
                      ) : null}

                      {task.time ? (
                        <>
                          <Clock3 size={15} />
                          {task.time}
                        </>
                      ) : null}

                      {!task.date && !task.time && (
                        <>
                          <CalendarDays size={15} />
                          No date
                        </>
                      )}
                    </div>

                    <div className="task-actions">

                      <button
                        title="Change status"
                        onClick={() => cycleStatus(task.id)}
                      >
                        <CircleDot size={17} />
                      </button>

                      <button
                        title="Delete task"
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>

                ))

              ) : (

                <div className="empty-state">
                  <ListTodo size={30} />

                  <strong>No tasks found</strong>

                  <p>
                    Try another filter or create a new task.
                  </p>
                </div>

              )}

            </div>

            <div className="list-footer">
              Showing <strong>{visibleTasks.length}</strong> of{' '}
              <strong>{tasks.length}</strong> tasks
            </div>

          </section>

          <footer className="page-footer">
            © 2026 TaskFlow. Keep moving forward.
          </footer>

        </div>
      </main>

      {/* Create task modal */}
      {showModal && (

        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget && !savingTask) {
              setShowModal(false)
            }
          }}
        >

          <form className="task-modal" onSubmit={addTask}>

            <div className="modal-heading">

              <div>
                <span className="eyebrow">NEW TASK</span>
                <h2>Create a task</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setShowModal(false)}
                disabled={savingTask}
              >
                <X size={20} />
              </button>

            </div>

            <label>
              Task title

              <input
                required
                autoFocus
                maxLength="200"
                placeholder="What needs to be done?"
                value={newTask.title}
                onChange={e => setNewTask({
                  ...newTask,
                  title: e.target.value
                })}
              />
            </label>

            <label>
              Description

              <textarea
                maxLength="5000"
                placeholder="Add some details..."
                rows="3"
                value={newTask.description}
                onChange={e => setNewTask({
                  ...newTask,
                  description: e.target.value
                })}
              />
            </label>

            <div className="modal-fields">

              <label>
                Priority

                <select
                  value={newTask.priority}
                  onChange={e => setNewTask({
                    ...newTask,
                    priority: e.target.value
                  })}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Due date

                <input
                  type="date"
                  value={newTask.date}
                  onChange={e => setNewTask({
                    ...newTask,
                    date: e.target.value
                  })}
                />
              </label>

              <label>
                Due time

                <input
                  type="time"
                  value={newTask.time}
                  onChange={e => setNewTask({
                    ...newTask,
                    time: e.target.value
                  })}
                />
              </label>

            </div>

            <div className="modal-actions">

              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowModal(false)}
                disabled={savingTask}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={savingTask}
              >
                <Plus size={17} />
                {savingTask ? 'Saving...' : 'Create task'}
              </button>

            </div>

          </form>
        </div>

      )}

    </div>
  )
}

export default App
