//-----------------------------------------------------------------------------
//  Galv's Cam Control MZ
//-----------------------------------------------------------------------------
//  适用于：RPG Maker MZ
//  GALV_CamControlMZ.js
//-----------------------------------------------------------------------------
//  2023-12-13 - 版本 1.8 - 修复了“等待摄像机”功能的错误
//  2020-11-23 - 版本 1.7 - 添加了“等待摄像机”插件命令
//  2020-11-21 - 版本 1.6 - 修复了聚焦玩家时速度无效的问题
//  2020-09-14 - 版本 1.5 - 禁用战斗中的缩放功能以避免冲突
//  2020-09-11 - 版本 1.4 - 修复了保存/加载数据的错误
//  2020-09-10 - 版本 1.3 - 添加了缩放功能
//  2020-09-07 - 版本 1.2 - 轻微代码优化，无功能变化
//  2020-09-01 - 版本 1.1 - 修复了事件位置相关的小问题
//  2020-08-26 - 版本 1.0 - 插件正式发布
//-----------------------------------------------------------------------------
//  使用条款请访问：
//  galvs-scripts.com
//-----------------------------------------------------------------------------

var Imported = Imported || {};
Imported.Galv_CamControl = true;

var Galv = Galv || {};          // Galv 的主对象
Galv.CC = Galv.CC || {};        // 本插件对象
Galv.CC.pluginName = "GALV_CamControlMZ";

//-----------------------------------------------------------------------------
//  插件描述
/*:
 * @plugindesc (v.1.8) 允许更精细地控制游戏摄像机的聚焦位置。请查看文档以了解插件命令。
 * @url http://galvs-scripts.com
 * @target MZ
 * @author Galv
 *
 * @param useZoom
 * @text 启用缩放功能
 * @type boolean
 * @desc 若使用其他缩放插件，设为 false 以避免冲突
 * @default true
 *
 * @param bZoom
 * @text 默认战斗缩放
 * @desc 战斗开始时的缩放比例。
 * 默认值：1 (100%)
 * @default 1
 *
 *
 * @command focusCharacter
 * @text 聚焦角色
 * @desc 将摄像机聚焦到指定角色
 *
 * @arg charId
 * @default 0
 * @text 角色 ID
 * @desc 目标事件 ID，0 表示玩家
 *
 * @arg speed
 * @default 800
 * @text 移动速度
 * @desc 摄像机移动到目标的速度（数值越大，移动越慢）
 *
 *
 * @command focusXY
 * @text 聚焦地图坐标
 * @desc 将摄像机聚焦到地图的 X,Y 坐标
 *
 * @arg posX
 * @default 0
 * @text X 坐标
 * @desc 目标瓦片的 X 坐标
 *
 * @arg posY
 * @default 0
 * @text Y 坐标
 * @desc 目标瓦片的 Y 坐标
 *
 * @arg speed
 * @default 800
 * @text 移动速度
 * @desc 摄像机移动到目标的速度（数值越大，移动越慢）
 *
 *
 * @command disable
 * @text 禁用聚焦
 * @desc 取消摄像机聚焦，恢复默认的玩家中心镜头。用于支持“地图滚动”事件命令
 *
 * @command waitForCam
 * @text 等待摄像机
 * @desc 在执行下一个事件命令前，等待摄像机移动到目标位置
 *
 *
 * @command zoom
 * @text 缩放
 * @desc 将屏幕中心缩放到指定比例
 *
 * @arg zScale
 * @default 1
 * @text 缩放比例
 * @desc 1 = 100%，2.5 = 250%，以此类推
 *
 * @arg zDuration
 * @default 60
 * @text 缩放持续时间
 * @desc 缩放过程的帧数
 *
 * @help
 *   Galv's Cam Control MZ
 * ----------------------------------------------------------------------------
 * 本插件为摄像机提供平滑的滑动效果，并允许将镜头聚焦到所需位置（玩家、事件、X,Y 坐标）。
 *
 * ----------------------------------------------------------------------------
 *   插件命令
 * ----------------------------------------------------------------------------
 *   聚焦角色              // 将摄像机聚焦到指定角色。
 *                         // 0 表示玩家，大于 0 表示事件 ID
 *                         // 速度数值越大，摄像机移动越慢
 *
 *   聚焦地图坐标         // 将摄像机聚焦到指定坐标。
 *                         // 同上，但使用 X,Y 坐标代替角色
 *                         // 速度数值越大，摄像机移动越慢
 *
 *
 *   禁用聚焦             // 将镜头聚焦恢复到玩家并禁用滑动效果（RPG Maker 默认行为）
 *                         // 使用其他聚焦命令会重新启用
 *
 *   等待摄像机           // 在执行下一个事件命令前等待摄像机移动完成。注意
 *                         // 若目标持续移动，可能导致无限等待
 *
 *   缩放                 // 将屏幕中心缩放到指定比例
 *                         // 持续时间为缩放过程的帧数
 *
 * 注意事项： 
 * - 不建议使用过快的移动速度。
 * - 参数中可使用 v# 引用变量值，# 为变量 ID。
 * - 缩放不会扩展地图边界，建议仅用于放大
 * - 缩放以屏幕中心为基准，若屏幕位于地图边缘，无法聚焦目标。需增大地图尺寸以避免空白区域。
 */

