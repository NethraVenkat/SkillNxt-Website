let loading;
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const failed = () => { clearTimeout(timer); script.remove(); loading = null; reject(new Error('The security check could not load. Please try again.')); };
    const timer = setTimeout(failed, 15000);
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = () => { clearTimeout(timer); window.turnstile ? resolve(window.turnstile) : failed(); };
    script.onerror = failed;
    document.head.append(script);
  });
  return loading;
}

// Load on form submission rather than on every page. Interaction-only appearance
// keeps the approved layout; Cloudflare can still show an accessible challenge.
export async function enquiryToken(container, key = import.meta.env?.VITE_TURNSTILE_SITE_KEY) {
  if (!key) return ''; // The production API fails closed; SQLite development remains usable.
  const turnstile = await loadTurnstile();
  return new Promise((resolve, reject) => {
    let widget, timer, finished = false;
    const finish = (error, token) => { if(finished)return; finished=true; clearTimeout(timer); if (widget !== undefined) { try { turnstile.remove(widget); } catch { /* already removed */ } } error ? reject(error) : resolve(token); };
    timer = setTimeout(() => finish(new Error('The security check timed out. Please try again.')), 120000);
    try { widget = turnstile.render(container, { sitekey: key, action: 'enquiry', execution: 'execute', appearance: 'interaction-only', size: container.getBoundingClientRect().width < 300 ? 'compact' : 'flexible',
      callback: token => finish(null, token), 'error-callback': () => { finish(new Error('The security check failed. Please try again.')); return true; },
      'expired-callback': () => finish(new Error('The security check expired. Please try again.')) });
    turnstile.execute(widget); } catch { finish(new Error('The security check could not start. Please try again.')); }
  });
}
