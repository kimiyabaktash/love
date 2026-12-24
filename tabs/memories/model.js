Kimia.define("tabs/memories/model", (exports, get, session) => {
"use strict";

exports.useModel = useModel;
var _albumCovers = get("tabs/memories/album-covers");
var _helpers = get("app/helpers");
function useModel(props) {
  var _data$albums5, _data$albums7;
  const {
    profile,
    language,
    tr,
    data,
    setData
  } = props;
  const [memoryTitle, setMemoryTitle] = ViewState.state('');
  const [memoryNote, setMemoryNote] = ViewState.state('');
  const [memoryAlbumId, setMemoryAlbumId] = ViewState.state('');
  const [albumTitle, setAlbumTitle] = ViewState.state('');
  // 1.1.0.132 — the chosen album set stays (Kimiya: «انتخاب میکنیم
  // بمونه»): it is shared data, so closing the panel or reopening
  // the app keeps the same set on the album and marked in the gallery.
  const [newAlbumCover, setNewAlbumCoverState] = ViewState.state(() => _albumCovers.albumCoverOf(data.albumSet));
  const setNewAlbumCover = id => { setNewAlbumCoverState(id); setData(old => ({ ...old, albumSet: _albumCovers.albumCoverOf(id) })); };
  const [coverGalleryOpen, setCoverGalleryOpen] = ViewState.state(false);
  const [albumsDrawerOpen, setAlbumsDrawerOpen] = ViewState.state(false);
  const [albumStyleOpen, setAlbumStyleOpen] = ViewState.state(false);
  const [activeAlbumId, setActiveAlbumId] = ViewState.state(() => JSON.parse(session.getItem('jump') || '{}').album || 'all');
  const [editingAlbumId, setEditingAlbumId] = ViewState.state(null);
  const [editAlbumTitle, setEditAlbumTitle] = ViewState.state('');
  const [editAlbumCover, setEditAlbumCover] = ViewState.state('scene-aurora');
  const [deletingAlbumId, setDeletingAlbumId] = ViewState.state(null);
  const [pendingPhotos, setPendingPhotos] = ViewState.state([]);
  const [compressingPhotos, setCompressingPhotos] = ViewState.state(false);
  const [photoError, setPhotoError] = ViewState.state('');
  const [lightbox, setLightbox] = ViewState.state(null);
  const [editingMemoryId, setEditingMemoryId] = ViewState.state(null);
  const [memoryFormOpen, setMemoryFormOpen] = ViewState.state(false);
  const [albumView, setAlbumView] = ViewState.state('seasons');
  const [albumPage, setAlbumPage] = ViewState.state(0);
  const [memorySearch, setMemorySearch] = ViewState.state('');
  const [albumFlip, setAlbumFlip] = ViewState.state('next');
  const albumTouch = ViewState.ref(null);
  const [activeSeason, setActiveSeason] = ViewState.state(() => _helpers.albumSeasonOf(new Date().toISOString()));
  const [memoryRating, setMemoryRating] = ViewState.state(5);
  const [memoryDate, setMemoryDate] = ViewState.state(() => new Date().toISOString().slice(0, 10));
  const lightboxTouchStart = ViewState.ref(null);
  ViewState.watch(() => {
    if (!lightbox) return;
    const onKeyDown = event => {
      if (event.key === 'Escape') setLightbox(null);
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') setLightbox(current => {
        var _data$memories$find$p, _data$memories$find;
        if (!current) return current;
        const count = (_data$memories$find$p = (_data$memories$find = data.memories.find(item => item.id === current.memoryId)) === null || _data$memories$find === void 0 || (_data$memories$find = _data$memories$find.photos) === null || _data$memories$find === void 0 ? void 0 : _data$memories$find.length) !== null && _data$memories$find$p !== void 0 ? _data$memories$find$p : 0;
        if (!count) return null;
        const delta = event.key === 'ArrowRight' ? -1 : 1;
        return {
          ...current,
          index: (current.index + delta + count) % count
        };
      });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, data.memories]);
  const createMemoryAlbum = () => {
    if (!albumTitle.trim()) return;
    const album = {
      id: crypto.randomUUID(),
      title: albumTitle.trim(),
      createdAt: new Date().toISOString(),
      cover: _albumCovers.albumCoverOf(newAlbumCover)
    };
    setData(current => {
      var _current$albums;
      return {
        ...current,
        albums: [...((_current$albums = current.albums) !== null && _current$albums !== void 0 ? _current$albums : []), album]
      };
    });
    setMemoryAlbumId(album.id);
    setActiveAlbumId(album.id);
    setAlbumTitle('');
  };
  const albumCountOf = album => album.kind === 'food' ? data.memories.filter(m => m.kind === 'food' || m.albumId === album.id).length : album.kind === 'seasonal' ? data.memories.filter(m => m.kind !== 'food').length : data.memories.filter(m => m.albumId === album.id).length;
  const selectAlbum = album => {
    setActiveAlbumId(album ? album.id : 'all');
    setAlbumView((album === null || album === void 0 ? void 0 : album.kind) === 'food' ? 'food' : 'seasons');
    setAlbumPage(0);
  };
  const startEditAlbum = album => {
    setEditingAlbumId(album.id);
    setEditAlbumTitle(album.title);
    setEditAlbumCover(_albumCovers.albumCoverOf(album.cover));
    setDeletingAlbumId(null);
  };
  const saveEditAlbum = () => {
    if (!editingAlbumId || !editAlbumTitle.trim()) return;
    setData(current => {
      var _current$albums2;
      return {
        ...current,
        albums: ((_current$albums2 = current.albums) !== null && _current$albums2 !== void 0 ? _current$albums2 : []).map(a => a.id === editingAlbumId ? {
          ...a,
          title: editAlbumTitle.trim(),
          cover: _albumCovers.albumCoverOf(editAlbumCover)
        } : a)
      };
    });
    setEditingAlbumId(null);
  };
  const deleteAlbum = albumId => {
    setData(current => {
      var _current$albums3, _current$deletedAlbum;
      return {
        ...current,
        albums: ((_current$albums3 = current.albums) !== null && _current$albums3 !== void 0 ? _current$albums3 : []).filter(a => a.id !== albumId),
        deletedAlbumIds: [...new Set([...((_current$deletedAlbum = current.deletedAlbumIds) !== null && _current$deletedAlbum !== void 0 ? _current$deletedAlbum : []), albumId])],
        memories: current.memories.map(m => {
          var _find, _current$albums4;
          return m.albumId === albumId || ((_find = ((_current$albums4 = current.albums) !== null && _current$albums4 !== void 0 ? _current$albums4 : []).find(a => a.id === albumId)) === null || _find === void 0 ? void 0 : _find.kind) === 'food' && m.kind === 'food' ? {
            ...m,
            albumId: undefined,
            kind: 'memory'
          } : m;
        })
      };
    });
    if (activeAlbumId === albumId) selectAlbum(null);
    if (memoryAlbumId === albumId) setMemoryAlbumId('');
    setDeletingAlbumId(null);
    setEditingAlbumId(null);
  };
  const compressMemoryImage = async file => {
    if (file.type && !file.type.startsWith('image/')) throw new Error('فقط فایل تصویری انتخاب کن.');
    // Some phone photos (or browsers) fail createImageBitmap; fall back to
    // a plain image element so choosing a photo still works.
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      const url = URL.createObjectURL(file);
      try {
        bitmap = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('این عکس خوانده نشد؛ یک عکس دیگر انتخاب کن.'));
          img.src = url;
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    const width = bitmap.naturalWidth || bitmap.width;
    const height = bitmap.naturalHeight || bitmap.height;
    const scale = Math.min(1, 1600 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      if (bitmap.close) bitmap.close();
      throw new Error('فشرده‌سازی تصویر در این مرورگر ممکن نشد.');
    }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (bitmap.close) bitmap.close();
    // WebP keeps the photo crisp at a smaller size than JPEG; browsers
    // without WebP encoding fall back to JPEG at the same quality.
    const encode = (type, quality) => new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('تبدیل تصویر ناموفق بود.')), type, quality));
    let blob = await encode('image/webp', 0.82);
    if (blob.type !== 'image/webp') blob = await encode('image/jpeg', 0.82);
    if (blob.size > 450 * 1024) blob = await encode(blob.type, 0.68);
    if (blob.size > 900 * 1024) throw new Error('حجم عکس پس از فشرده‌سازی هنوز زیاد است؛ لطفاً عکس کوچک‌تری انتخاب کن.');
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.'));
      reader.readAsDataURL(blob);
    });
  };
  const handleMemoryPhotos = async files => {
    var _data$memories$find$p2, _data$memories$find2;
    if (!(files !== null && files !== void 0 && files.length)) return;
    const chosen = Array.from(files);
    const existingCount = editingMemoryId ? (_data$memories$find$p2 = (_data$memories$find2 = data.memories.find(memory => memory.id === editingMemoryId)) === null || _data$memories$find2 === void 0 || (_data$memories$find2 = _data$memories$find2.photos) === null || _data$memories$find2 === void 0 ? void 0 : _data$memories$find2.length) !== null && _data$memories$find$p2 !== void 0 ? _data$memories$find$p2 : 0 : 0;
    if (existingCount + pendingPhotos.length + chosen.length > 10) {
      setPhotoError('برای هر خاطره حداکثر ۱۰ عکس می‌توانی اضافه کنی.');
      return;
    }
    setCompressingPhotos(true);
    setPhotoError('');
    try {
      const compressed = await Promise.all(chosen.map(compressMemoryImage));
      setPendingPhotos(current => [...current, ...compressed]);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'فشرده‌سازی عکس انجام نشد.');
    } finally {
      setCompressingPhotos(false);
    }
  };
  const addMemory = () => {
    if (!memoryTitle.trim()) return;
    if (editingMemoryId) {
      setData(current => ({
        ...current,
        memories: current.memories.map(memory => {
          var _memory$photos, _find2, _data$albums, _find3, _data$albums2;
          return memory.id === editingMemoryId ? {
            ...memory,
            title: memoryTitle.trim(),
            note: memoryNote.trim(),
            albumId: memoryAlbumId || memory.albumId,
            photos: [...((_memory$photos = memory.photos) !== null && _memory$photos !== void 0 ? _memory$photos : []), ...pendingPhotos],
            kind: ((_find2 = ((_data$albums = data.albums) !== null && _data$albums !== void 0 ? _data$albums : []).find(a => a.id === (memoryAlbumId || memory.albumId))) === null || _find2 === void 0 ? void 0 : _find2.kind) === 'food' ? 'food' : 'memory',
            rating: ((_find3 = ((_data$albums2 = data.albums) !== null && _data$albums2 !== void 0 ? _data$albums2 : []).find(a => a.id === (memoryAlbumId || memory.albumId))) === null || _find3 === void 0 ? void 0 : _find3.kind) === 'food' ? memoryRating : memory.rating,
            createdAt: memoryDate ? new Date(memoryDate + 'T12:00:00').toISOString() : memory.createdAt
          } : memory;
        })
      }));
      setEditingMemoryId(null);
    } else {
      setData(current => {
        var _find4, _data$albums3, _find5, _data$albums4;
        return {
          ...current,
          memories: [{
            id: crypto.randomUUID(),
            title: memoryTitle.trim(),
            note: memoryNote.trim(),
            author: profile,
            createdAt: memoryDate ? new Date(memoryDate + 'T12:00:00').toISOString() : new Date().toISOString(),
            albumId: memoryAlbumId || (activeAlbumId !== 'all' ? activeAlbumId : undefined),
            photos: pendingPhotos,
            kind: ((_find4 = ((_data$albums3 = data.albums) !== null && _data$albums3 !== void 0 ? _data$albums3 : []).find(a => a.id === (memoryAlbumId || activeAlbumId))) === null || _find4 === void 0 ? void 0 : _find4.kind) === 'food' ? 'food' : 'memory',
            rating: ((_find5 = ((_data$albums4 = data.albums) !== null && _data$albums4 !== void 0 ? _data$albums4 : []).find(a => a.id === (memoryAlbumId || activeAlbumId))) === null || _find5 === void 0 ? void 0 : _find5.kind) === 'food' ? memoryRating : undefined
          }, ...current.memories]
        };
      });
    }
    setMemoryTitle('');
    setMemoryNote('');
    setPendingPhotos([]);
    setMemoryAlbumId('');
    setPhotoError('');
    setMemoryFormOpen(false);
  };
  const editMemory = id => {
    var _memory$albumId, _memory$rating;
    const memory = data.memories.find(item => item.id === id);
    if (!memory) return;
    setMemoryTitle(memory.title);
    setMemoryNote(memory.note);
    setMemoryAlbumId((_memory$albumId = memory.albumId) !== null && _memory$albumId !== void 0 ? _memory$albumId : '');
    setAlbumView(memory.kind === 'food' ? 'food' : 'seasons');
    if (memory.kind !== 'food') setActiveSeason(_helpers.albumSeasonOf(memory.createdAt));
    setMemoryRating((_memory$rating = memory.rating) !== null && _memory$rating !== void 0 ? _memory$rating : 5);
    setMemoryDate(new Date(memory.createdAt).toISOString().slice(0, 10));
    setPendingPhotos([]);
    setEditingMemoryId(id);
    setMemoryFormOpen(true);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  const cancelMemoryEdit = () => {
    setEditingMemoryId(null);
    setMemoryFormOpen(false);
    setMemoryTitle('');
    setMemoryNote('');
    setMemoryAlbumId('');
    setPendingPhotos([]);
    setPhotoError('');
  };
  const deleteMemory = id => {
    setData(current => {
      var _current$deletedMemor;
      return {
        ...current,
        memories: current.memories.filter(memory => memory.id !== id),
        deletedMemoryIds: [...new Set([...((_current$deletedMemor = current.deletedMemoryIds) !== null && _current$deletedMemor !== void 0 ? _current$deletedMemor : []), id])]
      };
    });
    if (editingMemoryId === id) cancelMemoryEdit();
  };
  const memoryQuery = memorySearch.trim().toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const activeAlbum = ((_data$albums5 = data.albums) !== null && _data$albums5 !== void 0 ? _data$albums5 : []).find(a => a.id === activeAlbumId);
  const visibleMemories = data.memories.filter(m => {
    var _data$albums6, _album$title, _ALBUM_SEASONS$find$f, _ALBUM_SEASONS$find, _m$photos;
    if (!memoryQuery) {
      if (activeAlbumId === 'all') return true;
      if ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food') return m.kind === 'food' || m.albumId === activeAlbum.id;
      if ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal') return m.kind !== 'food' && _helpers.albumSeasonOf(m.createdAt) === activeSeason;
      return m.albumId === activeAlbumId;
    }
    const album = ((_data$albums6 = data.albums) !== null && _data$albums6 !== void 0 ? _data$albums6 : []).find(a => a.id === m.albumId);
    const d = new Date(m.createdAt);
    const hay = [m.title, m.note, (_album$title = album === null || album === void 0 ? void 0 : album.title) !== null && _album$title !== void 0 ? _album$title : '', m.kind === 'food' ? 'سفره‌ی عاشقانه غذا food' : '', m.author === 'Kimia' ? ((globalThis.Couple?.woman??'زن')+" "+(globalThis.Couple?.woman??'Woman')) : m.author === 'Ramin' ? ((globalThis.Couple?.man??'مرد')+" "+(globalThis.Couple?.man??'Man')) : '', (_ALBUM_SEASONS$find$f = (_ALBUM_SEASONS$find = _helpers.ALBUM_SEASONS.find(x => x.id === _helpers.albumSeasonOf(m.createdAt))) === null || _ALBUM_SEASONS$find === void 0 ? void 0 : _ALBUM_SEASONS$find.fa) !== null && _ALBUM_SEASONS$find$f !== void 0 ? _ALBUM_SEASONS$find$f : '', new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d), new Intl.DateTimeFormat('en-CA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d), m.createdAt.slice(0, 10), (_m$photos = m.photos) !== null && _m$photos !== void 0 && _m$photos.length ? 'عکس photo' : ''].join(' ').toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[۰-۹]/g, x => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x)));
    return memoryQuery.split(/\s+/).every(w => hay.includes(w));
  });
  const albumBookTotal = visibleMemories.length + 2;
  const albumBookPage = Math.min(Math.max(albumPage, 0), albumBookTotal - 1);
  const albumBookAlbum = activeAlbumId !== 'all' ? ((_data$albums7 = data.albums) !== null && _data$albums7 !== void 0 ? _data$albums7 : []).find(a => a.id === activeAlbumId) : undefined;
  // With no single album open («همه»/seasonal), the gallery choice itself
  // is the book's set, so picking a model visibly changes cover, frame
  // and ending at once instead of only arming the next new album.
  const albumBookCover = 'cover-' + _albumCovers.albumCoverOf(albumBookAlbum ? albumBookAlbum.cover : newAlbumCover);
  const albumBookTitle = albumBookAlbum ? albumBookAlbum.title : '';
  // Light opening (Kimiya: quality photos, but no heavy/slow app): only
  // the chosen set's panels load up front; every gallery front loads
  // when a picker actually opens, and frame/back only for the chosen set.
  ViewState.watch(() => {
    _albumCovers.loadAlbumCover(albumBookCover.replace(/^cover-/, ''));
    if (coverGalleryOpen || albumsDrawerOpen || albumStyleOpen || editingAlbumId)
      _albumCovers.ALBUM_COVERS.forEach(c => _albumCovers.loadAlbumCoverFront(c.id));
  }, [albumBookCover, coverGalleryOpen, albumsDrawerOpen, albumStyleOpen, editingAlbumId]);
  return {
    language,
    profile,
    tr,
    data,
    setData,
    memoryTitle,
    setMemoryTitle,
    memoryNote,
    setMemoryNote,
    memoryAlbumId,
    setMemoryAlbumId,
    albumTitle,
    setAlbumTitle,
    newAlbumCover,
    setNewAlbumCover,
    coverGalleryOpen,
    setCoverGalleryOpen,
    albumsDrawerOpen,
    setAlbumsDrawerOpen,
    albumStyleOpen,
    setAlbumStyleOpen,
    activeAlbumId,
    editingAlbumId,
    setEditingAlbumId,
    editAlbumTitle,
    setEditAlbumTitle,
    editAlbumCover,
    setEditAlbumCover,
    deletingAlbumId,
    setDeletingAlbumId,
    pendingPhotos,
    setPendingPhotos,
    compressingPhotos,
    photoError,
    lightbox,
    setLightbox,
    editingMemoryId,
    memoryFormOpen,
    setMemoryFormOpen,
    albumView,
    albumPage,
    setAlbumPage,
    memorySearch,
    setMemorySearch,
    albumFlip,
    setAlbumFlip,
    albumTouch,
    activeSeason,
    setActiveSeason,
    memoryRating,
    setMemoryRating,
    memoryDate,
    setMemoryDate,
    lightboxTouchStart,
    createMemoryAlbum,
    albumCountOf,
    selectAlbum,
    startEditAlbum,
    saveEditAlbum,
    deleteAlbum,
    handleMemoryPhotos,
    addMemory,
    editMemory,
    cancelMemoryEdit,
    deleteMemory,
    activeAlbum,
    visibleMemories,
    albumBookTotal,
    albumBookPage,
    albumBookCover,
    albumBookTitle
  };
}

})
