(function () {
  const playlistForm = document.getElementById('playlistForm');
  const playlistNameInput = document.getElementById('playlistName');
  const playlistDescriptionInput = document.getElementById('playlistDescription');
  const playlistMessageEl = document.getElementById('playlistMessage');
  const playlistListEl = document.getElementById('playlistList');
  const librarySearchEl = document.getElementById('librarySearch');
  const libraryListEl = document.getElementById('libraryList');
  const libraryCountEl = document.getElementById('libraryCount');
  const playlistEmptyEl = document.getElementById('playlistEmpty');
  const playlistDetailEl = document.getElementById('playlistDetail');
  const playerAudioEl = document.getElementById('playerAudio');
  const playerTitleEl = document.getElementById('playerTitle');
  const playerArtistEl = document.getElementById('playerArtist');
  const playerStatusEl = document.getElementById('playerStatus');
  const playerPlayPauseEl = document.getElementById('playerPlayPause');
  const playerPrevEl = document.getElementById('playerPrev');
  const playerNextEl = document.getElementById('playerNext');
  const youtubePlayerContainerEl = document.getElementById('youtubePlayerContainer');

  let playlists = [];
  let songs = [];
  let selectedPlaylistId = null;
  let currentQueue = [];
  let currentSongIndex = -1;
  let currentSong = null;
  let youtubePlayer = null;
  let youtubePlayerReady = false;
  let youtubePlayerPendingVideoId = null;
  let youtubePlayerActive = false;

  function setMessage(message, type = 'muted') {
    playlistMessageEl.className = `small mt-2 text-${type}`;
    playlistMessageEl.textContent = message;
  }

  function isYouTubeUrl(url) {
    return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(url || '');
  }

  function getYouTubeVideoId(url) {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    return match ? match[1] : null;
  }

  function stopYouTubePlayer() {
    if (youtubePlayer && typeof youtubePlayer.stopVideo === 'function') {
      try {
        youtubePlayer.stopVideo();
      } catch (error) {
        // Ignore player errors.
      }
    }
    if (youtubePlayerContainerEl) {
      youtubePlayerContainerEl.innerHTML = '';
      youtubePlayerContainerEl.classList.add('d-none');
    }
    youtubePlayerActive = false;
  }

  function ensureYouTubePlayer(videoId) {
    if (!videoId || !youtubePlayerContainerEl) {
      return null;
    }

    if (!youtubePlayerReady || typeof YT === 'undefined' || typeof YT.Player !== 'function') {
      youtubePlayerPendingVideoId = videoId;
      return null;
    }

    if (!youtubePlayer) {
      youtubePlayer = new YT.Player(youtubePlayerContainerEl, {
        height: '0',
        width: '0',
        videoId,
        playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            youtubePlayerActive = true;
            youtubePlayerContainerEl.classList.remove('d-none');
            if (youtubePlayerPendingVideoId) {
              youtubePlayer.loadVideoById(youtubePlayerPendingVideoId);
              youtubePlayerPendingVideoId = null;
            }
          },
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.ENDED) {
              playNextSong();
            } else if (event.data === YT.PlayerState.PLAYING) {
              playerStatusEl.textContent = 'Đang phát';
              updatePlayerButtonLabel();
            } else if (event.data === YT.PlayerState.PAUSED) {
              playerStatusEl.textContent = 'Tạm dừng';
              updatePlayerButtonLabel();
            }
          }
        }
      });
    } else {
      youtubePlayer.loadVideoById(videoId);
    }

    youtubePlayerContainerEl.classList.remove('d-none');
    youtubePlayerActive = true;
    return youtubePlayer;
  }

  function getSelectedPlaylist() {
    return playlists.find((playlist) => String(playlist.id) === String(selectedPlaylistId)) || null;
  }

  function getPlaylistSongs(playlist) {
    if (!playlist) return [];
    return (playlist.songIds || [])
      .map((songId) => songs.find((song) => String(song.id) === String(songId)))
      .filter(Boolean);
  }

  function updatePlayerButtonLabel() {
    if (playerPlayPauseEl) {
      playerPlayPauseEl.textContent = playerAudioEl && !playerAudioEl.paused ? 'Tạm dừng' : 'Phát';
    }
  }

  function resetPlayerState() {
    currentQueue = [];
    currentSongIndex = -1;
    currentSong = null;
    playerTitleEl.textContent = 'Chọn một bài hát';
    playerArtistEl.textContent = '-';
    playerStatusEl.textContent = 'Chưa chọn bài';
    stopYouTubePlayer();
    playerAudioEl.pause();
    playerAudioEl.removeAttribute('src');
    playerAudioEl.load();
    updatePlayerButtonLabel();
  }

  function renderPlaylists(filter = '') {
    const q = filter.trim().toLowerCase();
    const filtered = playlists.filter((playlist) => {
      if (!q) return true;
      return `${playlist.name} ${playlist.description}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      playlistListEl.innerHTML = '<div class="text-muted small">Chưa có playlist nào.</div>';
      return;
    }

    playlistListEl.innerHTML = filtered.map((playlist) => `
      <button type="button" class="btn btn-outline-secondary text-start playlist-card ${String(selectedPlaylistId) === String(playlist.id) ? 'active' : ''}" data-playlist-id="${playlist.id}">
        <div class="fw-semibold">${playlist.name}</div>
        <div class="small text-muted">${playlist.description || 'Playlist cá nhân'}</div>
        <div class="small text-muted mt-1">${getPlaylistSongs(playlist).length} bài hát</div>
      </button>
    `).join('');
  }

  function renderLibrary(filter = '') {
    const q = filter.trim().toLowerCase();
    const filtered = songs.filter((song) => {
      if (!q) return true;
      return `${song.title} ${song.artist} ${song.album}`.toLowerCase().includes(q);
    });

    const isPlaying = (song) => currentSong && String(song.id) === String(currentSong.id);

    libraryCountEl.textContent = `${filtered.length}`;
    if (!filtered.length) {
      libraryListEl.innerHTML = '<div class="col-12 text-muted">Không có bài hát phù hợp.</div>';
      return;
    }

    libraryListEl.innerHTML = filtered.map((song) => `
      <div class="col-md-6">
        <div class="card shadow-sm h-100 library-card ${isPlaying(song) ? 'playing' : ''}" draggable="true" data-song-id="${song.id}">
          <img src="${song.coverImage}" alt="${song.title}" class="song-cover p-3" />
          <div class="card-body">
            <div class="d-flex justify-content-between gap-2 mb-2">
              <div>
                <h3 class="h6 mb-1">${song.title}</h3>
                <p class="small text-muted mb-0">${song.artist}</p>
              </div>
              <span class="badge ${song.isActive ? 'text-bg-success' : 'text-bg-secondary'}">${song.isActive ? 'Bật' : 'Tắt'}</span>
            </div>
            <p class="small text-muted mb-3">${song.album}</p>
            <div class="d-flex justify-content-between align-items-center gap-2">
              <span class="small text-muted">${isPlaying(song) ? 'Đang phát' : 'Kéo thả vào playlist'}</span>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-outline-primary" data-action="play" data-song-id="${song.id}">${isPlaying(song) ? 'Đang phát' : 'Phát'}</button>
                <button class="btn btn-sm btn-outline-primary" data-action="add" data-song-id="${song.id}">Thêm</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function renderPlaylistDetail(playlist) {
    if (!playlist) {
      playlistEmptyEl.classList.remove('d-none');
      playlistDetailEl.classList.add('d-none');
      return;
    }

    const playlistSongs = getPlaylistSongs(playlist);
    const isPlaying = (song) => currentSong && String(song.id) === String(currentSong.id);
    playlistEmptyEl.classList.add('d-none');
    playlistDetailEl.classList.remove('d-none');
    playlistDetailEl.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 class="h5 mb-1">${playlist.name}</h3>
          <p class="text-muted mb-0">${playlist.description || 'Playlist cá nhân'}</p>
        </div>
        <span class="badge text-bg-primary">${playlistSongs.length} bài hát</span>
      </div>
      <div class="list-group">
        ${playlistSongs.length ? playlistSongs.map((song) => `
          <div class="list-group-item d-flex justify-content-between align-items-center playlist-song-item ${isPlaying(song) ? 'playing' : ''}" draggable="true" data-song-id="${song.id}">
            <div>
              <div class="fw-semibold">${song.title}</div>
              <div class="small text-muted">${song.artist} • ${song.album}</div>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-sm btn-outline-primary" data-action="play" data-song-id="${song.id}">${isPlaying(song) ? 'Đang phát' : 'Phát'}</button>
              <button class="btn btn-sm btn-outline-secondary" data-action="toggle-song" data-song-id="${song.id}">${song.isActive ? 'Bật' : 'Tắt'}</button>
              <button class="btn btn-sm btn-outline-danger" data-action="remove-song" data-song-id="${song.id}">Bỏ</button>
            </div>
          </div>
        `).join('') : '<div class="list-group-item text-muted">Playlist này chưa có bài hát nào.</div>'}
      </div>
    `;
  }

  async function loadData() {
    try {
      playlists = await api.getPlaylists();
      songs = await api.getSongs();
      if (!selectedPlaylistId && playlists[0]) {
        selectedPlaylistId = playlists[0].id;
      }
      if (selectedPlaylistId && !playlists.some((playlist) => String(playlist.id) === String(selectedPlaylistId))) {
        selectedPlaylistId = playlists[0]?.id || null;
      }
      renderPlaylists();
      renderLibrary();
      const selectedPlaylist = getSelectedPlaylist();
      renderPlaylistDetail(selectedPlaylist);
    } catch (error) {
      setMessage(error.message || 'Không thể tải dữ liệu.', 'danger');
    }
  }

  async function addSongToPlaylist(playlistId, songId) {
    const playlist = playlists.find((item) => String(item.id) === String(playlistId));
    const song = songs.find((item) => String(item.id) === String(songId));
    if (!playlist || !song) return;
    if ((playlist.songIds || []).includes(String(songId))) {
      setMessage('Bài hát đã có trong playlist này.', 'warning');
      return;
    }
    const updatedSongIds = [...(playlist.songIds || []), String(songId)];
    await api.updatePlaylist(playlistId, { songIds: updatedSongIds });
    setMessage(`Đã thêm “${song.title}” vào playlist.`, 'success');
    await loadData();
  }

  async function removeSongFromPlaylist(playlistId, songId) {
    const playlist = playlists.find((item) => String(item.id) === String(playlistId));
    const song = songs.find((item) => String(item.id) === String(songId));
    if (!playlist || !song) return;
    const updatedSongIds = (playlist.songIds || []).filter((id) => String(id) !== String(songId));
    await api.updatePlaylist(playlistId, { songIds: updatedSongIds });
    if (currentSong && String(currentSong.id) === String(songId)) {
      resetPlayerState();
    }
    setMessage(`Đã bỏ “${song.title}” khỏi playlist.`, 'success');
    await loadData();
  }

  async function reorderSongs(playlistId, fromSongId, toSongId) {
    const playlist = playlists.find((item) => String(item.id) === String(playlistId));
    if (!playlist) return;
    const songIds = [...(playlist.songIds || [])];
    const fromIndex = songIds.indexOf(String(fromSongId));
    const toIndex = songIds.indexOf(String(toSongId));
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const [moved] = songIds.splice(fromIndex, 1);
    songIds.splice(toIndex, 0, moved);
    await api.updatePlaylist(playlistId, { songIds });
    await loadData();
  }

  async function playSong(songId, queue = []) {
    const song = songs.find((item) => String(item.id) === String(songId));
    if (!song) return;

    const nextQueue = Array.isArray(queue) && queue.length ? queue : songs.filter((item) => item.isActive);
    const nextIndex = nextQueue.findIndex((item) => String(item.id) === String(songId));

    currentQueue = nextQueue;
    currentSongIndex = nextIndex >= 0 ? nextIndex : 0;
    currentSong = song;
    renderPlaylists();
    renderLibrary();
    const selectedPlaylist = getSelectedPlaylist();
    renderPlaylistDetail(selectedPlaylist);
    playerTitleEl.textContent = song.title;
    playerArtistEl.textContent = song.artist;
    playerStatusEl.textContent = 'Đang chuẩn bị...';

    if (isYouTubeUrl(song.audioUrl)) {
      const videoId = getYouTubeVideoId(song.audioUrl);
      stopYouTubePlayer();
      if (videoId) {
        const player = ensureYouTubePlayer(videoId);
        if (player) {
          player.playVideo();
        } else {
          playerStatusEl.textContent = 'Đang tải trình phát YouTube...';
        }
      }
      updatePlayerButtonLabel();
      return;
    }

    stopYouTubePlayer();
    playerAudioEl.src = song.audioUrl || '';
    playerAudioEl.load();

    try {
      await playerAudioEl.play();
      playerStatusEl.textContent = 'Đang phát';
      updatePlayerButtonLabel();
    } catch (error) {
      playerStatusEl.textContent = 'Không thể phát ngay';
      updatePlayerButtonLabel();
    }
  }

  async function playNextSong() {
    if (!currentQueue.length) return;
    currentSongIndex = (currentSongIndex + 1) % currentQueue.length;
    await playSong(currentQueue[currentSongIndex].id, currentQueue);
  }

  async function playPreviousSong() {
    if (!currentQueue.length) return;
    currentSongIndex = (currentSongIndex - 1 + currentQueue.length) % currentQueue.length;
    await playSong(currentQueue[currentSongIndex].id, currentQueue);
  }

  playlistForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = playlistNameInput.value.trim();
    const description = playlistDescriptionInput.value.trim();
    if (!name) {
      setMessage('Vui lòng nhập tên playlist.', 'warning');
      return;
    }

    const created = await api.createPlaylist({ name, description, songIds: [] });
    selectedPlaylistId = created.id;
    playlistForm.reset();
    setMessage('Đã tạo playlist mới.', 'success');
    await loadData();
  });

  playlistListEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-playlist-id]');
    if (!button) return;
    selectedPlaylistId = button.dataset.playlistId;
    const selectedPlaylist = getSelectedPlaylist();
    renderPlaylists();
    renderPlaylistDetail(selectedPlaylist);
  });

  libraryListEl.addEventListener('click', async (event) => {
    const playButton = event.target.closest('[data-action="play"]');
    if (playButton) {
      const queue = selectedPlaylistId ? getPlaylistSongs(getSelectedPlaylist()) : songs.filter((song) => song.isActive);
      await playSong(playButton.dataset.songId, queue);
      return;
    }

    const addButton = event.target.closest('[data-action="add"]');
    if (!addButton) return;
    if (!selectedPlaylistId) {
      setMessage('Vui lòng chọn playlist trước khi thêm bài hát.', 'warning');
      return;
    }
    await addSongToPlaylist(selectedPlaylistId, addButton.dataset.songId);
  });

  libraryListEl.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.library-card');
    if (!card) return;
    event.dataTransfer.setData('text/plain', card.dataset.songId);
  });

  playlistDetailEl.addEventListener('dragstart', (event) => {
    const item = event.target.closest('.playlist-song-item');
    if (!item) return;
    event.dataTransfer.setData('text/plain', item.dataset.songId);
  });

  playlistDetailEl.addEventListener('dragover', (event) => {
    const item = event.target.closest('.playlist-song-item');
    if (item) {
      event.preventDefault();
      item.classList.add('drop-target');
    }
  });

  playlistDetailEl.addEventListener('dragleave', (event) => {
    const item = event.target.closest('.playlist-song-item');
    if (item) {
      item.classList.remove('drop-target');
    }
  });

  playlistDetailEl.addEventListener('drop', async (event) => {
    const item = event.target.closest('.playlist-song-item');
    if (item) {
      event.preventDefault();
      item.classList.remove('drop-target');
      const fromSongId = event.dataTransfer.getData('text/plain');
      if (fromSongId && selectedPlaylistId) {
        await reorderSongs(selectedPlaylistId, fromSongId, item.dataset.songId);
      }
      return;
    }

    if (!selectedPlaylistId) return;
    event.preventDefault();
    const songId = event.dataTransfer.getData('text/plain');
    if (songId) {
      await addSongToPlaylist(selectedPlaylistId, songId);
    }
  });

  playlistDetailEl.addEventListener('click', async (event) => {
    const playButton = event.target.closest('[data-action="play"]');
    if (playButton) {
      const queue = getPlaylistSongs(getSelectedPlaylist());
      await playSong(playButton.dataset.songId, queue);
      return;
    }

    const removeButton = event.target.closest('[data-action="remove-song"]');
    if (removeButton) {
      await removeSongFromPlaylist(selectedPlaylistId, removeButton.dataset.songId);
      return;
    }

    const toggleButton = event.target.closest('[data-action="toggle-song"]');
    if (!toggleButton) return;
    const song = songs.find((item) => String(item.id) === String(toggleButton.dataset.songId));
    if (!song) return;
    await api.updateSong(song.id, { ...song, isActive: !song.isActive });
    await loadData();
  });

  playerPlayPauseEl.addEventListener('click', async () => {
    if (!currentSong) return;

    if (isYouTubeUrl(currentSong.audioUrl)) {
      if (!youtubePlayer) {
        const videoId = getYouTubeVideoId(currentSong.audioUrl);
        if (!videoId) return;
        ensureYouTubePlayer(videoId);
        return;
      }

      const state = youtubePlayer.getPlayerState();
      if (state === YT.PlayerState.PLAYING) {
        youtubePlayer.pauseVideo();
      } else if (state === YT.PlayerState.PAUSED) {
        youtubePlayer.playVideo();
      }
      updatePlayerButtonLabel();
      return;
    }

    if (!playerAudioEl.src) return;
    if (playerAudioEl.paused) {
      await playerAudioEl.play();
      updatePlayerButtonLabel();
    } else {
      playerAudioEl.pause();
      updatePlayerButtonLabel();
    }
  });

  playerPrevEl.addEventListener('click', async () => {
    await playPreviousSong();
  });

  playerNextEl.addEventListener('click', async () => {
    await playNextSong();
  });

  playerAudioEl.addEventListener('play', () => {
    playerStatusEl.textContent = 'Đang phát';
    updatePlayerButtonLabel();
  });

  playerAudioEl.addEventListener('pause', () => {
    playerStatusEl.textContent = 'Tạm dừng';
    updatePlayerButtonLabel();
  });

  playerAudioEl.addEventListener('ended', async () => {
    await playNextSong();
  });

  window.onYouTubeIframeAPIReady = () => {
    youtubePlayerReady = true;
    if (youtubePlayerPendingVideoId) {
      ensureYouTubePlayer(youtubePlayerPendingVideoId);
      youtubePlayerPendingVideoId = null;
    }
  };

  librarySearchEl.addEventListener('input', (event) => {
    renderLibrary(event.target.value);
  });

  updatePlayerButtonLabel();
  loadData();
})();
