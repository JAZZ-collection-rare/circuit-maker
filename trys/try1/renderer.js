const sence = [];
const connection = [];
const offsetX = [];
const offsetY = [];

const realoffsetX = [];
const realoffsetY = [];

let onhold = [null,null];

//ai
const workspace = document.getElementById("diagram");

let isDragging = false;
let who_dragging;
var who_dragging2 = 0;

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
    console.log(realoffsetY);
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
    if(onhold[0] == null){
        onhold[0] = num;
        onhold[1] = pin;
    }else{
        connection[onhold[0]][0] = num;
        onhold[0] = null;
    }
    rebody();
}
function rebody(){
    $("#diagram").html("");
    for(var i = 0;i <= sence.length -1;i++){
        if(sence[i] == 0){
            $("#diagram").append('<div id="gate' + i + '" class="contain_switch" data-type="' + i + '"><img src="assets/switch.png"><div class="switchpin pin1" onclick="connect(' + i + ',0)"></div></div>');
            
            var lineX = 0;
            if(realoffsetX[i] > realoffsetX[connection[i][0]]){
                lineX = realoffsetX[i] - realoffsetX[connection[i][0]];
            }else{
                lineX = realoffsetX[connection[i][0]] - realoffsetX[i]
            }
            var lineY = 0;
            if(realoffsetY[i] > realoffsetY[connection[i][0]]){
                lineY = realoffsetY[i] - realoffsetY[connection[i][0]];
            }else{
                lineY = realoffsetY[connection[i][0]] - realoffsetY[i];
            }
            $("#diagram").append('<div class="linex i' + i + '"></div>');
            $("#diagram").append('<div class="liney i' + i + '"></div>');

            $(".linex.i" + i).css("left", realoffsetX[i] + "px");
            $(".linex.i" + i).css("top",realoffsetY[i] + "px");
            $(".linex.i" + i).css("height",lineY + "px");

            console.log("dy : " + lineY)
            console.log("dx : " + lineX)
            console.log("real x : " + realoffsetX[i])
            console.log("real y : " + realoffsetY[i])
            console.log("real connection : " + realoffsetY[connection[i][0]])
            
            $(".liney.i" + i).css("left",realoffsetX[i] + "px");
            $(".liney.i" + i).css("top",realoffsetY[connection[i][0]] + "px");
            $(".liney.i" + i).css("width",lineX + "px");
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