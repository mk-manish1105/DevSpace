import apiClient from './apiClient.js'

export async function inviteMember(projectId, { user_id, role }) {
  const { data } = await apiClient.post(`/projects/${projectId}/members`, { user_id, role })
  return data
}

export async function listMembers(projectId) {
  const { data } = await apiClient.get(`/projects/${projectId}/members`)
  return data
}

export async function updateMemberRole(projectId, memberId, role) {
  const { data } = await apiClient.put(`/projects/${projectId}/members/${memberId}`, { role })
  return data
}

export async function removeMember(projectId, memberId) {
  await apiClient.delete(`/projects/${projectId}/members/${memberId}`)
}



export async function lookupUserByUsername(username) {
  const { data } = await apiClient.get('/users/lookup', { params: { username } })
  return data
}