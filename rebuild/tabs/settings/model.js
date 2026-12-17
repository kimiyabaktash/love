Kimia.define("tabs/settings/model", (exports, get, session) => {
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
    language,
    changeLanguage,
    tr,
    data,
    setDataRaw,
    setShowProfileModal,
    periodCycles,
    setPeriodCycles,
    syncWithDrive,
    driveSession,
    driveKey,
    setDriveKey,
    driveUrl,
    setDriveUrl,
    online,
    driveStatus,
    driveError,
    syncing,
    lastSynced
  } = props;
  const [backupNotice, setBackupNotice] = (0, _react.useState)('');
  return {
    setSection,
    language,
    profile,
    setShowProfileModal,
    tr,
    changeLanguage,
    data,
    setDataRaw,
    online,
    driveUrl,
    setDriveUrl,
    driveKey,
    setDriveKey,
    driveSession,
    lastSynced,
    driveStatus,
    driveError,
    syncing,
    periodCycles,
    setPeriodCycles,
    backupNotice,
    setBackupNotice,
    syncWithDrive
  };
}

})
