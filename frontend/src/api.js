const API = '/api'

async function request(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

export const api = {
  register: (details) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details)
    }),

  login: (details) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(details)
    }),

  logout: () =>
    request('/auth/logout', { method: 'POST' }),

  me: () =>
    request('/auth/me'),

  getTasks: () =>
    request('/tasks'),

  createTask: (task) =>
    request('/tasks', {
      method: 'POST',
      body: JSON.stringify(task)
    }),

  updateTask: (id, task) =>
    request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(task)
    }),

  updateStatus: (id, status) =>
    request(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),

  deleteTask: (id) =>
    request(`/tasks/${id}`, { method: 'DELETE' })
}
