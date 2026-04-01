import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TicketCard, Ticket } from '../components/TicketCard';

describe('TicketCard', () => {
  const mockTicket: Ticket = {
    id: '1',
    title: 'Test Ticket',
    description: 'Test Description',
    requester: 'John Doe',
    priority: 'high',
    status: 'open',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  it('renders ticket details correctly', () => {
    render(<TicketCard ticket={mockTicket} onStatusChange={vi.fn()} />);
    
    expect(screen.getByText('Test Ticket')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('👤 John Doe')).toBeInTheDocument();
    expect(screen.getByText('ALTA')).toBeInTheDocument();
    expect(screen.getByText('Aberto')).toBeInTheDocument();
  });

  it('shows "Iniciar atendimento" button for open tickets', () => {
    render(<TicketCard ticket={mockTicket} onStatusChange={vi.fn()} />);
    
    expect(screen.getByRole('button', { name: 'Iniciar atendimento' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar chamado' })).not.toBeInTheDocument();
  });

  it('shows "Fechar chamado" button for in_progress tickets', () => {
    const inProgressTicket = { ...mockTicket, status: 'in_progress' as const };
    render(<TicketCard ticket={inProgressTicket} onStatusChange={vi.fn()} />);
    
    expect(screen.getByRole('button', { name: 'Fechar chamado' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Iniciar atendimento' })).not.toBeInTheDocument();
  });

  it('shows "Encerrado" text for closed tickets', () => {
    const closedTicket = { ...mockTicket, status: 'closed' as const };
    render(<TicketCard ticket={closedTicket} onStatusChange={vi.fn()} />);
    
    expect(screen.getByText('Encerrado')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onStatusChange when action button is clicked', async () => {
    const mockOnStatusChange = vi.fn().mockResolvedValue(undefined);
    render(<TicketCard ticket={mockTicket} onStatusChange={mockOnStatusChange} />);
    
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar atendimento' }));
    
    expect(screen.getByRole('button', { name: '···' })).toBeInTheDocument();
    
    await waitFor(() => {
      expect(mockOnStatusChange).toHaveBeenCalledWith('1', 'in_progress');
    });
  });

  it('shows error message when onStatusChange fails', async () => {
    const mockOnStatusChange = vi.fn().mockRejectedValue(new Error('Failed'));
    render(<TicketCard ticket={mockTicket} onStatusChange={mockOnStatusChange} />);
    
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar atendimento' }));
    
    await waitFor(() => {
      expect(screen.getByText('Não foi possível atualizar o status.')).toBeInTheDocument();
    });
  });
});
