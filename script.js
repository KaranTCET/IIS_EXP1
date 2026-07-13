const API_KEY = "API_KEY";
const MODEL = "gemini-flash-latest";

const chatBox = document.getElementById("chatBox");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

const SYSTEM_PROMPT = `
You are StudyGPT.

Answer only study-related questions.

If the question is not related to studies, reply:
"I'm StudyGPT 📚. I only answer study-related questions."

Keep answers short and simple.
`;

sendBtn.onclick = sendMessage;

input.addEventListener("keypress", function(e){
    if(e.key==="Enter" && !e.shiftKey){
        e.preventDefault();
        sendMessage();
    }
});

clearBtn.onclick = function(){
    chatBox.innerHTML="";
    localStorage.removeItem("studyChat");
};

window.onload = function(){
    const history = localStorage.getItem("studyChat");
    if(history){
        chatBox.innerHTML = history;
    }
};

function saveHistory(){
    localStorage.setItem("studyChat", chatBox.innerHTML);
}

function addMessage(text,type){

    const div=document.createElement("div");

    div.className=type;

    div.innerHTML=`
    <div class="avatar">
        ${type==="user-message"?"👤":"🎓"}
    </div>

    <div class="message">
        ${marked.parse(text)}
    </div>
    `;

    chatBox.appendChild(div);

    chatBox.scrollTop=chatBox.scrollHeight;

    document.querySelectorAll("pre code").forEach((el)=>{
        hljs.highlightElement(el);
    });

    saveHistory();
}

async function sendMessage(){

    const question=input.value.trim();

    if(question==="") return;

    addMessage(question,"user-message");

    input.value="";

    try{

        const response=await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
        {
            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                contents:[
                    {
                        parts:[
                            {
                                text:SYSTEM_PROMPT+"\n\nQuestion:\n"+question
                            }
                        ]
                    }
                ]

            })

        });

        const data=await response.json();

        console.log(data);

        let reply="No response.";

        if(data.candidates){
            reply=data.candidates[0].content.parts[0].text;
        }

        addMessage(reply,"bot-message");

    }

    catch(error){

        addMessage("❌ "+error.message,"bot-message");

    }

}
const newChatBtn = document.getElementById("newChatBtn");

newChatBtn.addEventListener("click", newChat);

function newChat() {

    // Clear current chat window
    chatBox.innerHTML = "";

    // Clear input
    input.value = "";

    // Remove saved chat
    localStorage.removeItem("studyChat");

    // Add welcome message again
    chatBox.innerHTML = `
    <div class="bot-message welcome">
        <div class="avatar">🎓</div>
        <div class="message">
            <h3>Welcome to StudyGPT 👋</h3>
            <p>I answer only study-related questions.</p>
        </div>
    </div>
    `;
}