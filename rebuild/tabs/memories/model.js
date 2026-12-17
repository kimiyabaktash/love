Kimia.define("tabs/memories/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _albumCovers = get("tabs/memories/album-covers");
var _helpers = get("app/helpers");
function useModel(props) {
  var _data$albumSeasonMode, _data$albumSeasonMode2, _data$albums5, _data$albums7;
  (0, _react.useEffect)(() => {
    _albumCovers.ALBUM_COVERS.forEach(c => (0, _albumCovers.loadAlbumCover)(c.id));
    _albumCovers.ALBUM_ENDINGS.forEach(c => (0, _albumCovers.loadAlbumEnding)(c.id));
  }, []);
  const {
    profile,
    language,
    tr,
    data,
    setData
  } = props;
  const [memoryTitle, setMemoryTitle] = (0, _react.useState)('');
  const [memoryNote, setMemoryNote] = (0, _react.useState)('');
  const [memoryAlbumId, setMemoryAlbumId] = (0, _react.useState)('');
  const [albumTitle, setAlbumTitle] = (0, _react.useState)('');
  const [newAlbumCover, setNewAlbumCover] = (0, _react.useState)('shiraz-garden');
  const [coverGalleryOpen, setCoverGalleryOpen] = (0, _react.useState)(false);
  const [albumsDrawerOpen, setAlbumsDrawerOpen] = (0, _react.useState)(false);
  const [albumStyleOpen, setAlbumStyleOpen] = (0, _react.useState)(false);
  const [albumEnding, setAlbumEnding] = (0, _react.useState)(() => (0, _albumCovers.albumEndingOf)(session.getItem('us-album-ending')));
  const chooseAlbumEnding = id => {
    setAlbumEnding(id);
    session.setItem('us-album-ending', id);
    (0, _albumCovers.loadAlbumEnding)(id);
  };
  const [activeAlbumId, setActiveAlbumId] = _react.useState(() => JSON.parse(session.getItem('jump') || '{}').album || 'all');
  const [editingAlbumId, setEditingAlbumId] = (0, _react.useState)(null);
  const [editAlbumTitle, setEditAlbumTitle] = (0, _react.useState)('');
  const [editAlbumCover, setEditAlbumCover] = (0, _react.useState)('shiraz-garden');
  const [deletingAlbumId, setDeletingAlbumId] = (0, _react.useState)(null);
  const [pendingPhotos, setPendingPhotos] = (0, _react.useState)([]);
  const [compressingPhotos, setCompressingPhotos] = (0, _react.useState)(false);
  const [photoError, setPhotoError] = (0, _react.useState)('');
  const [lightbox, setLightbox] = (0, _react.useState)(null);
  const [editingMemoryId, setEditingMemoryId] = (0, _react.useState)(null);
  const [memoryFormOpen, setMemoryFormOpen] = (0, _react.useState)(false);
  const [albumView, setAlbumView] = (0, _react.useState)('seasons');
  const [albumPage, setAlbumPage] = (0, _react.useState)(0);
  const [memorySearch, setMemorySearch] = (0, _react.useState)('');
  const [albumFlip, setAlbumFlip] = (0, _react.useState)('next');
  const albumTouch = (0, _react.useRef)(null);
  const [activeSeason, setActiveSeason] = (0, _react.useState)(() => (0, _helpers.albumSeasonOf)(new Date().toISOString()));
  const [memoryRating, setMemoryRating] = (0, _react.useState)(5);
  const [memoryDate, setMemoryDate] = (0, _react.useState)(() => new Date().toISOString().slice(0, 10));
  const lightboxTouchStart = (0, _react.useRef)(null);
  (0, _react.useEffect)(() => {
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
      cover: (0, _albumCovers.albumCoverOf)(newAlbumCover)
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
    setEditAlbumCover((0, _albumCovers.albumCoverOf)(album.cover));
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
          cover: (0, _albumCovers.albumCoverOf)(editAlbumCover)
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
    if (!file.type.startsWith('image/')) throw new Error('فقط فایل تصویری انتخاب کن.');
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      throw new Error('فشرده‌سازی تصویر در این مرورگر ممکن نشد.');
    }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    let blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('تبدیل تصویر ناموفق بود.')), 'image/jpeg', 0.76));
    if (blob.size > 450 * 1024) blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('فشرده‌سازی تصویر ناموفق بود.')), 'image/jpeg', 0.58));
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
    if (memory.kind !== 'food') setActiveSeason((0, _helpers.albumSeasonOf)(memory.createdAt));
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
  const albumSeasonDefaults = {
    spring: 'combined',
    summer: 'garden',
    autumn: 'combined',
    winter: 'cinematic'
  };
  const activeAlbumModel = (_data$albumSeasonMode = (_data$albumSeasonMode2 = data.albumSeasonModels) === null || _data$albumSeasonMode2 === void 0 ? void 0 : _data$albumSeasonMode2[activeSeason]) !== null && _data$albumSeasonMode !== void 0 ? _data$albumSeasonMode : albumSeasonDefaults[activeSeason];
  const memoryQuery = memorySearch.trim().toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const activeAlbum = ((_data$albums5 = data.albums) !== null && _data$albums5 !== void 0 ? _data$albums5 : []).find(a => a.id === activeAlbumId);
  const visibleMemories = data.memories.filter(m => {
    var _data$albums6, _album$title, _ALBUM_SEASONS$find$f, _ALBUM_SEASONS$find, _m$photos;
    if (!memoryQuery) {
      if (activeAlbumId === 'all') return true;
      if ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'food') return m.kind === 'food' || m.albumId === activeAlbum.id;
      if ((activeAlbum === null || activeAlbum === void 0 ? void 0 : activeAlbum.kind) === 'seasonal') return m.kind !== 'food' && (0, _helpers.albumSeasonOf)(m.createdAt) === activeSeason;
      return m.albumId === activeAlbumId;
    }
    const album = ((_data$albums6 = data.albums) !== null && _data$albums6 !== void 0 ? _data$albums6 : []).find(a => a.id === m.albumId);
    const d = new Date(m.createdAt);
    const hay = [m.title, m.note, (_album$title = album === null || album === void 0 ? void 0 : album.title) !== null && _album$title !== void 0 ? _album$title : '', m.kind === 'food' ? 'سفره‌ی عاشقانه غذا food' : '', m.author === 'Kimia' ? 'کیمیا Kimia' : m.author === 'Ramin' ? 'رامین Ramin' : '', (_ALBUM_SEASONS$find$f = (_ALBUM_SEASONS$find = _helpers.ALBUM_SEASONS.find(x => x.id === (0, _helpers.albumSeasonOf)(m.createdAt))) === null || _ALBUM_SEASONS$find === void 0 ? void 0 : _ALBUM_SEASONS$find.fa) !== null && _ALBUM_SEASONS$find$f !== void 0 ? _ALBUM_SEASONS$find$f : '', new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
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
  const albumBookCover = 'cover-' + (0, _albumCovers.albumCoverOf)(albumBookAlbum === null || albumBookAlbum === void 0 ? void 0 : albumBookAlbum.cover);
  const albumBookTitle = albumBookAlbum ? albumBookAlbum.title : tr('خاطرات ما', 'Our Memories');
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
    albumEnding,
    chooseAlbumEnding,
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
    activeAlbumModel,
    activeAlbum,
    visibleMemories,
    albumBookTotal,
    albumBookPage,
    albumBookCover,
    albumBookTitle
  };
}

})
