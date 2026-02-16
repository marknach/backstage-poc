import React, { useCallback, useState } from 'react';
import {
  discoveryApiRef,
  fetchApiRef,
  useApi,
} from '@backstage/core-plugin-api';
import {
  Content,
  Header,
  HeaderLabel,
  Page,
  Table,
  TableColumn,
} from '@backstage/core-components';
import { Button, TextField, Grid } from '@material-ui/core';
import useAsync from 'react-use/lib/useAsync';
import { RedisExplorerClient, RedisKeyEntry } from '../api';

export const RedisExplorerPage = () => {
  const discoveryApi = useApi(discoveryApiRef);
  const fetchApi = useApi(fetchApiRef);
  const client = React.useMemo(
    () => new RedisExplorerClient({ discoveryApi, fetchApi }),
    [discoveryApi, fetchApi],
  );

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const { value, loading, error } = useAsync(
    () => client.getKeys(),
    [refreshKey],
  );

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const handleAdd = useCallback(async () => {
    if (!newKey || !newValue) return;
    await client.addKey(newKey, newValue);
    setNewKey('');
    setNewValue('');
    refresh();
  }, [client, newKey, newValue, refresh]);

  const handleDelete = useCallback(
    async (key: string) => {
      await client.deleteKey(key);
      refresh();
    },
    [client, refresh],
  );

  const columns: TableColumn<RedisKeyEntry>[] = [
    { title: 'Key', field: 'key' },
    { title: 'Type', field: 'type' },
    {
      title: 'Value',
      field: 'value',
      render: row => {
        const val = row.value;
        if (typeof val === 'string') return val;
        return JSON.stringify(val);
      },
    },
  ];

  return (
    <Page themeId="tool">
      <Header title="Redis Explorer" subtitle="Browse and manage Redis keys">
        <HeaderLabel label="Plugin" value="redis-explorer" />
      </Header>
      <Content>
        <Grid container spacing={2} alignItems="flex-end" style={{ marginBottom: 16 }}>
          <Grid item>
            <TextField
              label="Key"
              value={newKey}
              onChange={e => setNewKey(e.target.value)}
            />
          </Grid>
          <Grid item>
            <TextField
              label="Value"
              value={newValue}
              onChange={e => setNewValue(e.target.value)}
            />
          </Grid>
          <Grid item>
            <Button variant="contained" color="primary" onClick={handleAdd}>
              Add
            </Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" onClick={refresh}>
              Refresh
            </Button>
          </Grid>
        </Grid>
        <Table<RedisKeyEntry>
          title="Keys"
          options={{ search: true, paging: true, pageSize: 20 }}
          columns={columns}
          data={value?.items ?? []}
          isLoading={loading}
          emptyContent={
            error ? (
              <div style={{ padding: 16 }}>Error: {error.message}</div>
            ) : undefined
          }
          actions={[
            row => ({
              icon: () => <span>Delete</span>,
              tooltip: `Delete ${row.key}`,
              onClick: () => handleDelete(row.key),
            }),
          ]}
        />
      </Content>
    </Page>
  );
};
