import apiClient from './apiClient.js'

export async function createFile(projectId, { file_name, language, content }) {
  const { data } = await apiClient.post(`/projects/${projectId}/files`, { file_name, language, content })
  return data
}

export async function listFiles(projectId) {
  const { data } = await apiClient.get(`/projects/${projectId}/files`)
  return data
}

export async function getFile(projectId, fileId) {
  const { data } = await apiClient.get(`/projects/${projectId}/files/${fileId}`)
  return data
}

export async function updateFile(projectId, fileId, updates) {
  const { data } = await apiClient.put(`/projects/${projectId}/files/${fileId}`, updates)
  return data
}

export async function deleteFile(projectId, fileId) {
  await apiClient.delete(`/projects/${projectId}/files/${fileId}`)
}