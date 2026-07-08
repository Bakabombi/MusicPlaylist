(function () {
  const playlistTableBody = document.getElementById('playlistTableBody');
  const songTableBody = document.getElementById('songTableBody');
  const adminAlert = document.getElementById('adminAlert');
  const playlistForm = document.getElementById('playlistForm');
  const songForm = document.getElementById('songForm');

  let playlists = [];
  let songs = [];
  let editingPlaylistId = null;
  let editingSongId = null;

  function showAlert(message, type = 'success') {
    adminAlert.className = `alert alert-${type}`;
    adminAlert.textContent = message;
    adminAlert.classList.remove('d-none');
  }

  function clearAlert() {
    adminAlert.className = 'alert d-none';
    adminAlert.textContent = '';
  }

  function renderPlaylists() {
    if (!playlists.length) {
      playlistTableBody.innerHTML = '<tr><td colspan="3" class="text-muted text-center">Chưa có playlist nào.</td></tr>';
      return;
    }

    playlistTableBody.innerHTML = playlists.map((playlist) => `
      <tr>
        <td><strong>${playlist.name}</strong></td>
        <td>${playlist.description || 'Không có mô tả'}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary me-2" data-action="edit-playlist" data-id="${playlist.id}">Sửa</button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete-playlist" data-id="${playlist.id}">Xoá</button>
        </td>
      </tr>
    `).join('');
  }

  function renderSongs() {
    if (!songs.length) {
      songTableBody.innerHTML = '<tr><td colspan="4" class="text-muted text-center">Chưa có bài hát nào.</td></tr>';
      return;
    }

    songTableBody.innerHTML = songs.map((song) => `
      <tr>
        <td>
          <strong>${song.title}</strong><br />
          <small class="text-muted">${song.album}</small>
        </td>
        <td>${song.artist}</td>
        <td><span class="badge ${song.isActive ? 'text-bg-success' : 'text-bg-secondary'}">${song.isActive ? 'Bật' : 'Tắt'}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary me-2" data-action="edit-song" data-id="${song.id}">Sửa</button>
          <button class="btn btn-sm btn-outline-danger" data-action="delete-song" data-id="${song.id}">Xoá</button>
        </td>
      </tr>
    `).join('');
  }

  function resetPlaylistForm() {
    playlistForm.reset();
    editingPlaylistId = null;
    window.utils.clearFieldErrors(playlistForm);
  }

  function resetSongForm() {
    songForm.reset();
    editingSongId = null;
    window.utils.clearFieldErrors(songForm);
  }

  async function loadData() {
    try {
      clearAlert();
      playlists = await api.getPlaylists();
      songs = await api.getSongs();
      renderPlaylists();
      renderSongs();
    } catch (error) {
      showAlert(error.message || 'Không thể tải dữ liệu.', 'danger');
    }
  }

  playlistForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(playlistForm).entries());
    const validation = window.utils.validatePlaylistForm(formData);
    if (!validation.isValid) {
      window.utils.showFieldErrors(playlistForm, validation.errors);
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        songIds: []
      };

      if (editingPlaylistId) {
        await api.updatePlaylist(editingPlaylistId, payload);
        showAlert('Cập nhật playlist thành công.', 'success');
      } else {
        await api.createPlaylist(payload);
        showAlert('Thêm playlist thành công.', 'success');
      }

      resetPlaylistForm();
      await loadData();
    } catch (error) {
      showAlert(error.message || 'Không thể lưu playlist.', 'danger');
    }
  });

  songForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(songForm).entries());
    const validation = window.utils.validateSongForm(formData);
    if (!validation.isValid) {
      window.utils.showFieldErrors(songForm, validation.errors);
      return;
    }

    try {
      const payload = {
        title: formData.title.trim(),
        artist: formData.artist.trim(),
        album: formData.album.trim(),
        coverImage: formData.coverImage.trim(),
        audioUrl: formData.audioUrl.trim(),
        isActive: true
      };

      if (editingSongId) {
        await api.updateSong(editingSongId, payload);
        showAlert('Cập nhật bài hát thành công.', 'success');
      } else {
        await api.createSong(payload);
        showAlert('Thêm bài hát thành công.', 'success');
      }

      resetSongForm();
      await loadData();
    } catch (error) {
      showAlert(error.message || 'Không thể lưu bài hát.', 'danger');
    }
  });

  playlistTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'edit-playlist') {
      const playlist = playlists.find((item) => String(item.id) === String(id));
      if (!playlist) return;
      editingPlaylistId = id;
      document.getElementById('playlistName').value = playlist.name || '';
      document.getElementById('playlistDescription').value = playlist.description || '';
      window.utils.clearFieldErrors(playlistForm);
      return;
    }

    if (action === 'delete-playlist') {
      if (!confirm('Bạn có chắc muốn xoá playlist này?')) return;
      try {
        await api.deletePlaylist(id);
        showAlert('Xoá playlist thành công.', 'success');
        await loadData();
      } catch (error) {
        showAlert(error.message || 'Không thể xoá playlist.', 'danger');
      }
    }
  });

  songTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'edit-song') {
      const song = songs.find((item) => String(item.id) === String(id));
      if (!song) return;
      editingSongId = id;
      document.getElementById('songTitle').value = song.title || '';
      document.getElementById('songArtist').value = song.artist || '';
      document.getElementById('songAlbum').value = song.album || '';
      document.getElementById('songCoverImage').value = song.coverImage || '';
      document.getElementById('songAudioUrl').value = song.audioUrl || '';
      window.utils.clearFieldErrors(songForm);
      return;
    }

    if (action === 'delete-song') {
      if (!confirm('Bạn có chắc muốn xoá bài hát này?')) return;
      try {
        await api.deleteSong(id);
        showAlert('Xoá bài hát thành công.', 'success');
        await loadData();
      } catch (error) {
        showAlert(error.message || 'Không thể xoá bài hát.', 'danger');
      }
    }
  });

  document.getElementById('newPlaylistBtn').addEventListener('click', resetPlaylistForm);
  document.getElementById('newSongBtn').addEventListener('click', resetSongForm);

  loadData();
})();
