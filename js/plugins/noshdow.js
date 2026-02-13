/*:
 * @target MZ
 * @plugindesc 全局移除角色和事件的脚底圆形阴影。
 * @author Gemini
 * @help 这是一个微型插件，开启后所有角色都不再显示脚底阴影。
 */

(() => {
    // 覆盖原有的阴影更新函数，强制将其设为不可见
    const _Sprite_Character_updateShadow = Sprite_Character.prototype.updateShadow;
    Sprite_Character.prototype.updateShadow = function() {
        // 依然运行原有逻辑（为了兼容性），但在最后强制隐藏
        _Sprite_Character_updateShadow.call(this);
        if (this._shadowSprite) {
            this._shadowSprite.visible = false;
        }
    };
})();