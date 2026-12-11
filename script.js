const $ = id => document.getElementById(id);
let lang = 'en';

const words = {
  en: {
    created: 'Metadata draft created', saved: 'Draft saved', copied: 'Copied', loaded: 'Draft loaded', deleted: 'Draft deleted',
    required: 'Please enter a video topic.', none: 'Create a draft first.', confirm: 'Delete this draft?',
    empty: 'Your saved drafts will show up here.', subscribe: 'If this helped, subscribe for more practical videos.',
    comment: 'What do you think? Share your thoughts in the comments.',
    share: 'Share this video with someone who may find it useful.', channel: 'Channel',
    hint: 'Smart, topic-aware templates — not an AI writer. Review all claims and keywords before publishing.'
  },
  hi: {
    created: 'मेटाडेटा ड्राफ्ट तैयार है', saved: 'ड्राफ्ट सेव हो गया', copied: 'कॉपी हो गया', loaded: 'ड्राफ्ट खुल गया', deleted: 'ड्राफ्ट हटा दिया',
    required: 'कृपया वीडियो का विषय लिखें।', none: 'पहले एक ड्राफ्ट बनाएँ।', confirm: 'क्या यह ड्राफ्ट हटाना है?',
    empty: 'आपके सेव किए ड्राफ्ट यहाँ दिखेंगे।', subscribe: 'अगर यह वीडियो उपयोगी लगा, तो ऐसे और वीडियो के लिए सब्सक्राइब करें।',
    comment: 'आपकी क्या राय है? कमेंट में बताएँ।',
    share: 'यह वीडियो उस व्यक्ति के साथ शेयर करें जिसे इससे मदद मिल सकती है।', channel: 'चैनल',
    hint: 'स्मार्ट, विषय के अनुसार टेम्पलेट — AI writer नहीं। पब्लिश करने से पहले जानकारी और कीवर्ड जाँचें।'
  }
};
const msg = key => words[lang][key] || words.en[key];
function toast(text) { $('toast').textContent = text; $('toast').classList.add('show'); setTimeout(() => $('toast').classList.remove('show'), 1700); }

$('langBtn').onclick = () => {
  lang = lang === 'en' ? 'hi' : 'en';
  $('langBtn').textContent = lang === 'en' ? 'हिंदी' : 'English';
  document.querySelectorAll('[data-en]').forEach(el => { el.innerHTML = el.dataset[lang]; });
  $('savedNote').textContent = lang === 'en' ? 'Saved on this device' : 'इस डिवाइस पर सेव';
  const hint = document.querySelector('.hint'); if (hint) hint.textContent = msg('hint');
  render();
};

