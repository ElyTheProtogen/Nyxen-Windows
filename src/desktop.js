let spectrumVisible = true;

function deskButton(action, icon, label, extra = '') {
  return `<button data-act="${action}" ${extra} title="${label}" aria-label="${label}">${svg(icon, 21)}<span>${label}</span></button>`;
}

function deskSidebar() {
  const links = [
    ['Home','home','nav','page','home'], ['Tracks','lib','browse','cat','tracks'],
    ['Albums','lib','browse','cat','albums'], ['Artists','search','browse','cat','artists'],
    ['Genres','list','browse','cat','genres'], ['Playlists','list','nav','page','playlists'],
    ['Favorites','fav0','browse','cat','favorites'], ['Last Played','history','open-pl','pl','s:recent'],
    ['Most Played','chart','open-pl','pl','s:most'], ['Videos','play','nav','page','videos']
  ];
  const link = (label, icon, action, field, value, active) =>
    deskButton(action, icon, label, `class="navb ${active ? 'on' : ''}" data-${field}="${esc(value)}"`);
  const navigation = links.map(([label, icon, action, field, value]) => {
    const active = field === 'page' ? V.page === value : field === 'cat'
      ? V.page === 'library' && S.settings.cat === value : V.page === 'playlist' && V.arg === value;
    return link(label, icon, action, field, value, active);
  }).join('');
  const playlists = S.playlists.map(p => `<button class="navb desk-pl" data-act="open-pl" data-pl="${esc(p.id)}">${svg('lib',19)}<span>${esc(p.name)}<small>${p.ids.length} tracks</small></span></button>`).join('');
  $('#nav').innerHTML = navigation + '<div class="desk-library">Library' + deskButton('new-pl','add','Create playlist') + '</div>' + playlists;
}

function deskTransport() {
  const mode = S.settings.mode;
  return deskButton('desk-shuffle','shuffle','Shuffle', `aria-pressed="${mode === 'shuffle'}"`) +
    deskButton('prev','prev','Previous track') +
    deskButton('desk-play', audio.paused ? 'play' : 'pause', audio.paused ? 'Play' : 'Pause', 'class="desk-play"') +
    deskButton('next','next','Next track') +
    deskButton('desk-repeat',mode === 'one' ? 'repeat1' : 'repeat',MODE_NAME[mode], `aria-pressed="${mode === 'one' || mode === 'all'}"`);
}

function deskQueue() {
  const queued = Q.ids.length > 0;
  const list = queued ? Q.ids.map(track) : S.tracks;
  const count = list.length;
  const context = queued ? '' : reg(ids(list));
  const rows = list.map((t, i) => t ? `<button class="desk-row ${queued && Q.i === i ? 'selected' : ''}" data-act="${queued ? 'q-jump' : 'play'}" data-ctx="${context}" data-i="${i}">${art(t,'sm')}<span><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span><time>${fmt(t.duration)}</time></button>` : '').join('');
  return `<header>${svg('list')}<div><b>${queued ? 'Play queue' : 'Your tracks'}</b><small>${count} tracks · ${fmt(list.reduce((sum,t) => sum + (Number(t?.duration) || 0), 0))}</small></div>${deskButton('queue-toggle','more','Manage queue')}</header><div class="desk-rows">${rows || '<p>Imported tracks appear here.</p>'}</div>`;
}

function deskStage() {
  const t = cur || S.tracks[0];
  const cover = t?.cover ? `<img src="nyxen://cover/${encodeURIComponent(t.id)}" alt="">` : '';
  return `${t?.cover ? `<img class="desk-backdrop" src="nyxen://cover/${encodeURIComponent(t.id)}" alt="">` : ''}<div class="desk-art">${cover}</div><div class="desk-meta"><h1>${esc(t?.title || 'Your music starts here')}</h1><p>${t ? esc([t.artist,t.album].filter(Boolean).join(' · ')) : 'Open music from your PC to start listening.'}</p>
    ${t ? deskButton('fav',t.fav ? 'fav' : 'fav0','Favorite',`data-id="${esc(t.id)}"`) : '<button class="btn" data-act="import-files">Import music</button>'}
    <canvas id="viz2" class="viz" aria-label="Audio spectrum" ${spectrumVisible ? '' : 'hidden'}></canvas></div>`;
}

function pageHome() {
  return `<div class="desk-home"><article class="desk-deck"><div class="desk-stage">${deskStage()}</div>
    <div class="desk-transport">${deskTransport()}</div>
    <div class="seekrow"><span class="tcur">0:00</span><input aria-label="Seek" class="seekin" type="range" min="0" max="1000" value="0"><span class="tdur">0:00</span></div>
    <div class="desk-tools">${deskButton('nav','eq','Equalizer','data-page="studio"')}${deskButton('desk-reverb','repeat','Reverb')}${deskButton('desk-viz','chart','Visualizer',`aria-pressed="${spectrumVisible}"`)}${deskButton('lyrics','lib','Lyrics',cur ? '' : 'disabled')}${deskButton('queue-toggle','list','Queue')}</div>
    </article><aside class="desk-queue" aria-label="Current tracks">${deskQueue()}</aside></div>`;
}
