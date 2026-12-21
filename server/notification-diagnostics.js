// Fixed diagnostics only: never include raw exceptions, provider messages or payloads.
export const DIAGNOSTIC_CODES = Object.freeze(['invalid_provider_configuration','delivery_checkpoint_failed','simulated_provider_failure','provider_http_error','provider_timeout','provider_network_error','provider_invalid_json','provider_missing_message_id','completion_failed','requeue_failed']);
export const PROVIDER_CODES = Object.freeze(['validation_error','missing_api_key','restricted_api_key','invalid_api_key','authentication_error','authorization_error','rate_limit_exceeded','daily_quota_exceeded','monthly_quota_exceeded','invalid_idempotency_key','invalid_idempotent_request','concurrent_idempotent_requests','application_error','internal_server_error','provider_error']);
export const validProviderId = value => typeof value === 'string' && value === value.trim() && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export const validResendKey = value => typeof value === 'string' && value === value.trim() && /^re_[A-Za-z0-9_-]{16,}$/.test(value);
export function safeDiagnostics(value) {
  if (!Array.isArray(value) || value.length > 2) throw Error('invalid diagnostics');
  return value.map(item => {
    if (!item || Object.keys(item).some(k => !['code','httpStatus','providerCode','providerId','providerAccepted','completionVerified','deliveryUncertain'].includes(k)) ||
        !DIAGNOSTIC_CODES.includes(item.code) || !Number.isInteger(item.httpStatus) || item.httpStatus < 0 || item.httpStatus > 599 ||
        !PROVIDER_CODES.includes(item.providerCode) || (item.providerId !== null && !validProviderId(item.providerId)) ||
        ![true,false].includes(item.providerAccepted) || ![true,false].includes(item.completionVerified) || ![true,false].includes(item.deliveryUncertain)) throw Error('invalid diagnostics');
    return {...item};
  });
}
