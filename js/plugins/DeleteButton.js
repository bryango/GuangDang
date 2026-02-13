Scene_Map.prototype.createDisplayObjects = function() {
    this.createSpriteset();
    this.createWindowLayer();
    this.createAllWindows();
    //this.createButtons(); 朴素地把这玩意注释掉了
};