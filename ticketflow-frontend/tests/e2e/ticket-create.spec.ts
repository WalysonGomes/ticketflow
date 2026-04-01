import { test, expect } from '@playwright/test';
import { deleteAllTickets } from './helpers';

test.describe('Ticket Creation', () => {
  test.beforeEach(async () => {
    await deleteAllTickets();
  });

  test('should create a new ticket and display it in the list', async ({ page }) => {
    await page.goto('/');

    await page.fill('input[placeholder="Descreva o problema brevemente"]', 'Smoke Test Ticket');
    await page.fill('textarea[placeholder="Detalhe o que está acontecendo..."]', 'This is a smoke test description.');
    await page.fill('input[placeholder="Seu nome"]', 'Smoke Tester');
    await page.selectOption('select', 'high');

    await page.click('button:has-text("+ Abrir chamado")');

    await expect(page.locator('button:has-text("✓ Criado!")')).toBeVisible();

    const ticketCard = page.locator('text=Smoke Test Ticket').locator('..');
    await expect(ticketCard).toBeVisible();
    await expect(ticketCard.locator('text=This is a smoke test description.')).toBeVisible();
    await expect(ticketCard.locator('text=Smoke Tester')).toBeVisible();
    await expect(ticketCard.locator('text=Alta')).toBeVisible();
    await expect(ticketCard.locator('text=Aberto')).toBeVisible();
  });
});
