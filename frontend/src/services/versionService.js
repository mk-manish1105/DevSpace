import apiClient from './apiClient.js'

export async function createVersion(projectId, fileId) {
  const { data } = await apiClient.post(`/projects/${projectId}/files/${fileId}/versions`)
  return data
}

export async function listVersions(projectId, fileId) {
  const { data } = await apiClient.get(`/projects/${projectId}/files/${fileId}/versions`)
  return data
}

export async function restoreVersion(projectId, fileId, versionId) {
  const { data } = await apiClient.post(`/projects/${projectId}/files/${fileId}/versions/${versionId}/restore`)
  return data
}