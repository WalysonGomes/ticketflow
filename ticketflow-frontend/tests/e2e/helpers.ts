import { request } from '@playwright/test';

const API_URL = 'http://localhost:8000';

export async function createTicket(data: { title: string, description: string, requester: string, priority: string }) {
  const context = await request.newContext();
  const response = await context.post(`${API_URL}/tickets`, {
    data,
  });
  if (!response.ok()) {
    throw new Error(`Failed to create ticket: ${response.statusText()}`);
  }
  return response.json();
}

export async function deleteTicket(id: string) {
  const context = await request.newContext();
  const response = await context.delete(`${API_URL}/tickets/${id}`);
  if (!response.ok() && response.status() !== 404) {
    throw new Error(`Failed to delete ticket: ${response.statusText()}`);
  }
}

export async function deleteAllTickets() {
  const context = await request.newContext();
  const response = await context.get(`${API_URL}/tickets`);
  if (!response.ok()) {
    throw new Error(`Failed to get tickets: ${response.statusText()}`);
  }
  const tickets = await response.json();
  for (const ticket of tickets) {
    await deleteTicket(ticket.id);
  }
}
