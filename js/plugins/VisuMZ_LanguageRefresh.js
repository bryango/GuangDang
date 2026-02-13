//=============================================================================
// VisuStella MZ - Language Refresh
// VisuMZ_LanguageRefresh.js
//=============================================================================

var Imported = Imported || {};
Imported.VisuMZ_LanguageRefresh = true;

var VisuMZ = VisuMZ || {};
VisuMZ.LanguageRefresh = VisuMZ.LanguageRefresh || {};
VisuMZ.LanguageRefresh.version = 1.00;

//=============================================================================
 /*:
 * @target MZ
 * @plugindesc [RPG Maker MZ] [Language Refresh] Refreshes windows on language change.
 * @author VisuStella (adapted from Options Core)
 * @orderAfter VisuMZ_1_MessageCore
 *
 * @help
 * ============================================================================
 * Introduction
 * ============================================================================
 *
 * This plugin extracts the window and scene refresh functionality from the
 * VisuStella MZ Options Core plugin and applies it independently for language
 * switching in the Message Core plugin. It triggers a full refresh of the
 * current scene's windows only when the language is changed, ensuring that
 * translated text is updated across the interface without dependency on the
 * full Options Core plugin.
 *
 * Features:
 * - Detects language changes via ConfigManager.
 * - Refreshes all windows in the current scene to apply new translations.
 * - Compatible with Message Core's text language system.
 * - No impact on performance outside of language switches.
 *
 * ============================================================================
 * Requirements
 * ============================================================================
 *
 * This plugin requires VisuMZ_1_MessageCore to be installed and text language
 * switching enabled in its parameters.
 *
 * ============================================================================
 * Usage
 * ============================================================================
 *
 * Install this plugin after Message Core. Language changes (e.g., via script
 * calls or integrated options) will automatically trigger scene window
 * refreshes.
 *
 * ============================================================================
 * Changelog
 * ============================================================================
 *
 * Version 1.00: October 26, 2025
 * - Initial release.
 */
//=============================================================================

(() => {

  // Assume Message Core adds 'language' to ConfigManager.
  // Alias ConfigManager.applyData to detect language changes.
  const _ConfigManager_applyData = ConfigManager.applyData;
  ConfigManager.applyData = function(config) {
    const oldLanguage = this.language;
    _ConfigManager_applyData.call(this, config);
    if (oldLanguage !== this.language) {
      // Trigger global refresh only on language change.
      const scene = SceneManager._scene;
      if (scene && typeof scene.refreshLanguage === 'function') {
        scene.refreshLanguage();
      }
    }
  };

  // Add refreshLanguage to Scene_Base for full window redraw.
  Scene_Base.prototype.refreshLanguage = function() {
    // Iterate through all child windows and refresh if method exists.
    // This mimics Options Core's refreshWindows() by redrawing content.
    this.children.forEach(child => {
      if (child instanceof Window_Base && typeof child.refresh === 'function') {
        child.refresh();  // Clears and redraws window contents fully.
      }
    });
  };

  // Extend to specific scenes that may need additional handling (e.g., menus, map).
  // These inherit the base refresh but can be customized if needed.
  const scenesToExtend = [
    Scene_Map, Scene_Menu, Scene_Item, Scene_Skill, Scene_Equip,
    Scene_Status, Scene_Options, Scene_Save, Scene_Load, Scene_Shop, Scene_Name
  ];

  scenesToExtend.forEach(sceneClass => {
    sceneClass.prototype.refreshLanguage = Scene_Base.prototype.refreshLanguage;
  });

  // For scenes without custom refresh, fallback to base.
  // If Message Window is active, ensure it's refreshed.
  const _Scene_Map_refreshLanguage = Scene_Map.prototype.refreshLanguage || Scene_Base.prototype.refreshLanguage;
  Scene_Map.prototype.refreshLanguage = function() {
    _Scene_Map_refreshLanguage.call(this);
    if (this._messageWindow) {
      this._messageWindow.refresh();
    }
  };

})();