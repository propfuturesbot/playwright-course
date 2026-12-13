import { test, expect } from '@playwright/test';

test('log in, lose the session, get it back', async ({
  request,
  baseURL,
}) => {
  const login = await request.post('/api/auth/login', {
    data: { email: 'admin@orderly.test', password: 'orderly123' },
  });
  await expect(login).toBeOK();

  // 1. The login answer set the session cookie in the context.
  const cookies = await request.cookies();
  const session = cookies.find(
    (c) => c.name === 'orderly_session',
  );
  expect(session).toMatchObject({
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    secure: false,
    sameSite: 'Lax',
  });
  expect((await request.get('/api/me')).status()).toBe(200);

  // 2. Tear up the ticket: the next call is refused.
  await request.clearCookies({ name: 'orderly_session' });
  expect(await request.cookies()).toEqual([]);
  expect((await request.get('/api/me')).status()).toBe(401);

  // 3. Put the same cookie back by hand.
  await request.addCookies([
    {
      name: 'orderly_session',
      value: session!.value,
      url: baseURL,
    },
  ]);
  expect((await request.get('/api/me')).status()).toBe(200);
});
