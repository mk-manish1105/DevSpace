import apiClient from './apiClient.js'

export async function createProject({ name, description }) {
  const { data } = await apiClient.post('/projects', { name, description })
  return data
}

export async function listProjects() {
  const { data } = await apiClient.get('/projects')
  return data
}

export async function getProject(projectId) {
  const { data } = await apiClient.get(`/projects/${projectId}`)
  return data
}

export async function updateProject(projectId, updates) {
  const { data } = await apiClient.put(`/projects/${projectId}`, updates)
  return data
}

export async function deleteProject(projectId) {
  await apiClient.delete(`/projects/${projectId}`)
}