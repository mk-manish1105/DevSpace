import apiClient from './apiClient.js'

export async function createComment(projectId, { file_id, line_number, content, parent_id }) {
  const { data } = await apiClient.post(`/projects/${projectId}/comments`, {
    file_id,
    line_number,
    content,
    parent_id: parent_id ?? null,
  })
  return data
}

export async function listComments(projectId, fileId) {
  const { data } = await apiClient.get(`/projects/${projectId}/comments`, { params: { file_id: fileId } })
  return data
}

export async function deleteComment(projectId, commentId) {
  await apiClient.delete(`/projects/${projectId}/comments/${commentId}`)
}