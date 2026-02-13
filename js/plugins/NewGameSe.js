/*=============================================================================
 NewGameSe.js
----------------------------------------------------------------------------
 (C)2018 Triacontane
 This software is released under the MIT License.
 http://opensource.org/licenses/mit-license.php
----------------------------------------------------------------------------
 Version
 1.1.0 2018/11/23 Optional sound effect for Continue
 1.0.0 2018/08/03 First release
----------------------------------------------------------------------------
 [Blog]   : https://triacontane.blogspot.jp/
 [Twitter]: https://twitter.com/triacontane/
 [GitHub] : https://github.com/triacontane/
=============================================================================*/

/*:
 * @plugindesc NewGameSePlugin - 独立设置开始、继续、设置按钮音效
 * @author triacontane + 改写
 * @target MZ
 * @targer MV
 *
 * @param soundEffectNewGame
 * @desc Sound effect that plays when New Game is selected
 * @default
 * @type struct<AudioSe>
 *
 * @param soundEffectContinue
 * @desc Sound effect that plays when Continue is selected
 * @default
 * @type struct<AudioSe>
 *
 * @param soundEffectOptions
 * @desc Sound effect that plays when Options is selected
 * @default
 * @type struct<AudioSe>
 *
 * @help NewGameSe.js
 *
 * Plays a certain sound effect when New Game / Continue / Options is selected.
 * 在开始界面的开始 继续 设置 按钮单独设置音效
 * This plugin is released under the MIT License.
 * 此插件遵循MIT协议
 */

/*~struct~AudioSe:
 * @param name
 * @desc Audio se file
 * @default
 * @require 1
 * @dir audio/se/
 * @type file
 *
 * @param volume
 * @desc Set volume
 * @default 90
 * @type number
 * @min 0
 * @max 100
 *
 * @param pitch
 * @desc Set pitch
 * @default 100
 * @type number
 * @min 50
 * @max 150
 *
 * @param pan
 * @desc Set pan
 * @default 0
 * @type number
 * @min -100
 * @max 100
 */

(function () {
    'use strict';

    var createPluginParameter = function (pluginName) {
        var paramReplacer = function (key, value) {
            if (value === 'null') {
                return value;
            }
            if (value[0] === '"' && value[value.length - 1] === '"') {
                return value;
            }
            try {
                return JSON.parse(value);
            } catch (e) {
                return value;
            }
        };
        var parameter = JSON.parse(JSON.stringify(PluginManager.parameters(pluginName), paramReplacer));
        PluginManager.setParameters(pluginName, parameter);
        return parameter;
    };

    var param = createPluginParameter('NewGameSe');

    var _Window_TitleCommand_playOkSound = Window_TitleCommand.prototype.playOkSound;
    Window_TitleCommand.prototype.playOkSound = function () {
        if (this.currentSymbol() === 'newGame' && param.soundEffectNewGame) {
            AudioManager.playStaticSe(param.soundEffectNewGame);
        } else if (this.currentSymbol() === 'continue' && param.soundEffectContinue) {
            AudioManager.playStaticSe(param.soundEffectContinue);
        } else if (this.currentSymbol() === 'options' && param.soundEffectOptions) {
            AudioManager.playStaticSe(param.soundEffectOptions);
        } else {
            _Window_TitleCommand_playOkSound.apply(this, arguments);
        }
    };

})();

