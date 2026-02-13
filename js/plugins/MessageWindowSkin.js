/*:
 * @target MZ
 * @plugindesc 让对话框及相关窗口（含名称框）使用独立皮肤 windows_message.png
 * @author 阡万
 *
 * @help
 * 将一张皮肤放到 img/system/ 下命名为：
 *     windows_message.png
 *
 * 以下窗口将使用这张皮肤：
 * - Window_Message（对话框）
 * - Window_ChoiceList（选项框）
 * - Window_NumberInput（数字输入）
 * - Window_EventItem（事件物品）
 * - Window_NameBox（角色名称框）
 *
 * 其他窗口仍使用默认的 windows.png。
 */

(() => {
    const specialWindows = [
        "Window_Message",
        "Window_ChoiceList",
        "Window_NumberInput",
        "Window_EventItem",
        "Window_NameBox"
    ];

    for (const className of specialWindows) {
        const proto = window[className]?.prototype;
        if (proto && proto.loadWindowskin) {
            proto.loadWindowskin = function() {
                this.windowskin = ImageManager.loadSystem("windows_message");
            };
        }
    }
})();
