/** ntfy.sh phone push notifier. Topic from NTFY_TOPIC. */
const TOPIC = process.env.NTFY_TOPIC || '';
async function push(title, body, url, priority = 'default', tags = 'pokemon') {
  if (!TOPIC) return { sent: false, error: 'NTFY_TOPIC not set' };
  try {
    const headers = { Title: title.replace(/[^\x20-\x7E]/g, ''), Priority: priority, Tags: tags };
    if (url) headers.Click = url;
    const r = await fetch(`https://ntfy.sh/${TOPIC}`, { method: 'POST', body, headers });
    return { sent: r.ok, status: r.status };
  } catch (e) { return { sent: false, error: e.message }; }
}
async function sendNtfyNotification(products) {
  const out = [];
  for (const p of products.slice(0, 10)) {
    const kind = p.changeType === 'restock' ? 'RESTOCK' : 'NEW';
    out.push(await push(`${kind}: ${p.retailer}`, `${p.name} ${p.price || ''}`.trim(), p.url, 'high'));
  }
  return out;
}
async function sendQueueAlert(ev) {
  const url = (ev && (ev.url || ev.queueUrl)) || 'https://www.pokemoncenter.com/';
  return push('POKEMON CENTER QUEUE LIVE', 'Queue is up. Open now to get in line.', url, 'urgent', 'rotating_light');
}
module.exports = { sendNtfyNotification, sendQueueAlert, push };
