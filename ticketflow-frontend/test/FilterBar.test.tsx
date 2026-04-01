import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { FilterBar } from '../components/FilterBar';

describe('FilterBar', () => {
  const defaultProps = {
    statusFilter: 'all',
    priorityFilter: 'all',
    onStatusChange: vi.fn(),
    onPriorityChange: vi.fn(),
  };

  it('renders all status pills', () => {
    render(<FilterBar {...defaultProps} />);
    
    expect(screen.getByRole('button', { name: 'Todos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aberto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Em andamento' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechado' })).toBeInTheDocument();
  });

  it('renders priority select with options', () => {
    render(<FilterBar {...defaultProps} />);
    
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Todas prioridades' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Alta' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Média' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Baixa' })).toBeInTheDocument();
  });

  it('calls onStatusChange when a pill is clicked', () => {
    render(<FilterBar {...defaultProps} />);
    
    fireEvent.click(screen.getByRole('button', { name: 'Aberto' }));
    expect(defaultProps.onStatusChange).toHaveBeenCalledWith('open');
    
    fireEvent.click(screen.getByRole('button', { name: 'Em andamento' }));
    expect(defaultProps.onStatusChange).toHaveBeenCalledWith('in_progress');
  });

  it('calls onPriorityChange when select value changes', () => {
    render(<FilterBar {...defaultProps} />);
    
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'high' } });
    
    expect(defaultProps.onPriorityChange).toHaveBeenCalledWith('high');
  });

  it('highlights the active status pill', () => {
    render(<FilterBar {...defaultProps} statusFilter="open" />);
    
    const openPill = screen.getByRole('button', { name: 'Aberto' });
    expect(openPill.style.background).toBe('var(--accent)');
    
    const allPill = screen.getByRole('button', { name: 'Todos' });
    expect(allPill.style.background).toBe('var(--bg-surface)');
  });
});
