import apiClient from './apiClient.js'

export async function executeCode(projectId, fileId, { language, code, stdin }) {
  const { data } = await apiClient.post(`/projects/${projectId}/files/${fileId}/execute`, {
    language,
    code,
    stdin: stdin ?? '',
  })
  return data
}