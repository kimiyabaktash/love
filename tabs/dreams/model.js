Kimia.define("tabs/dreams/model", (exports, get, session) => {
"use strict";

exports.useModel = useModel;
function useModel(props) {
  const {
    setSection,
    profile,
    tr,
    data,
    setData,
    setSharedTab
  } = props;
  const [dreamTitle, setDreamTitle] = ViewState.state('');
  const [editingDreamId, setEditingDreamId] = ViewState.state(null);
  const [editingDreamTitle, setEditingDreamTitle] = ViewState.state('');
  const [editingDreamDate, setEditingDreamDate] = ViewState.state('');
  const [heldDreamId, setHeldDreamId] = ViewState.state(null);
  const dreamHoldTimer = ViewState.ref(null);
  const addDream = () => {
    if (!dreamTitle.trim()) return;
    setData(current => ({
      ...current,
      dreams: [{
        id: crypto.randomUUID(),
        title: dreamTitle.trim(),
        done: false,
        author: profile,
        createdAt: new Date().toISOString()
      }, ...current.dreams]
    }));
    setDreamTitle('');
  };
  const startDreamEdit = dream => {
    setEditingDreamId(dream.id);
    setEditingDreamTitle(dream.title);
    setEditingDreamDate(dream.doneAt ? dream.doneAt.slice(0, 10) : '');
  };
  const saveDreamEdit = id => {
    if (!editingDreamTitle.trim()) return;
    // 1.1.0.93 — Kimiya: the edit form also carries the dream's date;
    // setting a date means we lived it that day.
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        title: editingDreamTitle.trim(),
        done: editingDreamDate ? true : dream.done,
        doneAt: editingDreamDate ? new Date(editingDreamDate + 'T12:00:00').toISOString() : dream.doneAt
      } : dream)
    }));
    setEditingDreamId(null);
    setEditingDreamTitle('');
    setEditingDreamDate('');
  };
  const setDreamDone = (id, done) => {
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        done,
        doneAt: done ? (dream.doneAt || new Date().toISOString()) : undefined
      } : dream)
    }));
  };
  const toggleDreamDone = id => {
    const dream = (data.dreams || []).find(d => d.id === id);
    if (dream) setDreamDone(id, !dream.done);
  };
  const startDreamHold = id => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current);
    dreamHoldTimer.current = window.setTimeout(() => setHeldDreamId(id), 550);
  };
  const clearDreamHold = () => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current);
    dreamHoldTimer.current = null;
  };
  const deleteDream = id => {
    setData(current => {
      var _current$deletedDream;
      return {
        ...current,
        dreams: current.dreams.filter(dream => dream.id !== id),
        deletedDreamIds: [...new Set([...((_current$deletedDream = current.deletedDreamIds) !== null && _current$deletedDream !== void 0 ? _current$deletedDream : []), id])]
      };
    });
    setHeldDreamId(null);
  };
  return {
    setSection,
    tr,
    data,
    setData,
    dreamTitle,
    setDreamTitle,
    editingDreamId,
    setEditingDreamId,
    editingDreamTitle,
    setEditingDreamTitle,
    editingDreamDate,
    setEditingDreamDate,
    startDreamEdit,
    heldDreamId,
    setHeldDreamId,
    setSharedTab,
    addDream,
    saveDreamEdit,
    toggleDreamDone,
    setDreamDone,
    startDreamHold,
    clearDreamHold,
    deleteDream
  };
}

})
