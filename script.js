const socket=io()
const board=document.querySelector(".board");
const createRoomButton = document.getElementById("create-room");
const joinRoomButton = document.getElementById("join-room");
const roomInput = document.getElementById("room-input");
const roomDisplay = document.getElementById("room-display");
const turnDisplay = document.getElementById("turn-display");
const waitMessage = document.getElementById("wait-message");
const restartButton = document.getElementById("restart-button");
const copyLinkButton = document.getElementById("copy-link");
let currentRoom = null;
let myPlayerNumber = null;
let gameState = null;
const urlParams = new URLSearchParams(window.location.search);

const roomCodeFromURL = urlParams.get("room");

if (roomCodeFromURL) {
    roomInput.value = roomCodeFromURL;
}
function createBoard() {

    board.innerHTML = "";

    // Create 16 boxes
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {

            const box = document.createElement("div");

            box.classList.add("box");

            box.style.gridRow = 2 * row + 2;
            box.style.gridColumn = 2 * col + 2;

            box.dataset.row = row;
            box.dataset.col = col;

            board.appendChild(box);
        }
    }

    // Create dots and lines
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {

            const dot = document.createElement("div");

            dot.classList.add("dot");

            dot.style.gridRow = 2 * row + 1;
            dot.style.gridColumn = 2 * col + 1;

            board.appendChild(dot);

            // Horizontal line
            if (col < 4) {

                const line = document.createElement("div");

                line.classList.add("h-line");

                line.style.gridRow = 2 * row + 1;
                line.style.gridColumn = 2 * col + 2;

                line.dataset.type = "horizontal";
                line.dataset.row = row;
                line.dataset.col = col;

                line.addEventListener("click", () => {
                    sendMove("horizontal", row, col);
                });

                board.appendChild(line);
            }

            // Vertical line
            if (row < 4) {

                const line = document.createElement("div");

                line.classList.add("ver-line");

                line.style.gridRow = 2 * row + 2;
                line.style.gridColumn = 2 * col + 1;

                line.dataset.type = "vertical";
                line.dataset.row = row;
                line.dataset.col = col;

                line.addEventListener("click", () => {
                    sendMove("vertical", row, col);
                });

                board.appendChild(line);
            }
        }
    }
}
createRoomButton.addEventListener("click",()=>{
    socket.emit("createroom",(response)=>{
        if(!response.success){
            alert("Could not create room.")
            return
        }
        currentRoom=response.roomcode;
        myPlayerNumber=response.playerNumber;
        roomDisplay.textContent=`room code: ${currentRoom}`
        roomInput.value=currentRoom
        createRoomButton.disabled=true;
        joinRoomButton.disabled=true;
        copyLinkButton.disabled = false;
    });
});
copyLinkButton.addEventListener("click", () => {

    const inviteLink = `${window.location.origin}?room=${currentRoom}`;

    navigator.clipboard.writeText(inviteLink)
        .then(() => {
            alert("Invite link copied!");
        });
});
joinRoomButton.addEventListener("click",()=>{
        const roomCode=roomInput.value.trim();
        if(!roomCode){
            alert("Enter a room code.");
            return;
        }
        socket.emit("joinRoom",roomCode,(response) =>{
                if(!response.success){
                    alert(response.message);
                    return;
                }
                currentRoom=response.roomcode;
        myPlayerNumber=response.playerNumber
        roomDisplay.textContent=`joined Room:${currentRoom}`

        createRoomButton.disabled = true;
        joinRoomButton.disabled = true;

        });
        
});
function sendMove(type,row,col){
    if(!currentRoom || !gameState) return;
    if(gameState.gameOver) return;
     if (!gameState.playersConnected.every(Boolean)) return;
    if(gameState.currentPlayer!=myPlayerNumber) return;
    socket.emit("makemove",{
        roomcode:currentRoom,
        type:type,
        row:row,
        col:col
    });
}
socket.on("gamestate",(state)=>{
    gameState=state;
    updateBoard();
    updateScores();
    updateTurnDisplay();
    updateWaitMessage();
});
function updateBoard(){
    const lines=document.querySelectorAll(".h-line, .ver-line")

lines.forEach(line=>{
    const prefix=line.dataset.type==="horizontal"? "h":"v";
    const key=`${prefix}-${line.dataset.row}-${line.dataset.col}`;
    const selected=gameState.lines.includes(key)
    line.classList.toggle("selected",selected)
    if(selected){
        line.style.background="grey";
    }
    else{
        line.style.background="white";
    }
});
const boxes=document.querySelectorAll(".box");
boxes.forEach(box=>{
    const key=`${box.dataset.row}-${box.dataset.col}`;
    const owner=gameState.boxes[key];
    if(owner===1){
        box.style.backgroundColor="rgba(0, 0, 255, 0.25)";
    }
    else if(owner===2){
        box.style.backgroundColor="rgba(255, 0, 0, 0.25)";
    }
else{
    box.style.backgroundColor="transparent"
}
});
}
function  updateScores(){
    document.getElementById("score-1").textContent=gameState.scores[0]
    document.getElementById("score-2").textContent=gameState.scores[1]
}
function updateTurnDisplay(){
    if (gameState.gameOver) {

        if (gameState.scores[0] > gameState.scores[1]) {
            turnDisplay.textContent = "Player 1 is the winner!";
        } else if (gameState.scores[1] > gameState.scores[0]) {
            turnDisplay.textContent = "Player 2 is the winner!";
        } else {
            turnDisplay.textContent = "It is a draw!";
        }

        return;

}
if(!gameState.playersConnected.every(Boolean)){
    turnDisplay.textContent="Waiting for both players...";
    return;
}
 if (gameState.currentPlayer === myPlayerNumber) {
        turnDisplay.textContent = "Your turn!";
    } else {
        turnDisplay.textContent =
            `Player ${gameState.currentPlayer}'s turn`;
    }}
function updateWaitMessage(){
    const connectedcount=gameState.playersConnected.filter(Boolean).length;
    waitMessage.textContent=`${connectedcount}/2 players connected`//understand calculations
}
restartButton.addEventListener("click",()=>{
    if(!currentRoom) return;
    if(myPlayerNumber!==1){
        alert("Only Player 1 can restart the game.")
        return;
    }
    socket.emit("restartGame",currentRoom);
});
createBoard();

