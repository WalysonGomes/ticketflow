import { test, expect } from '@playwright/test';
import { createTicket, deleteAllTickets } from './helpers';

test.describe('Ticket Status Transition', () => {
  test.beforeEach(async () => {
    await deleteAllTickets();
    await createTicket({
      title: 'Status Transition Ticket',
      description: 'Testing status changes',
      requester: 'Status Tester',
      priority: 'medium',
    });
  });

  test('should transition ticket from open to in_progress to closed', async ({ page }) => {
    await page.goto('/');

    const ticketCard = page.locator('text=Status Transition Ticket').locator('..');
    await expect(ticketCard.locator('text=Aberto')).toBeVisible();

    await ticketCard.locator('button:has-text("Iniciar atendimento")').click();
    await expect(ticketCard.locator('text=Em andamento')).toBeVisible();

    await ticketCard.locator('button:has-text("Fechar chamado")').click();
    await expect(ticketCard.locator('text=Fechado')).toBeVisible();
    await expect(ticketCard.locator('text=Encerrado')).toBeVisible();
  });
});
