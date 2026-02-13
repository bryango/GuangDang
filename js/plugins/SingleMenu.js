/*:
 * @target MZ
 * @plugindesc 单人解密菜单插件
 * @author 白万君
 *
 * @help
 * - 在简易的解密类rpg使用
 * 一些内容请在插件内部调整
 *  虽说是屎山代码
 * 本插件可自由使用与修改请遵循MIT协议
 */

// 覆盖 Window_Base 的 drawItemName 方法
    Window_Base.prototype.drawItemName = function(item, x, y, width) {
        width = width || 312;
        if (item) {
            // 下面这行原代码是用来画图标的，我们把它注释掉（或者直接删掉）
            // this.drawIcon(item.iconIndex, x + 2, y + 2);

            this.resetTextColor();
            // 原本这里 x 会加上 Window_Base._iconWidth + 4
            // 现在我们要去掉图标宽度，直接从 x 开始画文字
            this.drawText(item.name, x, y, width);
        }
    };

Scene_MenuBase.prototype.create = function() {
    Scene_Base.prototype.create.call(this);
    this.createBackground();
    this.updateActor();
    this.createWindowLayer();
    //this.createButtons();
};
Scene_Menu.prototype.create = function() {
    Scene_MenuBase.prototype.create.call(this);
    this.createCommandWindow();
    //this.createGoldWindow();
    this.createStatusWindow();

};
//--------------------------------------
//以上删除了按钮和金币窗口
//--------------------------------------
// 重写窗口打开方法，取消动画
Window_Base.prototype.updateOpen = function() {//打开的动画
    if (this._opening) {
        this.openness = 255;
        if (this.isOpen()) {
            this._opening = false;
        }
    }
};

Window_Base.prototype.updateClose = function() { //删除动画
    if (this._closing) {
        this.openness = 0;
        if (this.isClosed()) {
            this._closing = false;
        }
    }
};
//--------------------------------------------
Scene_Menu.prototype.createStatusWindow = function() {//去掉角色状态
    const rect = this.statusWindowRect();
    this._statusWindow = new Window_MenuStatus(rect);
    //this.addWindow(this._statusWindow);
};
Scene_Menu.prototype.commandWindowRect = function() {//菜单界面
    const ww = this.mainCommandWidth()+70;
    const wh = 304;
    const wx = (960-ww)/2;
    const wy = this.mainAreaTop()+140;
    return new Rectangle(wx, wy, ww, wh);
};

var _Window_SavefileList_initialize = Window_SavefileList.prototype.initialize;
    Window_SavefileList.prototype.initialize = function(rect) {
        rect.x = 242;
        rect.y = 192;
        rect.width = 540; 
        rect.height = 310;
        
        _Window_SavefileList_initialize.call(this, rect);
    };

const _Scene_File_createHelpWindow = Scene_File.prototype.createHelpWindow;
    Scene_File.prototype.createHelpWindow = function() {
        _Scene_File_createHelpWindow.call(this);
        const win = this._helpWindow;
        const _resetFontSettings = win.resetFontSettings;
        win.resetFontSettings = function() {
            _resetFontSettings.call(this);
            this.changeTextColor('#543b20'); // 帮助窗口颜色
            this.contents.fontSize = 33; // 改这里的数值
        };
    };
Scene_File.prototype.helpWindowRect = function() {
    const wx = 242;
    const wy = 122;
    const ww = 500;
    const wh = 70;
    return new Rectangle(wx, wy, ww, wh);
};
// --- 存档与读档场景帮助窗口 ---

// 备份并重写 createHelpWindow 函数
// --- 存档与读档场景帮助窗口 ---

// const _Scene_File_createHelpWindow = Scene_File.prototype.createHelpWindow;
// Scene_File.prototype.createHelpWindow = function() {
//     // 1. 先让原始代码创建好窗口
//     _Scene_File_createHelpWindow.call(this);

//     // 2. 获取这个窗口
//     const win = this._helpWindow;

//     // 3. 调整窗口的“外框”尺寸和位置
//     win.x = 242;
//     win.y = 122;
//     win.width = 260;
//     win.height = 100; // <--- 您设置的新高度

//     // 4. 【关键步骤】命令窗口根据新的外框尺寸，重建内部的“画布”
//     win.createContents();

