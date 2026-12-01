// Only this browser sends to FormSubmit. The server saves the request first.
export async function sendCommissionNotification(config, fetchImpl = (...args) => fetch(...args)) {
  const receipt = { requestId: config.requestId, token: config.token };
  const report = async status => {
    try {
      await fetchImpl('/custom/notification/result', { method:'POST',
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({...receipt,status}),
        signal:AbortSignal.timeout(10000), keepalive:true });
    } catch { /* The saved request is retained even if the status callback fails. */ }
  };
  try {
    const claim = await fetchImpl('/custom/notification/claim', { method:'POST',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(receipt), signal:AbortSignal.timeout(10000) });
    if (!claim.ok) return false; // Never send twice from the same receipt.
    const response = await fetchImpl(config.endpoint, { method:'POST',
      headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify(config.payload), signal:AbortSignal.timeout(20000) });
    if (!response.ok) { await report('failed'); return false; }
    const data = await response.json();
    if (/needs activation/i.test(String(data.message || ''))) { await report('awaiting_activation'); return false; }
    if (data.success !== true && data.success !== 'true') { await report('failed'); return false; }
    await report('accepted');
    return true;
  } catch { await report('uncertain'); return false; }
}

if (typeof document !== 'undefined') {
  const element = document.getElementById('commission-delivery');
  if (element) {
    const config = JSON.parse(element.textContent);
    sendCommissionNotification(config).then(sent => {
      if (sent) window.location.replace(config.thanksUrl);
      else {
        document.getElementById('delivery-status').textContent = 'Your request is saved, but we could not confirm its email notification. Please email us with the reference below so we can follow up.';
        document.getElementById('delivery-fallback').hidden = false;
      }
    });
  }
}
