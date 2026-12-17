Kimia.define("tabs/dreams/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
function useModel(props) {
  const {
    setSection,
    profile,
    tr,
    data,
    setData,
    setSharedTab
  } = props;
  const [dreamTitle, setDreamTitle] = (0, _react.useState)('');
  const [editingDreamId, setEditingDreamId] = (0, _react.useState)(null);
  const [editingDreamTitle, setEditingDreamTitle] = (0, _react.useState)('');
  const [heldDreamId, setHeldDreamId] = (0, _react.useState)(null);
  const dreamHoldTimer = (0, _react.useRef)(null);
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
  const saveDreamEdit = id => {
    if (!editingDreamTitle.trim()) return;
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        title: editingDreamTitle.trim()
      } : dream)
    }));
    setEditingDreamId(null);
    setEditingDreamTitle('');
  };
  const toggleDreamDone = id => {
    setData(current => ({
      ...current,
      dreams: current.dreams.map(dream => dream.id === id ? {
        ...dream,
        done: !dream.done,
        doneAt: dream.done ? undefined : new Date().toISOString()
      } : dream)
    }));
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
    heldDreamId,
    setHeldDreamId,
    setSharedTab,
    addDream,
    saveDreamEdit,
    toggleDreamDone,
    startDreamHold,
    clearDreamHold,
    deleteDream
  };
}

})
