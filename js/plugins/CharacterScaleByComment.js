/*:
 * @target MZ
 * @plugindesc [自定义] 允许在事件页注释中使用 <Scale: x> 来缩放事件图像。
 * @author Gemini / YourName
 *
 * @help
 * ============================================================================
 * 使用方法
 * ============================================================================
 * * 1. 在地图事件的“执行内容”列表中，添加一个【注释】(Comment)。
 * 2. 在注释中填写以下格式的标签：
 * * <Scale: 0.5>
 * * - 0.5 代表缩小到 50%
 * - 1.0 代表原大小 (默认)
 * - 2.0 代表放大到 200%
 * * ============================================================================
 * 注意事项
 * ============================================================================
 * - 该标签是基于“事件页”的。这意味着你可以让事件在第一页是正常大小，
 * 在切换到第二页时变成巨人（只要第二页有对应的 Scale 标签）。
 * - 如果当前页没有写标签，事件将自动恢复为默认大小 (1.0)。
 */

(() => {
    const pluginName = "SimpleEventScale";

    //-----------------------------------------------------------------------------
    // Game_Event
    // 重写设置页面的逻辑，解析注释中的 Scale 标签
    //-----------------------------------------------------------------------------
    const _Game_Event_setupPage = Game_Event.prototype.setupPage;
    Game_Event.prototype.setupPage = function() {
        _Game_Event_setupPage.call(this);
        this.parseScaleComments();
    };

    Game_Event.prototype.parseScaleComments = function() {
        // 默认缩放比例为 1.0
        this._customScale = 1.0;

        // 如果没有页面设置，直接返回
        if (!this.page()) return;

        // 获取当前页的指令列表
        const list = this.list();
        // 正则表达式：匹配 <Scale: 数字>
        const regex = /<Scale:\s*(\d+\.?\d*)\s*>/i;

        for (const cmd of list) {
            // 代码 108 是注释第一行，408 是注释后续行
            if (cmd.code === 108 || cmd.code === 408) {
                const match = cmd.parameters[0].match(regex);
                if (match) {
                    this._customScale = Number(match[1]);
                    // 找到后可以停止，也可以继续查找以最后一条为准
                    // 这里我们假设找到一条就够了
                }
            }
        }
    };

    //-----------------------------------------------------------------------------
    // Sprite_Character
    // 在更新画面时应用缩放
    //-----------------------------------------------------------------------------
    const _Sprite_Character_update = Sprite_Character.prototype.update;
    Sprite_Character.prototype.update = function() {
        _Sprite_Character_update.call(this);
        this.updateCustomScale();
    };

    Sprite_Character.prototype.updateCustomScale = function() {
        // 检查对应的事件对象是否存在且有自定义缩放属性
        if (this._character && this._character._customScale !== undefined) {
            const targetScale = this._character._customScale;
            
            // 应用缩放
            // 注意：某些插件可能通过负数 scale.x 来处理镜像。
            // 为了兼容性，我们只改变大小的绝对值，保留正负号（方向）。
            const signX = this.scale.x < 0 ? -1 : 1;
            const signY = this.scale.y < 0 ? -1 : 1;

            // 只有当比例不一致时才赋值，稍微优化性能
            if (Math.abs(this.scale.x) !== targetScale || Math.abs(this.scale.y) !== targetScale) {
                this.scale.x = targetScale * signX;
                this.scale.y = targetScale * signY;
            }
        }
    };

})();