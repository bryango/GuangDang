/*:
 * @target MZ
 * @plugindesc [CN] v1.3 兼容版。可隐藏选项并设置隐藏选项默认值，窗口居中。
 * @author Gemini (Google)
 * @version 1.3.0
 *
 * @help
 * ============================================================================ 
 * 更新日志
 * ============================================================================ 
 * v1.3.0 (2025-10-15)
 * - 增加隐藏选项的默认值设置
 * - 选项窗口保持原尺寸并居中显示
 * - 保持与其他选项窗口插件兼容
 *
 * ============================================================================ 
 * 使用说明
 * ============================================================================ 
 * 1. 将本插件放入项目的 js/plugins 文件夹中。
 * 2. 在 RPG Maker MZ 编辑器中打开“插件管理器”。
 * 3. 添加本插件并启用它。
 * 4. 在右侧插件参数中：
 *    - 设置隐藏选项 = true 以从选项菜单移除
 *    - 对隐藏的选项，可以在默认值参数中设置其默认状态或音量
 * 
 * 注意：
 * - 默认值仅在隐藏选项时生效
 * - 玩家无法在游戏内修改隐藏选项
 *
 * ============================================================================ 
 * 插件参数
 * ============================================================================ 
 *
 * @param ---常规选项---
 * @default
 *
 * @param hideAlwaysDash
 * @text 隐藏 '始终冲刺'
 * @type boolean
 * @default false
 *
 * @param hideCommandRemember
 * @text 隐藏 '记住指令'
 * @type boolean
 * @default false
 *
 * @param hideTouchUI
 * @text 隐藏 '触摸UI'
 * @type boolean
 * @default false
 *
 * @param ---音量选项---
 * @default
 *
 * @param hideBgmVolume
 * @text 隐藏 'BGM 音量'
 * @type boolean
 * @default false
 *
 * @param hideBgsVolume
 * @text 隐藏 'BGS 音量'
 * @type boolean
 * @default false
 *
 * @param hideMeVolume
 * @text 隐藏 'ME 音量'
 * @type boolean
 * @default false
 *
 * @param hideSeVolume
 * @text 隐藏 'SE 音量'
 * @type boolean
 * @default false
 *
 * @param ---默认值设置---
 * @default
 *
 * @param defaultAlwaysDash
 * @text '始终冲刺' 默认值
 * @type boolean
 * @default false
 * @desc 仅在隐藏该选项时生效
 *
 * @param defaultCommandRemember
 * @text '记住指令' 默认值
 * @type boolean
 * @default false
 *
 * @param defaultTouchUI
 * @text '触摸UI' 默认值
 * @type boolean
 * @default false
 *
 * @param defaultBgmVolume
 * @text 'BGM 音量' 默认值
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 * @param defaultBgsVolume
 * @text 'BGS 音量' 默认值
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 * @param defaultMeVolume
 * @text 'ME 音量' 默认值
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 * @param defaultSeVolume
 * @text 'SE 音量' 默认值
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 */

(() => {
    const pluginName = "QH_RemoveOptionsFromMenu";
    const parameters = PluginManager.parameters(pluginName);

    const hideOptions = {
        alwaysDash: parameters.hideAlwaysDash === 'true',
        commandRemember: parameters.hideCommandRemember === 'true',
        touchUI: parameters.hideTouchUI === 'true',
        bgmVolume: parameters.hideBgmVolume === 'true',
        bgsVolume: parameters.hideBgsVolume === 'true',
        meVolume: parameters.hideMeVolume === 'true',
        seVolume: parameters.hideSeVolume === 'true'
    };

    const defaultValues = {
        alwaysDash: parameters.defaultAlwaysDash === 'true',
        commandRemember: parameters.defaultCommandRemember === 'true',
        touchUI: parameters.defaultTouchUI === 'true',
        bgmVolume: Number(parameters.defaultBgmVolume),
        bgsVolume: Number(parameters.defaultBgsVolume),
        meVolume: Number(parameters.defaultMeVolume),
        seVolume: Number(parameters.defaultSeVolume)
    };

    // =====================================================
    // 在游戏启动时应用隐藏选项的默认值
    // =====================================================
    const applyHiddenDefaults = function() {
        if (hideOptions.alwaysDash) ConfigManager.alwaysDash = defaultValues.alwaysDash;
        if (hideOptions.commandRemember) ConfigManager.commandRemember = defaultValues.commandRemember;
        if (hideOptions.touchUI) ConfigManager.touchUI = defaultValues.touchUI;
        if (hideOptions.bgmVolume) ConfigManager.bgmVolume = defaultValues.bgmVolume;
        if (hideOptions.bgsVolume) ConfigManager.bgsVolume = defaultValues.bgsVolume;
        if (hideOptions.meVolume) ConfigManager.meVolume = defaultValues.meVolume;
        if (hideOptions.seVolume) ConfigManager.seVolume = defaultValues.seVolume;
    };

    // 游戏初始化时强制应用隐藏选项默认值
    const _ConfigManager_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        applyHiddenDefaults();
        return _ConfigManager_makeData.call(this);
    };

    // =====================================================
    // 创建函数拦截器，用于隐藏选项
    // =====================================================
    const createOptionsInterceptor = function(originalMethod) {
        return function() {
            const originalAddCommand = this.addCommand;
            this.addCommand = function(name, symbol) {
                if (!hideOptions[symbol]) {
                    originalAddCommand.apply(this, arguments);
                }
            };
            originalMethod.apply(this, arguments);
            this.addCommand = originalAddCommand;
        };
    };

    Window_Options.prototype.addGeneralOptions = createOptionsInterceptor(
        Window_Options.prototype.addGeneralOptions
    );
    Window_Options.prototype.addVolumeOptions = createOptionsInterceptor(
        Window_Options.prototype.addVolumeOptions
    );

 // --- [v1.4] 动态调整尺寸并居中的核心逻辑 ---
    // 保存原始的 initialize 方法
    const _alias_Window_Options_initialize = Window_Options.prototype.initialize;

    // 重写（包装）Window_Options 的初始化函数
    Window_Options.prototype.initialize = function(rect) {
        // 首先，调用原始的 initialize 方法。
        // 这一步会创建窗口、调用 makeCommandList() 等，
        // 从而填充好所有的指令列表。
        _alias_Window_Options_initialize.call(this, rect);

        // 此时，this.maxItems() 已经能返回正确的、被我们过滤后的选项数量了。
        const actualItemCount = this.maxItems();

        // 根据真实的选项数量，计算出窗口最合适的高度。
        const properHeight = this.fittingHeight(actualItemCount);

        // 将窗口的高度设置为我们计算出的正确高度。
        this.height = properHeight;
        
        // 最后，根据窗口的最终尺寸，计算并设置居中坐标。
        this.x = (Graphics.boxWidth - this.width) / 2;
        this.y = (Graphics.boxHeight - this.height) / 2;
        
        // 由于高度变化，可能需要重绘，刷新一下。
        this.refresh();
    };

})();
