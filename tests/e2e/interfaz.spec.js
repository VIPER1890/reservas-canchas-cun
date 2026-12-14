// @ts-check
const { test, expect } = require('@playwright/test');

/** Espera la primera respuesta de la API cuya ruta contiene `fragmento`. */
const respuestaApi = (page, fragmento) =>
  page.waitForResponse((r) => r.url().includes('/api/') && r.url().includes(fragmento) && r.request().method() === 'GET');

/** true si la página no tiene desplazamiento horizontal (no se "sale" de la pantalla). */
const sinDesbordeHorizontal = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

test.describe('Conectividad cliente → API en la nube', () => {
  test('E2E-01 el catálogo consume la API con CORS habilitado para el sitio', async ({ page, baseURL }) => {
    const [res] = await Promise.all([respuestaApi(page, '/canchas'), page.goto('/canchas')]);
    expect(res.status()).toBe(200);
    // El navegador solo acepta la respuesta si la API autoriza el origen del sitio (CORS).
    expect(res.headers()['access-control-allow-origin']).toBe(new URL(baseURL).origin);
    const canchas = await res.json();
    expect(Array.isArray(canchas)).toBe(true);
    await expect(page.getByRole('heading', { name: 'Catálogo de canchas' })).toBeVisible();
    await expect(page.locator('article').first()).toBeVisible();
    expect(await page.locator('article').count()).toBeGreaterThan(0);
  });

  test('E2E-02 el detalle de una cancha carga su disponibilidad desde la API', async ({ page }) => {
    await page.goto('/canchas');
    const primera = page.locator('article').first();
    const nombre = (await primera.getByRole('heading').first().textContent())?.trim();
    const disp = respuestaApi(page, '/disponibilidad');
    await primera.getByRole('link', { name: 'Ver detalle' }).click();
    await expect(page).toHaveURL(/\/canchas\/[a-f0-9]{24}$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nombre || /.+/);
    expect((await disp).status()).toBe(200);
  });
});

test.describe('Validación de formularios en la interfaz', () => {
  test('E2E-03 reservar sin datos muestra los errores por campo y no envía nada', async ({ page }) => {
    await page.goto('/reservar');
    await expect(page.getByRole('heading', { name: 'Reservar una cancha' })).toBeVisible();
    let envios = 0;
    page.on('request', (r) => r.method() === 'POST' && r.url().includes('/api/reservas') && envios++);
    await page.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(page.getByText('Escribe tu nombre (mínimo 3 caracteres).')).toBeVisible();
    await expect(page.getByText('Ingresa un celular válido de 10 dígitos que empiece por 3.')).toBeVisible();
    expect(await page.locator('[aria-invalid="true"]').count()).toBeGreaterThanOrEqual(3);
    expect(envios).toBe(0);
  });

  test('E2E-04 el celular solo acepta dígitos y exige que empiece por 3', async ({ page }) => {
    await page.goto('/reservar');
    const celular = page.getByLabel('Celular');
    await celular.fill('2abc001234');
    await expect(celular).toHaveValue('2001234'); // las letras se eliminan al escribir
    await page.getByLabel('Nombre de quien reserva').fill('Yesid Puentes');
    await page.getByRole('button', { name: 'Confirmar reserva' }).click();
    await expect(page.getByText('Ingresa un celular válido de 10 dígitos que empiece por 3.')).toBeVisible();
    await expect(page.getByText('Escribe tu nombre (mínimo 3 caracteres).')).toHaveCount(0);
  });

  test('E2E-05 el login valida correo y contraseña antes de llamar a la API', async ({ page }) => {
    await page.goto('/login');
    let llamadas = 0;
    page.on('request', (r) => r.url().includes('/api/auth/login') && llamadas++);
    await page.getByLabel('Correo electrónico').fill('no-es-correo');
    await page.getByLabel('Contraseña').fill('123');
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page.getByText('Ingresa un correo válido.')).toBeVisible();
    await expect(page.getByText('La contraseña debe tener al menos 6 caracteres.')).toBeVisible();
    expect(llamadas).toBe(0);
  });

  test('E2E-06 una ruta inexistente muestra la página 404 del sitio', async ({ page }) => {
    await page.goto('/ruta-que-no-existe');
    await expect(page.getByText(/no existe|no encontrada|404/i).first()).toBeVisible();
  });
});

test.describe('Diseño responsivo', () => {
  for (const [ruta, nombre] of [
    ['/', 'inicio'],
    ['/canchas', 'catalogo'],
    ['/reservar', 'reserva'],
  ]) {
    test(`E2E-07 ${nombre}: sin desborde horizontal y con el menú adecuado`, async ({ page }, info) => {
      await page.goto(ruta);
      await page.waitForLoadState('networkidle');
      expect(await sinDesbordeHorizontal(page)).toBe(true);

      const botonMenu = page.getByRole('button', { name: 'Abrir menú' });
      const enlaceCatalogoEscritorio = page.locator('nav').getByRole('link', { name: /canchas|catálogo/i }).first();
      const ancho = page.viewportSize()?.width ?? 0;
      if (ancho < 768) {
        // Móvil: menú hamburguesa que despliega los enlaces.
        await expect(botonMenu).toBeVisible();
        await botonMenu.click();
        await expect(page.locator('#menu-principal')).toBeVisible();
      } else {
        await expect(botonMenu).toBeHidden();
        await expect(enlaceCatalogoEscritorio).toBeVisible();
      }

      await page.screenshot({
        path: `reportes/capturas/${nombre}-${info.project.name}.png`,
        fullPage: true,
      });
    });
  }
});
