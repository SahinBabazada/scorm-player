/** Minimal SCORM 1.2 runtime JS that gets embedded in exported packages */
export const SCORM_RUNTIME_JS = `
// SCORM 1.2 API Wrapper
var ScormAPI = (function() {
  var api = null;
  var initialized = false;
  var finished = false;

  function findAPI(win) {
    var tries = 0;
    while (win.API == null && win.parent != null && win.parent != win) {
      tries++;
      if (tries > 7) return null;
      win = win.parent;
    }
    return win.API;
  }

  function getAPI() {
    var theAPI = findAPI(window);
    if (theAPI == null && window.opener != null) {
      theAPI = findAPI(window.opener);
    }
    return theAPI;
  }

  return {
    initialize: function() {
      api = getAPI();
      if (api == null) {
        console.warn("[SCORM] Could not find LMS API");
        return false;
      }
      var result = api.LMSInitialize("");
      initialized = (result === "true" || result === true);
      return initialized;
    },

    finish: function() {
      if (!initialized || finished || !api) return;
      api.LMSCommit("");
      api.LMSFinish("");
      finished = true;
    },

    getValue: function(key) {
      if (!initialized || !api) return "";
      return api.LMSGetValue(key);
    },

    setValue: function(key, value) {
      if (!initialized || !api) return;
      api.LMSSetValue(key, String(value));
    },

    setStatus: function(status) {
      this.setValue("cmi.core.lesson_status", status);
    },

    setScore: function(score) {
      this.setValue("cmi.core.score.raw", score);
      this.setValue("cmi.core.score.min", "0");
      this.setValue("cmi.core.score.max", "100");
    }
  };
})();
`;
