//=============================================================================
// VisuMZ_1_MessageCore_patch.js
//=============================================================================

/*:
 * @target MZ
 * @plugindesc [RPG Maker MZ] [Tier 1.5] [Version 1.00] [MessageCore_p]
 * @author 白万君
 * @base VisuMZ_1_MessageCore
 * @orderAfter VisuMZ_1_MessageCore
 *
 * @help
 * ============================================================================
 * 简介
 * ============================================================================
 *
 * 本插件是 VisuMZ_1_MessageCore 的补丁，提供了以下功能：
 * - 设置消息窗口的默认字体和字体大小。
 * - 在选项菜单中更改语言时，刷新整个选项窗口以应用新的语言翻译。
 *
 * 请在插件管理器中将本插件放置在 VisuMZ_1_MessageCore 之后，以确保正确加载。
 *
 * ============================================================================
 * 使用说明
 * ============================================================================
 *
 * 1. 确保本插件位于 VisuMZ_1_MessageCore 插件下方。
 * 2. 在插件参数中配置默认字体和字体大小：
 *    - Default Font Family：输入在 Message Core 中已加载的字体名称（fontFamily）。
 *    - Default Font Size：设置消息窗口的默认字体大小。
 * 3. 语言切换功能会自动检测语言选项（符号为 'textLocale'）的更改，并在确认时刷新选项窗口。
 *
 * ============================================================================
 * 插件参数
 * ============================================================================
 *
 * @param DefaultFontFamily
 * @text 默认字体
 * @desc 请先在 Message Core 中加载对应的字体，再在此处填写 fontFamily。
 * @type string
 * @default
 *
 * @param DefaultFontSize
 * @text 默认字体大小
 * @desc 默认消息窗口字体大小。
 * @type number
 * @min 0
 * @default 20
 *
 * 
 */

(() => {
    // 确保 VisuStella 插件正确加载
    if (!Imported.VisuMZ_1_MessageCore) {
        console.error("VisuMZ_1_MessageCore_patch.js 需要安装并启用 VisuMZ_1_MessageCore.js。");
        return;
    }

    const pluginName = "VisuMZ_1_MessageCore_patch";
    const parameters = PluginManager.parameters(pluginName);
    const defaultFontFamily = String(parameters['DefaultFontFamily'] || '');
    const defaultFontSize = Number(parameters['DefaultFontSize'] || 0);

    // --- 别名 Window_Base.prototype.resetFontSettings ---
    // 覆盖 resetFontSettings 方法以设置消息窗口的默认字体和大小
    const _alias_Window_Base_resetFontSettings = Window_Base.prototype.resetFontSettings;
    Window_Base.prototype.resetFontSettings = function() {
        // 调用原始方法以设置标准默认字体
        _alias_Window_Base_resetFontSettings.call(this);

        // 仅对消息窗口应用自定义默认字体和大小
        if (this instanceof Window_Message) {
            // 加载默认字体
            if (defaultFontFamily) {
                this.contents.fontFace = defaultFontFamily;
            }

            // 如果提供了有效的字体大小（非 0），则应用
            if (defaultFontSize > 0) {
                this.contents.fontSize = defaultFontSize;
            }
        }
    };

    // --- 别名 Window_Options.prototype.processOk ---
    // 在确认语言选项更改时刷新选项窗口
    const LANGUAGE_SYMBOL = 'textLocale'; // 语言选项符号，必要时可调整
    const _Window_Options_processOk = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function() {
        // 调用原始的 processOk 方法以处理确认操作
        _Window_Options_processOk.apply(this, arguments);

        // 获取当前选中的索引及其对应的符号
        const index = this.index();
        const symbol = this.commandSymbol(index);

        // 如果确认的选项是语言选项，则刷新整个选项窗口
        if (symbol === LANGUAGE_SYMBOL) {
            this.refresh();
        }
    };

})();