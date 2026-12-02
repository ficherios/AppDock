import { getUser } from '@netlify/identity'
import type { Context } from '@netlify/functions'

export default async (req: Request, context: Context) => {
  const user = await getUser()

  if (!user) {
    return new Response('Необходим вход', { status: 401 })
  }

  if (!user.roles.includes('admin')) {
    return new Response('Нет доступа', { status: 403 })
  }

  return Response.json({
    ok: true,
    message: 'Доступ администратора подтверждён',
    email: user.email,
  })
}

