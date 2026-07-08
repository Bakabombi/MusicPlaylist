(function (global) {
  function formatDate(value) {
    if (!value) return 'Chưa có thông tin';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  function isValidUrl(value) {
    if (!value) return false;
    try {
      const url = new URL(value);
      return ['http:', 'https:'].includes(url.protocol);
    } catch (error) {
      return false;
    }
  }

  function validatePlaylistForm(data) {
    const errors = {};
    if (!data.name || data.name.trim().length < 3) {
      errors.name = 'Tên playlist phải có ít nhất 3 ký tự.';
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateSongForm(data) {
    const errors = {};
    if (!data.title || data.title.trim().length < 2) {
      errors.title = 'Tên bài hát không được để trống.';
    }
    if (!data.artist || data.artist.trim().length < 2) {
      errors.artist = 'Ca sĩ không được để trống.';
    }
    if (!data.album || data.album.trim().length < 2) {
      errors.album = 'Album không được để trống.';
    }
    if (!isValidUrl(data.coverImage)) {
      errors.coverImage = 'Vui lòng nhập URL ảnh bìa hợp lệ.';
    }
    if (!isValidUrl(data.audioUrl)) {
      errors.audioUrl = 'Vui lòng nhập URL bài hát hợp lệ.';
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  function clearFieldErrors(form) {
    form.querySelectorAll('[data-error-for]').forEach((item) => {
      item.textContent = '';
      item.classList.remove('d-block');
    });
    form.querySelectorAll('input, textarea').forEach((input) => {
      input.classList.remove('is-invalid');
    });
  }

  function showFieldErrors(form, errors) {
    clearFieldErrors(form);
    Object.entries(errors).forEach(([field, message]) => {
      const input = form.querySelector(`[name="${field}"]`);
      const errorItem = form.querySelector(`[data-error-for="${field}"]`);
      if (input) input.classList.add('is-invalid');
      if (errorItem) {
        errorItem.textContent = message;
        errorItem.classList.add('d-block');
      }
    });
  }

  global.utils = {
    formatDate,
    isValidUrl,
    validatePlaylistForm,
    validateSongForm,
    clearFieldErrors,
    showFieldErrors
  };
})(window);
