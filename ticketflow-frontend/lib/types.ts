export type TicketStatus = "open" | "in_progress" | "closed";

export type TicketPriority = "low" | "medium" | "high";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  requester: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  updated_at: string;
}

export interface CreateTicketDTO {
  title: string;
  description: string;
  requester: string;
  priority: TicketPriority;
}

export interface UpdateTicketDTO {
  status?: TicketStatus;
  priority?: TicketPriority;
}