//     // 5. 修改字体设置（这部分代码不变）
//     //    当之后引擎调用 setText 来绘制文字时，这些设置会应用在新的、更大的画布上
//     const _resetFontSettings = win.resetFontSettings;
//     win.resetFontSettings = function() {
//         _resetFontSettings.call(this);
//         this.changeTextColor('#543b20');
//         this.contents.fontSize = 33;
//     };
// };
Window_SavefileList.prototype.drawTitle = function(savefileId, x, y) {  //编号的字体大小
   this.contents.fontSize = 30
    if (savefileId == 0) {
        this.drawText(TextManager.autosave, x, y+5, 180);
    } else {
        this.drawText(savefileId, x, y+8, 180);
    }
};
Scene_Map.prototype.onTransferEnd = function() {    //关闭自动存档功能
    this._mapNameWindow.open();
    $gameMap.autoplay();
//    if (this.shouldAutosave()) {
//        this.requestAutosave();}
};
Window_SavefileList.prototype.drawPlaytime = function(info, x, y, width) {//游玩时间的字体改变
    this.contents.fontSize = 22;
    if (info.playtime) {
        this.drawText(info.playtime, x, y, width, "right");
    }
};
Window_SavefileList.prototype.drawContents = function(info, rect) {
    const bottom = rect.y + rect.height;
    if (rect.width >= 420) {
        //this.drawPartyCharacters(info, rect.x + 220, bottom - 8);
    }
    const lineHeight = this.lineHeight();
    const y2 = bottom - lineHeight - 4;
    //删除这一行的if使得每个存档都有时间
        this.drawPlaytime(info, rect.x, y2, rect.width);

};
Window_SavefileList.prototype.drawPartyFaces = function(info, x, y) {
        // 空实现，什么都不画
    };
Window_SavefileList.prototype.itemHeight = function() {//存档界面的高度大小
    return 72;
};
// Window_StatusBase.prototype.drawActorSimpleStatus = function(actor, x, y) {
//     const lineHeight = this.lineHeight();
//     const x2 = x + 180;
//     this.contents.fontSize = 30;
//     this.drawText(actor.name(), x+100, y+30);
//     //this.drawActorLevel(actor, x, y + lineHeight * 1);
//     //this.drawActorIcons(actor, x, y + lineHeight * 2);
//     //this.drawActorClass(actor, x2, y);//职业
//     //this.placeBasicGauges(actor, x2, y + lineHeight);
// };

//---------------------------------------------------------------------单独重写Window_SavefileList的drasItemBackground代码
Window_Selectable.prototype.drawItemBackground = function(index) {
    //const rect = this.itemRect(index);
    //this.drawBackgroundRect(rect);
};
Window_SavefileList.prototype.drawItemBackground = function(index) {
    const rect = this.itemRect(index);
    this.drawBackgroundRect(rect);
};
Window_Options.prototype.drawItemBackground = function(index) {
    const rect = this.itemRect(index);
    this.drawBackgroundRect(rect);
};
//----------------------------------------------------------------------------------------

const _updateCursor = Window.prototype._updateCursor;
Window.prototype._updateCursor = function() {
_updateCursor.call(this);                 // 保留原始更新逻辑
    if (this._cursorSprite) {
        this._cursorSprite.alpha = this.active ? 1 : 0.5; // 光标不再闪烁
    }
}
Window_Selectable.prototype.itemHeight = function() {
    if (this instanceof Window_ChoiceList) {return Window_Scrollable.prototype.itemHeight.call(this);}
    return 70;//普通按钮的高低
};

Window_Selectable.prototype.drawBackgroundRect = function(rect) {
    const color = '#c8a571c5'; // 按钮底色
    const x = rect.x+1;
    const y = rect.y+1;
    const w = rect.width-2;
    const h = rect.height-2;
    this.contentsBack.fillRect(x, y, w, h, color); // 使用单一颜色填充
    this.contentsBack.strokeRect(x, y, w, h, color); // 边框使用相同颜色
};
Window_SavefileList.prototype.drawItem = function(index) {//如果存档被保存了，则显示颜色
    const savefileId = this.indexToSavefileId(index);
    const info = DataManager.savefileInfo(savefileId);
    const rect = this.itemRectWithPadding(index);
    this.resetTextColor();
    //this.changePaintOpacity(this.isEnabled(savefileId));
    this.drawTitle(savefileId, rect.x, rect.y + 4);
    if (info) {
        this.drawContents(info, rect);
        this.contentsBack.fillRect(
        this.itemRect(index).x, rect.y, this.itemRect(index).width, rect.height,
        '#543b20'
    );
    }
};
Window_SavefileList.prototype.rowSpacing = function() {
    return 12;   // 行间距改成 16 像素
};

Scene_Item.prototype.itemWindowRect = function() {
    const wx = 100;
    const wy = 155
    const ww = 760;
    const wh = Graphics.height-385;
    return new Rectangle(wx, wy, ww, wh);
};

Scene_Item.prototype.categoryWindowRect = function() {
    const wx = 100;
    const wy = 60;
    const ww = 424;
    const wh = this.calcWindowHeight(1, true);
    return new Rectangle(wx, wy, ww, wh);
};

Scene_Item.prototype.helpWindowRect = function() {
    const wx = 100;
    const wy = 400;
    const ww = Graphics.boxWidth-200;
    const wh = this.calcWindowHeight(2, false);
    return new Rectangle(wx, wy, ww, wh);
};

/*一些窗口大小的尺寸

设置窗口
x = 280
y = 76
w = 400
h = 472
结束窗口
x = 360
y = 204
w = 240
h = 216
读档存档窗口
x = 242
y = 122
w
*/

Bitmap.prototype._drawTextOutline = function(text, tx, ty, maxWidth) {//去掉文字描边
    //const context = this.context;
    //context.strokeStyle = this.outlineColor;
    //context.lineWidth = this.outlineWidth;
    //context.lineJoin = "round";
    //context.strokeText(text, tx, ty, maxWidth);
};