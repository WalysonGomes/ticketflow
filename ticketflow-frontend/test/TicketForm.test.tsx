import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TicketForm } from '../components/TicketForm';
import { api } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  api: {
    tickets: {
      create: vi.fn(),
    },
  },
}));

describe('TicketForm', () => {
  const mockOnCreated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all form fields', () => {
    render(<TicketForm onCreated={mockOnCreated} />);
    
    expect(screen.getByPlaceholderText('Descreva o problema brevemente')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Detalhe o que está acontecendo...')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Seu nome')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Abrir chamado' })).toBeInTheDocument();
  });

  it('shows validation errors when submitting empty form', async () => {
    render(<TicketForm onCreated={mockOnCreated} />);
    
    const submitButton = screen.getByRole('button', { name: '+ Abrir chamado' });
    fireEvent.click(submitButton);
    
    const titleInput = screen.getByPlaceholderText('Descreva o problema brevemente');
    expect(titleInput.className).toContain('border-[var(--priority-high)]');
    
    expect(api.tickets.create).not.toHaveBeenCalled();
  });

  it('submits successfully and calls onCreated', async () => {
    const mockTicket = {
      id: '1',
      title: 'Test Ticket',
      description: 'Test Description',
      requester: 'John Doe',
      priority: 'high',
      status: 'open',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    vi.mocked(api.tickets.create).mockResolvedValueOnce(mockTicket);
    
    render(<TicketForm onCreated={mockOnCreated} />);
    
    fireEvent.change(screen.getByPlaceholderText('Descreva o problema brevemente'), { target: { value: 'Test Ticket' } });
    fireEvent.change(screen.getByPlaceholderText('Detalhe o que está acontecendo...'), { target: { value: 'Test Description' } });
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'high' } });
    
    fireEvent.click(screen.getByRole('button', { name: '+ Abrir chamado' }));
    
    expect(screen.getByRole('button', { name: 'Enviando...' })).toBeInTheDocument();
    
    await waitFor(() => {
      expect(api.tickets.create).toHaveBeenCalledWith({
        title: 'Test Ticket',
        description: 'Test Description',
        requester: 'John Doe',
        priority: 'high',
      });
      expect(mockOnCreated).toHaveBeenCalledWith(mockTicket);
      expect(screen.getByRole('button', { name: '✓ Criado!' })).toBeInTheDocument();
    });
  });

  it('shows API error when submission fails', async () => {
    vi.mocked(api.tickets.create).mockRejectedValueOnce(new Error('API Error'));
    
    render(<TicketForm onCreated={mockOnCreated} />);
    
    fireEvent.change(screen.getByPlaceholderText('Descreva o problema brevemente'), { target: { value: 'Test Ticket' } });
    fireEvent.change(screen.getByPlaceholderText('Detalhe o que está acontecendo...'), { target: { value: 'Test Description' } });
    fireEvent.change(screen.getByPlaceholderText('Seu nome'), { target: { value: 'John Doe' } });
    
    fireEvent.click(screen.getByRole('button', { name: '+ Abrir chamado' }));
    
    await waitFor(() => {
      expect(screen.getByText('API Error')).toBeInTheDocument();
      expect(mockOnCreated).not.toHaveBeenCalled();
    });
  });
});
