/*:
 * @target MZ
 * @plugindesc 禁用鼠标交互（包含悬停高亮）by 阡万
 * @author 阡万
 * @help
 * 本插件彻底禁用鼠标：
 * - 禁用点击与交互
 * - 禁止菜单中鼠标悬停改变选项
 * - 禁止右键菜单与滚轮
 *
 * 无参数，无插件命令，加载即生效。
 */

(() => {

    // 屏蔽物理鼠标事件
    const mouseEvents = [
        'mousemove',
        'mousedown',
        'mouseup',
        'click',
        'dblclick',
        'wheel',
        'contextmenu'
    ];

    function blockMouse(e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return false;
    }

    mouseEvents.forEach(event => {
        document.addEventListener(event, blockMouse, true);
    });

    // 禁止鼠标让窗口选中项目（RPG窗口内部还会处理）
    // 所以我们覆盖 Window_Selectable 的鼠标移动处理
    const _onTouch = Window_Selectable.prototype.onTouch;
    Window_Selectable.prototype.onTouch = function() {
        // 不调用原逻辑，完全屏蔽鼠标 hover 导致的选中
        return;
    };

})();
