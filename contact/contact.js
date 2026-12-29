const form = document.querySelector('form');
const result = document.querySelector('.result');
const { topic, message } = form.elements;
const params = new URLSearchParams(location.search);
if (params.get('app') === 'firewood') topic.value = 'firewood';
const initialTopic = topic.value;

// Direct preview links can specify a stamp. Regular visits get a fresh pick.
const stamp = document.querySelector('.stamp');
const designs = [
  { id: 'flamingo', label: 'Flamingo', loop: 'flamingoSquad.webp', still: 'flamingo-still.png' },
  { id: 'pawn', label: 'Chess 2 pawn', loop: 'stamp-pawn.webp', still: 'stamp-pawn-still.webp' },
  { id: 'pom', label: 'Running Pom', loop: 'stamp-pom.webp', still: 'stamp-pom-still.webp' }
];
const previewIndex = designs.findIndex(design => design.id === params.get('stamp'));
const randomStamp = () => Math.floor(Math.random() * designs.length);
let designIndex = previewIndex < 0 ? randomStamp() : previewIndex;
function showStamp() {
  const design = designs[designIndex];
  stamp.dataset.stamp = design.id;
  stamp.setAttribute('aria-label', design.label + ' stamp. Show next stamp');
  stamp.querySelector('source').srcset = '../assets/' + design.still;
  stamp.querySelector('img').src = '../assets/' + design.loop;
}
showStamp();
window.addEventListener('pageshow', event => {
  if (event.persisted && previewIndex < 0) {
    designIndex = randomStamp();
    showStamp();
  }
});
stamp.addEventListener('click', () => {
  designIndex = (designIndex + 1) % designs.length;
  showStamp();
  if (previewIndex < 0) return;
  const url = new URL(location.href);
  url.searchParams.set('stamp', designs[designIndex].id);
  history.replaceState(null, '', url);
});

message.addEventListener('input', () => message.setCustomValidity(''));

const send = form.querySelector('.send');
const statusLine = form.querySelector('.send-status');
function showProblem(text) {
  const email = document.querySelector('.email').cloneNode(true);
  statusLine.replaceChildren(text + ' You can also email ', email, ' directly.');
}

function setSending(sending) {
  for (const control of form.elements) control.disabled = sending;
  form.setAttribute('aria-busy', String(sending));
  send.querySelector('span').textContent = sending ? 'Sending…' : 'Send message';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.disabled || form.hidden || form.elements.botcheck.checked) return;
  if (!message.value.trim()) {
    message.setCustomValidity('Please enter a message.');
    message.reportValidity();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  data.name = data.name.trim();
  data.topic = topic.selectedOptions[0].text;
  data.subject = '[Screen Toys] ' + data.topic + ' — ' + data.name;
  data.from_name = 'Screen Toys Contact';
  data.replyto = data.email;
  statusLine.textContent = '';
  setSending(true);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
      redirect: 'error'
    });
    if (response.status === 429) {
      showProblem('Too many requests. Please try again later.');
      return;
    }
    if (!response.ok || (await response.json()).success !== true) {
      showProblem('Your message couldn’t be sent. Please try again.');
      return;
    }
    form.reset();
    topic.value = initialTopic;
    form.hidden = true;
    result.hidden = false;
    result.querySelector('h2').focus();
  } catch {
    showProblem('We couldn’t confirm your message was sent. Your draft is still here.');
  } finally {
    clearTimeout(timeout);
    setSending(false);
  }
});
result.querySelector('.again').addEventListener('click', () => {
  result.hidden = true;
  form.hidden = false;
  form.elements.name.focus();
});
send.disabled = false;
