const targets = await (await fetch(process.env.TAZA_CDP ?? 'http://127.0.0.1:9226/json/list')).json();
const target = targets.find(target => target.type === 'page' && (!process.env.TAZA_CDP_TARGET || target.id === process.env.TAZA_CDP_TARGET));
if (!target) throw Error('Start Chromium with a test page and remote debugging first');
export const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
const pending = new Map();
export const requests = [];
export const exceptions = [];
let nextId = 0;
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) pending.get(message.id)?.(message);
  if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text);
});
export function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timeout = setTimeout(() => { pending.delete(id); reject(Error(method + ' timed out')); }, 55_000);
    pending.set(id, message => {
      pending.delete(id);
      clearTimeout(timeout);
      if (message.error) reject(Error(message.error.message));
      else resolve(message.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
export async function page(fn, ...args) {
  const result = await cdp('Runtime.evaluate', {
    expression: '(' + fn.toString() + ')(...' + JSON.stringify(args) + ')',
    returnByValue: true, awaitPromise: true,
  });
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
}
export async function waitFor(fn, ...args) {
  for (let i = 0; i < 550; i++) {
    try {
      if (await page((source, ...values) => Boolean((0, eval)('(' + source + ')')(...values)), fn.toString(), ...args)) return;
    } catch (error) {
      if (i === 549) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 85));
  }
  throw Error('Timed out waiting for ' + fn.toString() + ' ' + JSON.stringify(args).slice(0, 200));
}
export const origin = process.env.TAZA_URL ?? 'http://127.0.0.1:4304';
export const bodyHas = text => document.body.innerText.includes(text);
export async function click(text, selector = 'body') {
  await waitFor((text, selector) => [...document.querySelectorAll(selector + ' button')].some(button =>
    !button.disabled && (button.innerText.trim() === text || button.getAttribute('aria-label') === text)), text, selector);
  await page((text, selector) => [...document.querySelectorAll(selector + ' button')].find(button =>
    !button.disabled && (button.innerText.trim() === text || button.getAttribute('aria-label') === text)).click(), text, selector);
}
export async function fill(selector, value) {
  await waitFor(selector => document.querySelector(selector), selector);
  await page((selector, value) => {
    const input = document.querySelector(selector);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, selector, value);
}
export async function navigate(view) {
  await cdp('Page.navigate', { url: origin + '/?view=' + view });
  await waitFor(() => document.querySelector('main h1'));
}
export const english = () => click('ENG', '[aria-label="Language switcher"]');
await cdp('Page.enable');
await cdp('Network.enable');
await cdp('Runtime.enable');