//-----------------------------------------------------------------------------
//  代码实现
//-----------------------------------------------------------------------------

// 插件命令注册
//-----------------------------------------------------------------------------

PluginManager.registerCommand(Galv.CC.pluginName, "focusCharacter", args => {
	if ($gameMap.waitForCam && $gameMap.camIsMoving) return;
	const type = Galv.CC.getValue(args.charId) > 0 ? ["event"] : ["player"];
	const settings = type.concat(Object.values(args));
    Galv.CC.camControl(settings);  // 发送设置值的数组
});

PluginManager.registerCommand(Galv.CC.pluginName, "focusXY", args => {
	if ($gameMap.waitForCam && $gameMap.camIsMoving) return;
	const settings = Object.values(args);
    Galv.CC.camControl(settings);  // 发送设置值的数组
});

PluginManager.registerCommand(Galv.CC.pluginName, "disable", args => {
    Galv.CC.camControl(["disable"]);  // 发送设置值的数组
});

PluginManager.registerCommand(Galv.CC.pluginName, "waitForCam", args => {
    $gameMap._interpreter.waitForCam();
});

// 插件核心功能
//-----------------------------------------------------------------------------

Galv.CC.camControl = function(args) {
	let key = args[0].toLowerCase();
	let speed = 800;
	let target = $gamePlayer;

	switch (key) {
		case "player":
			if (args[2]) speed = Galv.CC.getValue(args[2]);
			break;
		case "event":
			let eId = Galv.CC.getValue(args[1]);
			target = $gameMap.event(eId);
			if (args[2]) speed = Galv.CC.getValue(args[2]);
			break;
		case "disable":
			$gameMap.camTarget = $gamePlayer;
			$gameMap.camNorm = true;
			$gameMap.savedCamTarget = null;
			return;
		default:
			let px = Galv.CC.getValue(args[0]);
			let py = Galv.CC.getValue(args[1]);
			if (args[2]) speed = Galv.CC.getValue(args[2]);
			target = {
				x: px,
				y: py,
				_realX: px,
				_realY: py,
				screenX: Game_CharacterBase.prototype.screenX,
				screenY: function() {
					let th = $gameMap.tileHeight();
					return Math.round(this.scrolledY() * th + th);
				},
				scrolledX: Game_CharacterBase.prototype.scrolledX,
				scrolledY: Game_CharacterBase.prototype.scrolledY
			};
	};
	$gameMap.camTargetSet(target,speed);
	$gameMap.savedCamTarget = args;
};

// 其他辅助函数
//-----------------------------------------------------------------------------

Galv.CC.getValue = function(string) {
	if (string[0].toLowerCase() === "v") {
		// 使用变量
		let varId = Number(string.replace("v",""));
		return $gameVariables.value(varId);
	} else {
		return Number(string);
	};
};

// 游戏地图 (Game Map)
//-----------------------------------------------------------------------------

// 重写 displayX 方法，确保镜头位置精确
Game_Map.prototype.displayX = function() {return Math.ceil(this._displayX * Galv.CC.size) / Galv.CC.size};

// 重写 displayY 方法，确保镜头位置精确
Game_Map.prototype.displayY = function() {return Math.ceil(this._displayY * Galv.CC.size) / Galv.CC.size};

Galv.CC.Game_Map_initialize = Game_Map.prototype.initialize;
Game_Map.prototype.initialize = function() {
	Galv.CC.size = this.tileWidth();
	this._camLastXY = 0;
	this._camWidth = Graphics.width / 2;
	this._camHeight = Graphics.height / 2;
	Galv.CC.Game_Map_initialize.call(this);
};

Galv.CC.Game_Map_setup = Game_Map.prototype.setup;
Game_Map.prototype.setup = function(mapId) {
	this.zoom = this.zoom || new PIXI.Point(1,1);
	if (!this.camNorm) {
		this.camTargetSet($gamePlayer,800);
		this.savedCamTarget = ["player"];
	};
	Galv.CC.Game_Map_setup.call(this,mapId);
};

