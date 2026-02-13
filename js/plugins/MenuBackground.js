/*:
 * @target MZ
 * @plugindesc 为各个菜单设置自定义背景图，可单独开启/关闭显示，并设置透明度
 *
 * @param GlobalOpacity
 * @text 背景透明度
 * @type number
 * @min 0
 * @max 255
 * @default 255
 *
 * @param MenuBG
 * @text 主菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param MenuBGVisible
 * @text 主菜单显示背景
 * @type boolean
 * @default true
 *
 * @param ItemBG
 * @text 物品菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param ItemBGVisible
 * @text 物品菜单显示背景
 * @type boolean
 * @default true
 *
 * @param SkillBG
 * @text 技能菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param SkillBGVisible
 * @text 技能菜单显示背景
 * @type boolean
 * @default true
 *
 * @param EquipBG
 * @text 装备菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param EquipBGVisible
 * @text 装备菜单显示背景
 * @type boolean
 * @default true
 *
 * @param StatusBG
 * @text 状态菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param StatusBGVisible
 * @text 状态菜单显示背景
 * @type boolean
 * @default true
 *
 * @param OptionsBG
 * @text 选项菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param OptionsBGVisible
 * @text 选项菜单显示背景
 * @type boolean
 * @default true
 *
 * @param SaveBG
 * @text 保存菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param SaveBGVisible
 * @text 保存菜单显示背景
 * @type boolean
 * @default true
 *
 * @param LoadBG
 * @text 读档菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param LoadBGVisible
 * @text 读档菜单显示背景
 * @type boolean
 * @default true
 *
 * @param GameEndBG
 * @text 游戏结束菜单背景图
 * @type file
 * @dir img/pictures
 * @default
 *
 * @param GameEndBGVisible
 * @text 游戏结束菜单显示背景
 * @type boolean
 * @default true
 *
 * @help
 * 可以为每个菜单设置不同的背景图，并控制是否显示，同时统一调整透明度。
 */

(() => {
    const parameters = PluginManager.parameters('MenuBackground');
    const globalOpacity = Number(parameters['GlobalOpacity'] || 255);

    const backgrounds = {
        Scene_Menu: { img: parameters['MenuBG'], visible: parameters['MenuBGVisible'] === 'true' },
        Scene_Item: { img: parameters['ItemBG'], visible: parameters['ItemBGVisible'] === 'true' },
        Scene_Skill: { img: parameters['SkillBG'], visible: parameters['SkillBGVisible'] === 'true' },
        Scene_Equip: { img: parameters['EquipBG'], visible: parameters['EquipBGVisible'] === 'true' },
        Scene_Status: { img: parameters['StatusBG'], visible: parameters['StatusBGVisible'] === 'true' },
        Scene_Options: { img: parameters['OptionsBG'], visible: parameters['OptionsBGVisible'] === 'true' },
        Scene_Save: { img: parameters['SaveBG'], visible: parameters['SaveBGVisible'] === 'true' },
        Scene_Load: { img: parameters['LoadBG'], visible: parameters['LoadBGVisible'] === 'true' },
        Scene_GameEnd: { img: parameters['GameEndBG'], visible: parameters['GameEndBGVisible'] === 'true' },
    };

    function applyCustomBackground(sceneClass, key) {
        const _createBackground = sceneClass.prototype.createBackground;
        sceneClass.prototype.createBackground = function() {
            _createBackground.call(this);
            const bgData = backgrounds[key];
            if (bgData.visible && bgData.img) {
                this._customBackground = new Sprite(ImageManager.loadPicture(bgData.img));
                this._customBackground.opacity = globalOpacity;
                this.addChild(this._customBackground);
            }
        };
    }

    for (const key in backgrounds) {
        applyCustomBackground(window[key], key);
    }
})();
