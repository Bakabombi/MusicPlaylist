(function (global) {
  const STORAGE_KEY = 'music-playlist-data';
  const initialData = {
    playlists: [
      {
        id: '1',
        name: 'Chill buổi sáng',
        description: 'Nhạc nhẹ để bắt đầu ngày mới.',
        songIds: ['1', '3'],
        createdAt: '2026-07-07T08:30:00.000Z'
      },
      {
        id: '2',
        name: 'Workout',
        description: 'Nhạc sôi động cho buổi tập.',
        songIds: ['2', '5'],
        createdAt: '2026-07-07T09:00:00.000Z'
      },
      {
        id: '3',
        name: 'Focus & Study',
        description: 'Nhạc nền cho việc học tập và làm việc.',
        songIds: ['4', '6'],
        createdAt: '2026-07-07T09:15:00.000Z'
      }
    ],
    songs: [
      {
        id: '1',
        title: 'Sunset',
        artist: 'Lofi',
        album: 'Chill Vibes',
        coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        isActive: true,
        createdAt: '2026-07-07T08:30:00.000Z'
      },
      {
        id: '2',
        title: 'Stay Strong',
        artist: 'Nova',
        album: 'Workout',
        coverImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        isActive: true,
        createdAt: '2026-07-07T09:00:00.000Z'
      },
      {
        id: '3',
        title: 'Midnight Drive',
        artist: 'Ariel',
        album: 'Synth Pop',
        coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        isActive: true,
        createdAt: '2026-07-07T09:30:00.000Z'
      },
      {
        id: '4',
        title: 'Ocean Breeze',
        artist: 'Mina',
        album: 'Relaxing',
        coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        isActive: true,
        createdAt: '2026-07-07T09:45:00.000Z'
      },
      {
        id: '5',
        title: 'Neon Pulse',
        artist: 'Kairo',
        album: 'Electro',
        coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
        isActive: true,
        createdAt: '2026-07-07T10:00:00.000Z'
      },
      {
        id: '6',
        title: 'Golden Hour',
        artist: 'Sage',
        album: 'Acoustic',
        coverImage: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=80',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        isActive: true,
        createdAt: '2026-07-07T10:15:00.000Z'
      }
    ]
  };

  function readStore() {
    try {
      const stored = global.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && Array.isArray(parsed.playlists) && Array.isArray(parsed.songs)) {
          const existingSongTitles = new Set(parsed.songs.map((song) => String(song.title || '').toLowerCase()));
          const seededSongs = initialData.songs.filter((song) => !existingSongTitles.has(String(song.title).toLowerCase()));
          const existingPlaylistNames = new Set(parsed.playlists.map((playlist) => String(playlist.name || '').toLowerCase()));
          const seededPlaylists = initialData.playlists.filter((playlist) => !existingPlaylistNames.has(String(playlist.name).toLowerCase()));

          return {
            playlists: [...parsed.playlists.map((item) => ({ ...item })), ...seededPlaylists.map((item) => ({ ...item }))],
            songs: [...parsed.songs.map((item) => ({ ...item })), ...seededSongs.map((item) => ({ ...item }))]
          };
        }
      }
    } catch (error) {
      // Ignore and fall back to seed data.
    }

    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return {
      playlists: initialData.playlists.map((item) => ({ ...item })),
      songs: initialData.songs.map((item) => ({ ...item }))
    };
  }

  function persistStore(store) {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function nextId(items) {
    const ids = items.map((item) => Number(item.id) || 0);
    return String(Math.max(...ids, 0) + 1);
  }

  let store = readStore();

  const api = {
    async getPlaylists() {
      return store.playlists.map((item) => ({ ...item }));
    },
    async getSongs() {
      return store.songs.map((item) => ({ ...item }));
    },
    async createPlaylist(payload) {
      const playlist = {
        ...payload,
        id: nextId(store.playlists),
        songIds: Array.isArray(payload.songIds) ? payload.songIds : [],
        createdAt: new Date().toISOString()
      };
      store.playlists = [...store.playlists, playlist];
      persistStore(store);
      return { ...playlist };
    },
    async updatePlaylist(id, payload) {
      const index = store.playlists.findIndex((item) => String(item.id) === String(id));
      if (index < 0) {
        throw new Error('Không tìm thấy playlist');
      }
      const updatedPlaylist = {
        ...store.playlists[index],
        ...payload,
        id: String(id),
        songIds: Array.isArray(payload.songIds) ? payload.songIds : store.playlists[index].songIds || []
      };
      store.playlists = [...store.playlists.slice(0, index), updatedPlaylist, ...store.playlists.slice(index + 1)];
      persistStore(store);
      return { ...updatedPlaylist };
    },
    async deletePlaylist(id) {
      const exists = store.playlists.some((item) => String(item.id) === String(id));
      if (!exists) {
        throw new Error('Không tìm thấy playlist');
      }
      store.playlists = store.playlists.filter((item) => String(item.id) !== String(id));
      persistStore(store);
      return { deleted: true };
    },
    async createSong(payload) {
      const song = {
        ...payload,
        id: nextId(store.songs),
        isActive: payload.isActive !== false,
        createdAt: new Date().toISOString()
      };
      store.songs = [...store.songs, song];
      persistStore(store);
      return { ...song };
    },
    async updateSong(id, payload) {
      const index = store.songs.findIndex((item) => String(item.id) === String(id));
      if (index < 0) {
        throw new Error('Không tìm thấy bài hát');
      }
      const updatedSong = {
        ...store.songs[index],
        ...payload,
        id: String(id),
        isActive: payload.isActive !== undefined ? payload.isActive : store.songs[index].isActive
      };
      store.songs = [...store.songs.slice(0, index), updatedSong, ...store.songs.slice(index + 1)];
      persistStore(store);
      return { ...updatedSong };
    },
    async deleteSong(id) {
      const exists = store.songs.some((item) => String(item.id) === String(id));
      if (!exists) {
        throw new Error('Không tìm thấy bài hát');
      }
      store.songs = store.songs.filter((item) => String(item.id) !== String(id));
      store.playlists = store.playlists.map((playlist) => ({
        ...playlist,
        songIds: (playlist.songIds || []).filter((songId) => String(songId) !== String(id))
      }));
      persistStore(store);
      return { deleted: true };
    }
  };

  global.api = api;
})(window);