Game_Map.prototype.camTargetSet = function(target,speed) {
	this.camIsMoving = true;
    this.camTarget = target;
    this.camNorm = false;
    this.camSpeed = speed || 800;
};

Galv.CC.Game_Map_updateScroll = Game_Map.prototype.updateScroll;
Game_Map.prototype.updateScroll = function() {
	if (this.camNorm) return Galv.CC.Game_Map_updateScroll.call(this);

	this._scrollRest = 0;
    const cw = this._camWidth;
    const ch = this._camHeight;
	const screenX = this.camTarget.screenX() * this.zoom.x;
	const screenY = this.camTarget.screenY() * this.zoom.y;
	let sx = Math.abs(screenX - cw) / this.camSpeed;
	let sy = Math.abs(screenY - ch) / this.camSpeed;

	if (sx < 0.01) (sx = 0);
	if (sy < 0.01) (sy = 0);

	let sxsy = sx + sy;
	let hasMoved = sxsy != 0 && sxsy != this._camLastXY;
	//this.camIsMoving = $gameMap.waitForCam ? sx + sy != 0 : false;
	this.camIsMoving = $gameMap.waitForCam ? hasMoved : false;
	this._camLastXY = sx+sy;

	if (screenY < ch) {
      this.scrollUp(sy);
	} else if (screenY > ch) {
      this.scrollDown(sy);
	};
	
    if (screenX < cw) {
      this.scrollLeft(sx);
	} else if (screenX > cw) {
      this.scrollRight(sx);
	};
};

// 游戏事件解释器 (Game Interpreter)
//-----------------------------------------------------------------------------

Game_Interpreter.prototype.waitForCam = function() {
    if ($gameMap.camIsMoving) {
		$gameMap.waitForCam = true;
		this.wait(1);
		this._index--;
	} else {
		$gameMap.waitForCam = false;
	}
    return true;
};

// 场景地图 (Scene Map)
//-----------------------------------------------------------------------------

Galv.CC.Scene_Map_onMapLoaded = Scene_Map.prototype.onMapLoaded;
Scene_Map.prototype.onMapLoaded = function() {
	Galv.CC.Scene_Map_onMapLoaded.call(this);
	if (!$gameMap.camNorm) {
		$gameMap.savedCamTarget = $gameMap.savedCamTarget || ["player"];
		Galv.CC.camControl($gameMap.savedCamTarget);
	};
};

// 游戏玩家 (Game Player)
//-----------------------------------------------------------------------------

Galv.CC.Game_Player_updateScroll = Game_Player.prototype.updateScroll;
Game_Player.prototype.updateScroll = function(lastScrolledX, lastScrolledY) {
	if ($gameMap.camNorm) return Galv.CC.Game_Player_updateScroll.call(this,lastScrolledX, lastScrolledY);
};

Galv.CC.Game_Player_center = Game_Player.prototype.center;
Game_Player.prototype.center = function(x, y) {
	if ($gameMap.camTarget == $gamePlayer || $gameMap.camNorm) {
    	return Galv.CC.Game_Player_center.call(this,x,y);
	};
};

Game_Player.prototype.centerX = function() {
    return ((Graphics.width / $gameMap.tileWidth() - $gameMap.zoom.x) / 2.0) / $gameMap.zoom.x;
};

Game_Player.prototype.centerY = function() {
    return ((Graphics.height / $gameMap.tileHeight() - 1.75 * $gameMap.zoom.y) / 2.0) / $gameMap.zoom.y;
};

// 缩放功能
//-----------------------------------------------------------------------------

PluginManager.registerCommand(Galv.CC.pluginName, "zoom", args => {
	const scale = Galv.CC.getValue(args.zScale);
	const duration = Math.max(Galv.CC.getValue(args.zDuration),1);
	Galv.CC.zoom(scale,duration);
});

Galv.CC.battleScale = Number(PluginManager.parameters(Galv.CC.pluginName)["bZoom"]);
Galv.CC.useZoom = PluginManager.parameters(Galv.CC.pluginName)["useZoom"] == 'true';
Galv.CC.halfWidth = 0;
Galv.CC.halfHeight = 0;

Galv.CC.zoom = function(scale,duration) {
	if (!Galv.CC.useZoom) return;
	const x = Galv.CC.halfWidth;
	const y = Galv.CC.halfHeight + 12;
	$gameScreen.startZoom(x,y,scale,duration);
};

Galv.CC.saveZoomData = function() {
	$gameSystem._savedZoom.x = $gameScreen._zoomX;
	$gameSystem._savedZoom.xTarget = $gameScreen._zoomXTarget;
	$gameSystem._savedZoom.y = $gameScreen._zoomY;
	$gameSystem._savedZoom.yTarget = $gameScreen._zoomYTarget;
	$gameSystem._savedZoom.scale = $gameScreen._zoomScale;
	$gameSystem._savedZoom.scaleTarget = $gameScreen._zoomScaleTarget;
	$gameSystem._savedZoom.duration = $gameScreen._zoomDuration;
};