function data() {
  return {
    topic: $('topic').value, format: $('format').value, audience: $('audience').value,
    keywords: $('keywords').value, notes: $('notes').value, cta: $('cta').value,
    channel: $('channel').value, outTitle: $('outTitle').value,
    outDescription: $('outDescription').value, outTags: $('outTags').value,
    outHashtags: $('outHashtags').value, updated: new Date().toISOString()
  };
}
function clean(value) { return value.trim().replace(/\s+/g, ' '); }
function slug(value) {
  return clean(value).replace(/[^\w\u0900-\u097F]+/g, '').replace(/^$/, 'Creator');
}
function unique(values) {
  const seen = new Set();
  return values.map(v => clean(v)).filter(v => v && !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase()));
}
function topicSignals(topic) {
  const t = topic.toLowerCase();
  const groups = [
    { test: /\b(ai|artificial intelligence|chatgpt|gemini|prompt|automation)\b|एआई|आर्टिफिशियल इंटेलिजेंस|चैटजीपीटी/, tags: ['AI tools', 'artificial intelligence', 'AI for beginners', 'AI productivity'], hash: ['AITools', 'ArtificialIntelligence'] },
    { test: /\b(youtube|creator|shorts|video|editing|thumbnail)\b|यूट्यूब|वीडियो|क्रिएटर/, tags: ['YouTube creator tips', 'video creation', 'content creator', 'video editing'], hash: ['YouTubeCreators', 'ContentCreation'] },
    { test: /\b(business|money|economics|factory|profit|startup|marketing)\b|बिजनेस|व्यापार|पैसा|फैक्ट्री|मुनाफा/, tags: ['business explained', 'business economics', 'how businesses work', 'entrepreneurship'], hash: ['Business', 'Economics'] },
    { test: /\b(student|study|exam|school|college|learning)\b|स्टूडेंट|पढ़ाई|परीक्षा|छात्र/, tags: ['student productivity', 'study tips', 'learning tools', 'education'], hash: ['Students', 'StudyTips'] },
    { test: /\b(excel|spreadsheet|pdf|document|invoice|billing)\b|एक्सेल|पीडीएफ|बिलिंग/, tags: ['productivity tools', 'digital tools', 'how to tutorial'], hash: ['Productivity', 'Tutorial'] }
  ];
  return groups.filter(g => g.test.test(t));
}
function makeTitle(topic, format, signals) {
  const cleanTopic = clean(topic).replace(/[.!?]+$/, '');
  const hasNumber = /^\d+/.test(cleanTopic);
  let title = cleanTopic;
  if (!hasNumber && signals.some(s => s.tags.includes('AI tools'))) title = lang === 'hi' ? cleanTopic + ' को आसान तरीके से समझें' : cleanTopic + ': A Simple Guide';
  else if (!hasNumber && signals.some(s => s.tags.includes('business explained'))) title = lang === 'hi' ? cleanTopic + ' से पैसा कैसे बनता है?' : 'How ' + cleanTopic + ' Makes Money';
  else if (!hasNumber && signals.some(s => s.tags.includes('student productivity'))) title = lang === 'hi' ? cleanTopic + ' के आसान टिप्स' : cleanTopic + ': Tips for Beginners';
  else if (!hasNumber && signals.some(s => s.tags.includes('YouTube creator tips'))) title = lang === 'hi' ? cleanTopic + ' — क्रिएटर्स के लिए गाइड' : cleanTopic + ' for Creators: A Quick Guide';
  if (format === 'short' && !/#shorts/i.test(title)) title += ' #Shorts';
  if (format === 'reel' && !/#reels/i.test(title)) title += ' #Reels';
  return title.slice(0, 100);
}
function make() {
  const topic = clean($('topic').value);
  if (!topic) { toast(msg('required')); $('topic').focus(); return; }
  const format = $('format').value;
  const audience = clean($('audience').value);
  const keywords = $('keywords').value.split(',').map(clean).filter(Boolean);
  const notes = clean($('notes').value);
  const signals = topicSignals(topic);
  const title = makeTitle(topic, format, signals);
  const intro = notes || (lang === 'hi' ? topic + ' के बारे में आसान और उपयोगी जानकारी जानें।' : 'Explore ' + topic + ' with clear, practical information.');
  const audienceLine = audience ? (lang === 'hi' ? 'यह वीडियो ' + audience + ' के लिए बनाया गया है।' : 'Made for ' + audience + '.') : '';
  const keywordLine = keywords.length ? (lang === 'hi' ? 'इस वीडियो में: ' : 'In this video: ') + keywords.join(', ') + '.' : '';
  const channelLine = clean($('channel').value) ? msg('channel') + ': ' + clean($('channel').value) : '';
  const cta = $('cta').value === 'none' ? '' : msg($('cta').value);
  const description = [intro, audienceLine, keywordLine, channelLine, cta].filter(Boolean).join('\n\n');
  const audienceTags = audience ? audience.split(/[;,]/).map(clean) : [];
  const contextualTags = signals.flatMap(s => s.tags);
  const baseTags = [topic, ...keywords, ...audienceTags, ...contextualTags, format === 'short' ? 'YouTube Shorts' : format === 'reel' ? 'Instagram Reels' : 'video tutorial'];
  const tags = unique(baseTags).slice(0, 15);
  const hashSeeds = [...keywords.slice(0, 3), ...signals.flatMap(s => s.hash), format === 'short' ? 'Shorts' : format === 'reel' ? 'Reels' : 'Video'];
  const hashtags = unique(hashSeeds.map(v => '#' + slug(v))).slice(0, 8);
  $('outTitle').value = title;
  $('outDescription').value = description;
  $('outTags').value = tags.join(', ');
  $('outHashtags').value = hashtags.join(' ');
  $('count').textContent = title.length;
  $('status').textContent = msg('created');
  toast(msg('created'));
}
$('form').onsubmit = event => { event.preventDefault(); make(); };
$('outTitle').oninput = () => { $('count').textContent = $('outTitle').value.length; };
$('clearBtn').onclick = () => {
  $('form').reset(); ['outTitle', 'outDescription', 'outTags', 'outHashtags'].forEach(id => { $(id).value = ''; });
  $('count').textContent = '0'; $('status').textContent = 'Not created yet';
};
document.querySelectorAll('[data-copy]').forEach(button => button.onclick = async () => {
  const value = $(button.dataset.copy).value; if (!value) return toast(msg('none'));
  await navigator.clipboard.writeText(value); toast(msg('copied'));
});
$('copyAll').onclick = async () => {
  if (!$('outTitle').value) return toast(msg('none'));
  const all = 'TITLE\n' + $('outTitle').value + '\n\nDESCRIPTION\n' + $('outDescription').value + '\n\nTAGS\n' + $('outTags').value + '\n\nHASHTAGS\n' + $('outHashtags').value;
  await navigator.clipboard.writeText(all); toast(msg('copied'));
};
function drafts() { try { return JSON.parse(localStorage.getItem('creatorkit-drafts') || '[]'); } catch { return []; } }
function render() {
  const saved = drafts(); $('draftCount').textContent = saved.length; $('draftList').innerHTML = '';
  if (!saved.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = msg('empty'); $('draftList').append(p); return; }
  saved.forEach((draft, index) => {
    const row = document.createElement('div'); row.className = 'draft';
    const info = document.createElement('div'), strong = document.createElement('strong'), small = document.createElement('small');
    strong.textContent = draft.outTitle || draft.topic; small.textContent = new Date(draft.updated).toLocaleString(); info.append(strong, small);
    const controls = document.createElement('div'), load = document.createElement('button'), del = document.createElement('button');
    load.textContent = lang === 'hi' ? 'खोलें' : 'Load';
    load.onclick = () => { Object.entries(draft).forEach(([key, value]) => { if ($(key)) $(key).value = value; }); $('count').textContent = $('outTitle').value.length; $('status').textContent = msg('loaded'); toast(msg('loaded')); };
    del.textContent = lang === 'hi' ? 'हटाएँ' : 'Delete';
    del.onclick = () => { if (confirm(msg('confirm'))) { const list = drafts(); list.splice(index, 1); localStorage.setItem('creatorkit-drafts', JSON.stringify(list)); render(); toast(msg('deleted')); } };
    controls.append(load, del); row.append(info, controls); $('draftList').append(row);
  });
}
$('saveBtn').onclick = () => {
  if (!$('outTitle').value) return toast(msg('none'));
  const saved = drafts(); saved.unshift(data()); localStorage.setItem('creatorkit-drafts', JSON.stringify(saved.slice(0, 30))); render(); toast(msg('saved'));
};
const hint = document.querySelector('.hint'); if (hint) hint.textContent = msg('hint');
render();
