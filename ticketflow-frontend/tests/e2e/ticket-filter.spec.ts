import { test, expect } from '@playwright/test';
import { createTicket, deleteAllTickets } from './helpers';

test.describe('Ticket Filtering', () => {
  test.beforeEach(async () => {
    await deleteAllTickets();
    await createTicket({
      title: 'Open High Ticket',
      description: 'Open and High',
      requester: 'Filter Tester',
      priority: 'high',
    });
    await createTicket({
      title: 'Open Low Ticket',
      description: 'Open and Low',
      requester: 'Filter Tester',
      priority: 'low',
    });
  });

  test('should filter tickets by status and priority', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('text=Open High Ticket')).toBeVisible();
    await expect(page.locator('text=Open Low Ticket')).toBeVisible();

    await page.locator('button:has-text("Em andamento")').click();
    await expect(page.locator('text=Nenhum chamado encontrado')).toBeVisible();

    await page.locator('button:has-text("Aberto")').click();
    await expect(page.locator('text=Open High Ticket')).toBeVisible();
    await expect(page.locator('text=Open Low Ticket')).toBeVisible();

    const filterSelect = page.locator('select:has-text("Todas prioridades")');

    await filterSelect.selectOption('high');
    await expect(page.locator('text=Open High Ticket')).toBeVisible();
    await expect(page.locator('text=Open Low Ticket')).not.toBeVisible();

    await filterSelect.selectOption('low');
    await expect(page.locator('text=Open High Ticket')).not.toBeVisible();
    await expect(page.locator('text=Open Low Ticket')).toBeVisible();

    await filterSelect.selectOption('all');
    await expect(page.locator('text=Open High Ticket')).toBeVisible();
    await expect(page.locator('text=Open Low Ticket')).toBeVisible();
  });
});
