import { getStore } from '@netlify/blobs'
import { getUser } from '@netlify/identity'
import type { Context } from '@netlify/functions'

const store = getStore('appdock-sets')

const json = (data: unknown, status = 200) =>
  Response.json(data, { status })

export default async (req: Request, context: Context) => {
  try {
    // Друзья могут только открыть набор по ссылке
    if (req.method === 'GET') {
      const id = new URL(req.url).searchParams.get('id')

      if (!id || !/^[a-f0-9-]{36}$/i.test(id)) {
        return json({ error: 'Неверная ссылка' }, 400)
      }

      const saved = await store.get(`sets/${id}`)

      if (!saved) {
        return json({ error: 'Набор не найден или удалён' }, 404)
      }

      return json(JSON.parse(saved))
    }

    if (req.method !== 'POST') {
      return json({ error: 'Метод не поддерживается' }, 405)
    }

    // Все операции управления доступны только администратору
    const user = await getUser()

    if (!user) {
      return json({ error: 'Необходим вход' }, 401)
    }

    if (user.roles?.includes('admin') !== true) {
      return json({ error: 'Нет доступа' }, 403)
    }

    const body = await req.json()
    const action = body.action

    if (action === 'create') {
      const { name, apps, contact, appleId, password, instructions } = body

      if (
        typeof name !== 'string' ||
        !name.trim() ||
        !Array.isArray(apps) ||
        apps.length === 0 ||
        !apps.every((id: unknown) => typeof id === 'string')
      ) {
        return json({ error: 'Проверь название и приложения' }, 400)
      }

      const id = crypto.randomUUID()

      const record = {
        id,
        name: name.trim(),
        apps,
        contact: typeof contact === 'string' ? contact : '',
        appleId: typeof appleId === 'string' ? appleId : '',
        password: typeof password === 'string' ? password : '',
        instructions: typeof instructions === 'string' ? instructions : '',
        createdAt: new Date().toISOString(),
      }

      await store.set(`sets/${id}`, JSON.stringify(record))

      return json({ ok: true, set: record })
    }

    if (action === 'list') {
      const { blobs } = await store.list({ prefix: 'sets/' })

      const sets = await Promise.all(
        blobs.map(async blob => {
          const saved = await store.get(blob.key)
          return saved ? JSON.parse(saved) : null
        })
      )

      return json({ sets: sets.filter(Boolean) })
    }

    if (action === 'delete') {
      const id = body.id

      if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id)) {
        return json({ error: 'Неверный ID набора' }, 400)
      }

      await store.delete(`sets/${id}`)

      return json({ ok: true })
    }

    return json({ error: 'Неизвестное действие' }, 400)
  } catch (error) {
    console.error('Ошибка функции sets:', error)
    return json({ error: 'Внутренняя ошибка сервера' }, 500)
  }
}
