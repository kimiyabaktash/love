Kimia.define("tabs/settings/model", (exports, get, session) => {
"use strict";

exports.useModel = useModel;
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
  const [backupNotice, setBackupNotice] = ViewState.state('');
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
