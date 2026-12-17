(() => {
  const WAITLIST_ENDPOINT = "";
  for (const b of document.querySelectorAll('[data-feed]')) {
    b.onclick = async () => {
      const link = b.previousElementSibling;
      try {
        await navigator.clipboard.writeText(link.href);
        b.textContent = 'Copied';
      } catch {
        const box = document.createElement('textarea');
        box.value = link.href;
        b.after(box);
        box.select();
        if (document.execCommand('copy')) {
          box.remove();
          b.textContent = 'Copied';
        } else b.textContent = 'Copy selected URL manually';
      }
    };
  }
  const refresh = () => {
    for (const item of document.querySelectorAll('[data-until]'))
      item.hidden = Date.now() >= Date.parse(item.dataset.until);
    for (const list of document.querySelectorAll('[data-board-list]'))
      list.nextElementSibling.hidden = !!list.querySelector('li:not([hidden])');
  };
  refresh();
  setInterval(refresh, 60000);
  if (!WAITLIST_ENDPOINT.startsWith('https://')) return;
  for (const slot of document.querySelectorAll('[data-updates]')) {
    slot.innerHTML = '<form><label>Product updates by email <input type="email" required autocomplete="email"></label><button>Request updates</button><output role="status"></output></form>';
    const form = slot.firstElementChild;
    form.onsubmit = async event => {
      event.preventDefault();
      const button = form.querySelector('button'), output = form.querySelector('output');
      button.disabled = true;
      output.textContent = ' Sending…';
      try {
        const response = await fetch(WAITLIST_ENDPOINT, {
          method:'POST', credentials:'omit', redirect:'error',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({email:form.querySelector('input').value.trim(), product:slot.dataset.updates})
        });
        if (!response.ok) throw Error();
        output.textContent = ' Request received.';
        form.reset();
      } catch { output.textContent = ' Could not confirm your request. Try again later.'; }
      finally { button.disabled = false; }
    };
  }
})();
