import {
  coreServices,
  createBackendPlugin,
} from '@backstage/backend-plugin-api';
import { Router } from 'express';
import express from 'express';

const INDEX_KEY = '__redis_explorer_keys__';

export const redisExplorerPlugin = createBackendPlugin({
  pluginId: 'redis-explorer',
  register(env) {
    env.registerInit({
      deps: {
        httpRouter: coreServices.httpRouter,
        cache: coreServices.cache,
        logger: coreServices.logger,
      },
      async init({ httpRouter, cache, logger }) {
        logger.info('Initializing Redis Explorer using Backstage cache service');

        async function getIndex(): Promise<string[]> {
          return (await cache.get<string[]>(INDEX_KEY)) ?? [];
        }

        async function setIndex(keys: string[]): Promise<void> {
          await cache.set(INDEX_KEY, keys);
        }

        const router = Router();
        router.use(express.json());

        // GET /keys — list all keys with values
        router.get('/keys', async (_req, res) => {
          const keys = await getIndex();
          const items: Array<{ key: string; type: string; value: unknown }> =
            [];

          for (const key of keys) {
            const value = await cache.get(key);
            if (value !== undefined) {
              items.push({ key, type: 'string', value });
            }
          }

          res.json({ items });
        });

        // POST /keys — set a key/value pair
        router.post('/keys', async (req, res) => {
          const { key, value } = req.body;
          if (!key || value === undefined) {
            res.status(400).json({ error: 'key and value are required' });
            return;
          }

          await cache.set(key, value);

          const keys = await getIndex();
          if (!keys.includes(key)) {
            keys.push(key);
            await setIndex(keys);
          }

          res.json({ ok: true });
        });

        // DELETE /keys/:key — delete a key
        router.delete('/keys/:key', async (req, res) => {
          const { key } = req.params;
          await cache.delete(key);

          const keys = await getIndex();
          await setIndex(keys.filter(k => k !== key));

          res.json({ ok: true });
        });

        httpRouter.use(router);
        httpRouter.addAuthPolicy({
          path: '/',
          allow: 'unauthenticated',
        });
      },
    });
  },
});