// 游戏系统 (Game System)
//-----------------------------------------------------------------------------

Galv.CC.Game_System_initialize = Game_System.prototype.initialize;
Game_System.prototype.initialize = function() {
	Galv.CC.halfWidth = Math.floor(Graphics.width / 2);
	Galv.CC.halfHeight = Math.floor(Graphics.height / 2);
	this.buildSavedZoom();
	Galv.CC.Game_System_initialize.call(this);
};

Game_System.prototype.buildSavedZoom = function() {
	const cx = Galv.CC.halfWidth;
	const cy = Galv.CC.halfHeight
	this._savedZoom = {
		x: cx,
		y: cy,
		xTarget: cx,
		yTarget: cy,
		scale: 1,
		scaleTarget: 1,
		duration: 0
	}
};

// 游戏屏幕 (Game Screen)
//-----------------------------------------------------------------------------

if (Galv.CC.useZoom) {
// 重写 startZoom 方法，处理缩放逻辑
Galv.CC.Game_Screen_startZoom = Game_Screen.prototype.startZoom;
Game_Screen.prototype.startZoom = function(x, y, scale, duration) {
	if ($gameParty.inBattle()) return Galv.CC.Game_Screen_startZoom.call(this,x, y, scale, duration); // 战斗中禁用缩放
	this._zoomXTarget = Math.min(Graphics.width,Math.max(x,0));
	this._zoomYTarget = Math.min(Graphics.height,Math.max(y,0));
	this._zoomScaleTarget = scale < 0 ? this._zoomScale : scale;
	this._zoomDuration = duration || 60;
};

// 重写 clearZoom 方法，恢复保存的缩放数据
Galv.CC.Game_Screen_clearZoom = Game_Screen.prototype.clearZoom;
Game_Screen.prototype.clearZoom = function() {
	if ($gameSystem._savedZoom) {
		this._zoomX = $gameSystem._savedZoom.x;
		this._zoomXTarget = $gameSystem._savedZoom.xTarget;
		this._zoomY = $gameSystem._savedZoom.y;
		this._zoomYTarget = $gameSystem._savedZoom.yTarget;
		this._zoomScale = $gameSystem._savedZoom.scale;
		this._zoomScaleTarget = $gameSystem._savedZoom.scaleTarget;
		this._zoomDuration = $gameSystem._savedZoom.duration;
		return;
	}
	Galv.CC.Game_Screen_clearZoom.call(this);
};

// 保存缩放数据并处理战斗开始
Galv.CC.Game_Screen_onBattleStart = Game_Screen.prototype.onBattleStart;
Game_Screen.prototype.onBattleStart = function() {
	Galv.CC.saveZoomData();
	Galv.CC.dontSave = true;
	Galv.CC.Game_Screen_onBattleStart.call(this);
};

// 重置战斗中的缩放比例
Game_Screen.prototype.resetBattleZoom = function() {
	this._zoomX = Galv.CC.halfWidth;
	this._zoomXTarget = Galv.CC.halfWidth;
	this._zoomY = Galv.CC.halfHeight;
	this._zoomYTarget = Galv.CC.halfHeight;
	this._zoomScale = Galv.CC.battleScale;
	this._zoomScaleTarget = Galv.CC.battleScale;
	this._zoomDuration = 0;
};

// 场景地图 (Scene Map)
//-----------------------------------------------------------------------------

Galv.CC.Scene_Map_start = Scene_Map.prototype.start;
Scene_Map.prototype.start = function() {
	$gameScreen.clearZoom();
	Galv.CC.Scene_Map_start.call(this);
};

Galv.CC.Scene_Map_terminate = Scene_Map.prototype.terminate;
Scene_Map.prototype.terminate = function() {
	if (!Galv.CC.dontSave) Galv.CC.saveZoomData();
	Galv.CC.Scene_Map_terminate.call(this);
};

// 场景战斗 (Scene Battle)
//-----------------------------------------------------------------------------

Galv.CC.Scene_Battle_start = Scene_Battle.prototype.start;
Scene_Battle.prototype.start = function() {
	$gameScreen.resetBattleZoom();
	Galv.CC.Scene_Battle_start.call(this);
};

Galv.CC.Scene_Battle_terminate = Scene_Battle.prototype.terminate;
Scene_Battle.prototype.terminate = function() {
	Galv.CC.dontSave = false;
	Galv.CC.Scene_Battle_terminate.call(this);
};
}; // 结束 if Galv.CC.useZoom