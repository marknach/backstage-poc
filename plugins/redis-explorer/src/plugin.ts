import {
  createPlugin,
  createRouteRef,
  createRoutableExtension,
} from '@backstage/core-plugin-api';

export const rootRouteRef = createRouteRef({
  id: 'redis-explorer',
});

export const redisExplorerPlugin = createPlugin({
  id: 'redis-explorer',
  routes: {
    root: rootRouteRef,
  },
});

export const RedisExplorerPage = redisExplorerPlugin.provide(
  createRoutableExtension({
    name: 'RedisExplorerPage',
    component: () =>
      import('./components/RedisExplorerPage').then(m => m.RedisExplorerPage),
    mountPoint: rootRouteRef,
  }),
);
