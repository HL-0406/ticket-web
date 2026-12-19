import http from './http'

export function getTickets(params) {
  return http.get('/tickets', { params })
}

export function createTicket(data) {
  return http.post('/tickets', data)
}

export function getTicket(id) {
  return http.get(`/tickets/${id}`)
}

export function updateTicketStatus(id, status) {
  return http.put(`/tickets/${id}/status`, { status })
}

export function deleteTicket(id) {
  return http.delete(`/tickets/${id}`)
}
