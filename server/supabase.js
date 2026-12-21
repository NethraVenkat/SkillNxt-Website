export function supabaseRpc(env, fetchImpl = fetch) {
  return async (name, args = {}) => {
    const response = await fetchImpl(new URL('/rest/v1/rpc/' + name, env.SUPABASE_URL), {
      method: 'POST',
      headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args), signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error('storage_unavailable');
    if (response.status === 204) return null;
    return response.json();
  };
}
