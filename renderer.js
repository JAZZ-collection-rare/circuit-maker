const sence = [];
const connection = [];
const offsetX = [];
const offsetY = [];

const realoffsetX = [];
const realoffsetY = [];

let onhold_l = null;
let onhold_r = null;
let onhold_o = null;

//ai
const workspace = document.getElementById("diagram");

let isDragging = false;
let who_dragging;

workspace.addEventListener("mousedown", function(e) {
    let gate = e.target.closest('[id^="gate"]');

    if (!gate) return;

    who_dragging2 = e.target.dataset.type;
    console.log(who_dragging2)
    who_dragging = gate;
    isDragging = true;

    const rect = gate.getBoundingClientRect();

    offsetX[who_dragging2] = e.clientX - rect.left;
    offsetY[who_dragging2] = e.clientY - rect.top;
});

document.addEventListener("mousemove", function(e) {

    if (!isDragging) return;

    const rect = workspace.getBoundingClientRect();

    who_dragging.style.left = (e.clientX - rect.left - offsetX[who_dragging2]) + "px";
    realoffsetX[who_dragging2] = e.clientX - rect.left - offsetX[who_dragging2];
    
    who_dragging.style.top = (e.clientY - rect.top - offsetY[who_dragging2]) + "px";
    realoffsetY[who_dragging2] = (e.clientY - rect.top - offsetY[who_dragging2]);

});

document.addEventListener("mouseup", function() {
    isDragging = false;
    who_dragging = null;
    who_dragging2 = null;
});



function add(type){
    if(type == 0){
        $("#diagram").append('<div id="gate' + sence.length + '" class="contain_switch" data-type="' + sence.length + '"><img src="assets/switch.png"><div class="switchpin pin1" onclick="connect(' + sence.length + ',0)"></div></div>');
    }else if(type == 1){
        $("#diagram").append('<div id="gate' + sence.length + '" class="contain_and" data-type="' + sence.length + '"><img src="assets/and.png"><div class="andpin pin1" onclick="connect(' + sence.length + ',0)"></div><div class="andpin pin2" onclick="connect(' + sence.length + ',1)"></div><div class="andpin pin3" onclick="connect(' + sence.length + ',2)"></div></div>');
    }else if(type == 2){
        $("#diagram").append('<div id="gate' + sence.length + '" class="contain_or" data-type="' + sence.length + '"><img src="assets/or.png"><div class="orpin pin1" onclick="connect(' + sence.length + ',0)"></div><div class="orpin pin2" onclick="connect(' + sence.length + ',1)"></div><div class="orpin pin3" onclick="connect(' + sence.length + ',2)"></div></div>');
    }else if(type == 3){
        $("#diagram").append('<div id="gate' + sence.length + '" class="contain_not" data-type="' + sence.length + '"><img src="assets/not.png"><div class="notpin pin1" onclick="connect(' + sence.length + ',0)"></div><div class="notpin pin2" onclick="connect(' + sence.length + ',1)"></div></div>');
    }else if(type == 4){
        $("#diagram").append('<div id="gate' + sence.length + '" class="contain_light" data-type="' + sence.length + '"><img src="assets/light.png"><div class="lightpin pin1" onclick="connect(' + sence.length + ',0)"></div></div>');
    }
    sence[sence.length] = type;
    connection[connection.length] = [-1,-1,-1];
    offsetX[offsetX.length];
    offsetY[offsetY.length];
    realoffsetX[realoffsetX.length];
    realoffsetY[realoffsetY.length];
}


function connect(num,pin){
    onhold_vari = true;
    if(pin == 0){
        if(onhold_l == null){
            onhold_l = num;
        }else{
            connection[onhold_l][0] = num;
            onhold_l = null;
        }
    }else if(pin == 1){
        if(onhold_r == null){
            onhold_r = num;
        }else{
            connection[onhold_r][0] = num;
            onhold_r = null;
        }
    }else if(pin == 2){
        if(onhold_o == null){
            onhold_o = num;
        }else{
            connection[onhold_o][0] = num;
            onhold_o = null;
        }
    }
    rebody();
}
function rebody(){
    for(var i = 0;i < sence.length - 1;i++){
        if(sence[i] == 0){
            $("#diagram").append('<div id="gate' + i + '" class="contain_switch" data-type="' + i + '"><img src="assets/switch.png"><div class="switchpin pin1" onclick="connect(' + i + ',0)"></div></div>');
            
            var lineX = realoffsetX[i] - realoffsetX[connection[i][0]]
            var lineY = realoffsetY[i] - realoffsetY[connection[i][0]]
            $("#diagram").append('<div class="linex" style="left:' + realoffsetX[i] + '; top:' + realoffsetY[i] + '; height:' + lineY + 'px;"></div>');
            $("#diagram").append('<div class="liney" style="left:' + realoffsetX[i] + '; top:' + realoffsetY[connection[i]] + '; width:' + lineX + ';"></div>');
        }else if(sence[i] == 1){
            $("#diagram").append('<div id="gate' + i + '" class="contain_and" data-type="' + i + '"><img src="assets/and.png"><div class="andpin pin1" onclick="connect(' + i + ',0)"></div><div class="andpin pin2" onclick="connect(' + i + ',1)"></div><div class="andpin pin3" onclick="connect(' + i + ',2)"></div></div>');
        }else if(sence[i] == 2){
            $("#diagram").append('<div id="gate' + i + '" class="contain_or" data-type="' + i + '"><img src="assets/or.png"><div class="orpin pin1" onclick="connect(' + i + ',0)"></div><div class="orpin pin2" onclick="connect(' + i + ',1)"></div><div class="orpin pin3" onclick="connect(' + i + ',2)"></div></div>');
        }else if(sence[i] == 3){
            $("#diagram").append('<div id="gate' + i + '" class="contain_not" data-type="' + i + '"><img src="assets/not.png"><div class="notpin pin1" onclick="connect(' + i + ',0)"></div><div class="notpin pin2" onclick="connect(' + i + ',1)"></div></div>');
        }else if(sence[i] == 4){
            $("#diagram").append('<div id="gate' + i + '" class="contain_light" data-type="' + i + '"><img src="assets/light.png"><div class="lightpin pin1" onclick="connect(' + i + ',0)"></div></div>');
        }
        $("#gate" + i).css("left",realoffsetX[i] + "px");
        $("#gate" + i).css("top",realoffsetY[i] + "px");
    }
}